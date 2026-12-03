import type { AppManifest, MarrowEntity, MarrowEvent, PeerPresence, RoomState } from './types';

type SnapFrame = { entities: MarrowEntity[]; meterValue: number };

export function makeId(prefix: string): string {
  const u = typeof globalThis.crypto?.randomUUID === 'function' ? globalThis.crypto.randomUUID().slice(0, 8) : '';
  return u ? `${prefix}-${u}` : `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function buildSeedEntities(manifest: AppManifest): MarrowEntity[] {
  const now = Date.now();
  return manifest.seedEntities.map((s, i) => ({
    id: `${manifest.id}-seed-${i + 1}`, laneId: s.laneId, title: s.title,
    fields: { ...s.fields }, author: s.author, createdAt: now + i, votes: 0, aiNote: s.aiNote,
  }));
}

export function reduceRoomState(state: RoomState, event: MarrowEvent, manifest: AppManifest): RoomState {
  const clamp = (v: number) => Math.min(manifest.meter?.max ?? 100, Math.max(manifest.meter?.min ?? 0, v));
  const events = [...state.events, event].slice(-100);
  const mapEnt = (id: string, fn: (e: MarrowEntity) => MarrowEntity) =>
    state.entities.map((e) => (e.id === id ? fn(e) : e));

  switch (event.type) {
    case 'ENTITY_CREATE':
      if (state.entities.some((e) => e.id === event.payload.id)) return state;
      return { ...state, entities: [...state.entities, { ...event.payload, fields: { ...event.payload.fields } }], events };
    case 'ENTITY_MOVE':
      if (!manifest.lanes.some((l) => l.id === event.payload.toLaneId)) return state;
      return { ...state, entities: mapEnt(event.payload.entityId, (e) => ({ ...e, laneId: event.payload.toLaneId })), events };
    case 'ENTITY_VOTE':
      return { ...state, entities: mapEnt(event.payload.entityId, (e) => ({ ...e, votes: e.votes + event.payload.delta })), events };
    case 'ENTITY_DELETE':
      return { ...state, entities: state.entities.filter((e) => e.id !== event.payload.entityId), events };
    case 'ENTITY_NOTE':
      return { ...state, entities: mapEnt(event.payload.entityId, (e) => ({ ...e, aiNote: event.payload.note })), events };
    case 'METER_SET':
      return { ...state, meterValue: clamp(event.payload.value), events };
    case 'USER_ASK':
      return { ...state, events, agentMessages: [...state.agentMessages, { id: event.id, sender: 'user', text: event.payload.text, timestamp: event.ts, mode: 'live' }] };
    case 'AGENT_REPLY': {
      const { text, mode, memoryTag, memorySummary, meterDelta } = event.payload;
      return {
        ...state, events,
        agentMessages: [...state.agentMessages, { id: event.id, sender: 'agent', text, timestamp: event.ts, mode }],
        agentMemory: memorySummary ? [...state.agentMemory, { id: event.id, timestamp: event.ts, tag: memoryTag ?? 'note', summary: memorySummary }].slice(-40) : state.agentMemory,
        meterValue: typeof meterDelta === 'number' ? clamp(state.meterValue + meterDelta) : state.meterValue,
      };
    }
    case 'ROOM_RESET':
      return {
        ...state, entities: event.payload.entities.map((e) => ({ ...e, fields: { ...e.fields } })),
        meterValue: clamp(event.payload.meterValue), agentMessages: [], events: [event],
      };
  }
}

export function createMarrowStore(
  manifest: AppManifest,
  roomId: string,
  options?: { storage?: Storage | null; onLocalEvent?: (event: MarrowEvent) => void }
) {
  let storage: Storage | null = options?.storage ?? null;
  if (options?.storage === undefined) {
    try { storage = typeof globalThis !== 'undefined' && 'localStorage' in globalThis ? globalThis.localStorage : null; } catch { storage = null; }
  }
  const key = `marrow:v1:${manifest.id}:${roomId}`;
  const clamp = (v: number) => Math.min(manifest.meter?.max ?? 100, Math.max(manifest.meter?.min ?? 0, v));

  let state: RoomState = {
    roomId, appId: manifest.id, entities: buildSeedEntities(manifest),
    meterValue: manifest.meter?.initial ?? 50, events: [], agentMessages: [], agentMemory: [], peers: [],
  };
  try {
    const raw = storage?.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as Partial<RoomState>) : null;
    if (parsed && parsed.appId === manifest.id && Array.isArray(parsed.entities)) {
      state = {
        roomId, appId: manifest.id, entities: parsed.entities,
        meterValue: typeof parsed.meterValue === 'number' ? clamp(parsed.meterValue) : state.meterValue,
        events: Array.isArray(parsed.events) ? parsed.events.slice(-100) : [],
        agentMessages: Array.isArray(parsed.agentMessages) ? parsed.agentMessages : [],
        agentMemory: Array.isArray(parsed.agentMemory) ? parsed.agentMemory.slice(-40) : [],
        peers: [],
      };
    }
  } catch { /* fallback to fresh state */ }

  const seenIds = new Set<string>(state.events.map((e) => e.id));
  const listeners = new Set<(s: RoomState) => void>();
  const undoStack: SnapFrame[] = [];
  const redoStack: SnapFrame[] = [];
  const persist = () => { try { storage?.setItem(key, JSON.stringify({ ...state, peers: [] })); } catch { /* ignore */ } };
  const notify = () => listeners.forEach((fn) => fn(state));
  const step = (from: SnapFrame[], to: SnapFrame[]) => {
    const f = from.pop();
    if (!f) return false;
    to.push({ entities: state.entities, meterValue: state.meterValue });
    state = { ...state, entities: f.entities, meterValue: f.meterValue };
    persist();
    notify();
    return true;
  };
  const commitLocal = (event: MarrowEvent, forceUndo = false) => {
    const next = reduceRoomState(state, event, manifest);
    if (next === state && !forceUndo) return state;
    seenIds.add(event.id);
    if (forceUndo || next.entities !== state.entities || next.meterValue !== state.meterValue) {
      undoStack.push({ entities: state.entities, meterValue: state.meterValue });
      if (undoStack.length > 30) undoStack.shift();
      redoStack.length = 0;
    }
    state = next;
    persist();
    notify();
    options?.onLocalEvent?.(event);
    return state;
  };

  return {
    getState: () => state,
    dispatch: (event: MarrowEvent) => commitLocal(event),
    applyRemoteEvent: (event: MarrowEvent) => {
      if (seenIds.has(event.id)) return false;
      seenIds.add(event.id);
      const next = reduceRoomState(state, event, manifest);
      if (next === state) return false;
      state = next;
      persist();
      notify();
      return true;
    },
    hydrateRemoteState: (remote: RoomState) => {
      if (remote.appId !== manifest.id || remote.roomId !== roomId) return;
      state = { ...remote, peers: state.peers, meterValue: clamp(remote.meterValue) };
      remote.events.forEach((e) => seenIds.add(e.id));
      persist();
      notify();
    },
    setPeers: (peers: PeerPresence[]) => { state = { ...state, peers }; notify(); },
    undo: () => step(undoStack, redoStack),
    redo: () => step(redoStack, undoStack),
    canUndo: () => undoStack.length > 0,
    canRedo: () => redoStack.length > 0,
    resetRoom: (actor: string) => commitLocal({
      id: makeId('evt'), ts: Date.now(), actor, type: 'ROOM_RESET',
      payload: { entities: buildSeedEntities(manifest), meterValue: manifest.meter?.initial ?? 50 },
    }, true),
    subscribe: (fn: (s: RoomState) => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
  };
}
