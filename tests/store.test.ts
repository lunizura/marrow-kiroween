import { describe, expect, it, vi } from 'vitest';
import { createMarrowStore, makeId, type MarrowEvent } from '../src/core';
import { cryptOpsManifest } from '../src/apps';

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    get length() { return data.size; },
    clear: () => data.clear(),
    getItem: (k: string) => data.get(k) ?? null,
    key: (i: number) => Array.from(data.keys())[i] ?? null,
    removeItem: (k: string) => { data.delete(k); },
    setItem: (k: string, v: string) => { data.set(k, v); },
  };
}

describe('createMarrowStore', () => {
  it('initializes with seed entities and manifest meter initial value', () => {
    const store = createMarrowStore(cryptOpsManifest, 'room-init', { storage: null });
    const state = store.getState();

    expect(state.appId).toBe('crypt-ops');
    expect(state.roomId).toBe('room-init');
    expect(state.entities).toHaveLength(cryptOpsManifest.seedEntities.length);
    expect(state.meterValue).toBe(cryptOpsManifest.meter?.initial);
    expect(store.canUndo()).toBe(false);
    expect(store.canRedo()).toBe(false);
  });

  it('handles ENTITY_CREATE, ENTITY_MOVE (valid and invalid), ENTITY_VOTE, ENTITY_NOTE, and ENTITY_DELETE', () => {
    const store = createMarrowStore(cryptOpsManifest, 'room-ops', { storage: null });
    const createdId = makeId('ent');

    store.dispatch({
      id: makeId('evt'),
      ts: 1000,
      actor: 'Alice',
      type: 'ENTITY_CREATE',
      payload: {
        id: createdId,
        laneId: 'triage',
        title: 'DNS resolver saturation',
        fields: { severity: 'SEV-1', service: 'coredns' },
        author: 'Alice',
        createdAt: 1000,
        votes: 0,
      },
    });
    expect(store.getState().entities.some((e) => e.id === createdId)).toBe(true);

    // Valid move
    store.dispatch({
      id: makeId('evt'),
      ts: 1001,
      actor: 'Alice',
      type: 'ENTITY_MOVE',
      payload: { entityId: createdId, toLaneId: 'mitigated' },
    });
    expect(store.getState().entities.find((e) => e.id === createdId)?.laneId).toBe('mitigated');

    // Invalid lane move is ignored
    const eventCountBefore = store.getState().events.length;
    store.dispatch({
      id: makeId('evt'),
      ts: 1002,
      actor: 'Alice',
      type: 'ENTITY_MOVE',
      payload: { entityId: createdId, toLaneId: 'non-existent-lane' },
    });
    expect(store.getState().entities.find((e) => e.id === createdId)?.laneId).toBe('mitigated');
    expect(store.getState().events).toHaveLength(eventCountBefore);

    // Vote up and down
    store.dispatch({ id: makeId('evt'), ts: 1003, actor: 'Bob', type: 'ENTITY_VOTE', payload: { entityId: createdId, delta: 1 } });
    store.dispatch({ id: makeId('evt'), ts: 1004, actor: 'Bob', type: 'ENTITY_VOTE', payload: { entityId: createdId, delta: 1 } });
    store.dispatch({ id: makeId('evt'), ts: 1005, actor: 'Eve', type: 'ENTITY_VOTE', payload: { entityId: createdId, delta: -1 } });
    expect(store.getState().entities.find((e) => e.id === createdId)?.votes).toBe(1);

    // AI note
    store.dispatch({ id: makeId('evt'), ts: 1006, actor: 'SRE-Reaper', type: 'ENTITY_NOTE', payload: { entityId: createdId, note: 'Scale CoreDNS replicas' } });
    expect(store.getState().entities.find((e) => e.id === createdId)?.aiNote).toBe('Scale CoreDNS replicas');

    // Delete
    store.dispatch({ id: makeId('evt'), ts: 1007, actor: 'Alice', type: 'ENTITY_DELETE', payload: { entityId: createdId } });
    expect(store.getState().entities.some((e) => e.id === createdId)).toBe(false);
  });

  it('clamps METER_SET and AGENT_REPLY meterDelta within manifest meter bounds', () => {
    const store = createMarrowStore(cryptOpsManifest, 'room-meter', { storage: null });
    store.dispatch({ id: makeId('evt'), ts: 1, actor: 'Op', type: 'METER_SET', payload: { value: 150 } });
    expect(store.getState().meterValue).toBe(100);

    store.dispatch({ id: makeId('evt'), ts: 2, actor: 'Op', type: 'METER_SET', payload: { value: -25 } });
    expect(store.getState().meterValue).toBe(0);

    store.dispatch({
      id: makeId('evt'),
      ts: 3,
      actor: 'SRE-Reaper',
      type: 'AGENT_REPLY',
      payload: { text: 'Recovered', mode: 'local-fallback', memoryTag: 'recovery', memorySummary: 'Recovered +12', meterDelta: 12 },
    });
    expect(store.getState().meterValue).toBe(12);
    expect(store.getState().agentMemory).toHaveLength(1);
  });

  it('supports multi-step undo/redo rollback and clears redo stack on new mutation', () => {
    const store = createMarrowStore(cryptOpsManifest, 'room-undo', { storage: null });
    const seedCount = store.getState().entities.length;

    store.dispatch({
      id: makeId('evt'),
      ts: 1,
      actor: 'Op',
      type: 'ENTITY_CREATE',
      payload: { id: 'e-1', laneId: 'triage', title: 'Alert 1', fields: {}, author: 'Op', createdAt: 1, votes: 0 },
    });
    store.dispatch({ id: makeId('evt'), ts: 2, actor: 'Op', type: 'METER_SET', payload: { value: 30 } });

    expect(store.getState().entities).toHaveLength(seedCount + 1);
    expect(store.getState().meterValue).toBe(30);
    expect(store.canUndo()).toBe(true);

    expect(store.undo()).toBe(true);
    expect(store.getState().meterValue).toBe(74);
    expect(store.getState().entities).toHaveLength(seedCount + 1);

    expect(store.undo()).toBe(true);
    expect(store.getState().entities).toHaveLength(seedCount);
    expect(store.canUndo()).toBe(false);
    expect(store.canRedo()).toBe(true);

    expect(store.redo()).toBe(true);
    expect(store.getState().entities).toHaveLength(seedCount + 1);

    // New mutation clears redo stack
    store.dispatch({ id: makeId('evt'), ts: 3, actor: 'Op', type: 'METER_SET', payload: { value: 90 } });
    expect(store.canRedo()).toBe(false);
    expect(store.redo()).toBe(false);
  });

  it('persists and rehydrates state from storage, recovering safely from corrupt JSON', () => {
    const storage = createMemoryStorage();
    const store1 = createMarrowStore(cryptOpsManifest, 'room-persist', { storage });
    store1.dispatch({ id: makeId('evt'), ts: 10, actor: 'Op', type: 'METER_SET', payload: { value: 88 } });
    store1.dispatch({
      id: makeId('evt'),
      ts: 11,
      actor: 'SRE-Reaper',
      type: 'AGENT_REPLY',
      payload: { text: 'Saved note', mode: 'local-fallback', memoryTag: 'mem', memorySummary: 'Persisted memory' },
    });

    const store2 = createMarrowStore(cryptOpsManifest, 'room-persist', { storage });
    expect(store2.getState().meterValue).toBe(88);
    expect(store2.getState().agentMemory[0]?.summary).toBe('Persisted memory');

    const corruptStorage = createMemoryStorage({ 'marrow:v1:crypt-ops:room-bad': '{corrupt-json' });
    const recovered = createMarrowStore(cryptOpsManifest, 'room-bad', { storage: corruptStorage });
    expect(recovered.getState().entities).toHaveLength(cryptOpsManifest.seedEntities.length);
  });

  it('deduplicates applyRemoteEvent calls and does not trigger onLocalEvent', () => {
    const onLocalEvent = vi.fn();
    const store = createMarrowStore(cryptOpsManifest, 'room-remote', { storage: null, onLocalEvent });
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    const remoteEvent: MarrowEvent = {
      id: 'remote-evt-1',
      ts: 500,
      actor: 'RemotePeer',
      type: 'ENTITY_CREATE',
      payload: { id: 'rem-1', laneId: 'triage', title: 'Remote anomaly', fields: {}, author: 'RemotePeer', createdAt: 500, votes: 0 },
    };

    expect(store.applyRemoteEvent(remoteEvent)).toBe(true);
    expect(store.applyRemoteEvent(remoteEvent)).toBe(false);
    expect(store.getState().entities.filter((e) => e.id === 'rem-1')).toHaveLength(1);
    expect(onLocalEvent).not.toHaveBeenCalled();
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    store.dispatch({ id: makeId('evt'), ts: 501, actor: 'Local', type: 'METER_SET', payload: { value: 60 } });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(onLocalEvent).toHaveBeenCalledTimes(1);
  });
});
