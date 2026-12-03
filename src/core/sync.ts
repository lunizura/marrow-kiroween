import type { MarrowEvent, PeerPresence, RoomState, SyncPacket } from './types';

export function parseRoomFromHash(hash?: string): string {
  const raw = hash ?? (typeof window !== 'undefined' ? window.location.hash : '');
  const m = /^#?room=([a-zA-Z0-9-]{2,32})$/.exec(raw.trim());
  return m ? m[1] : 'sanctum-01';
}

export function writeRoomToHash(roomId: string): void {
  if (typeof window !== 'undefined' && window.location) {
    const next = `#room=${roomId}`;
    if (window.location.hash !== next) window.location.hash = next;
  }
}

export function createSyncBridge(opts: {
  appId: string; roomId: string; clientId: string; peerName: string; peerColor: string;
  getState: () => RoomState;
  onRemoteEvent: (ev: MarrowEvent) => void;
  onRemoteSnapshot: (st: RoomState) => void;
  onPeersChange: (peers: PeerPresence[]) => void;
}) {
  const isSupported = typeof BroadcastChannel !== 'undefined';
  const channel = isSupported ? new BroadcastChannel(`marrow-room:${opts.appId}:${opts.roomId}`) : null;
  const seenEventIds = new Set<string>(opts.getState().events.map((e) => e.id));
  const peersMap = new Map<string, PeerPresence>();
  const selfPeer = (): PeerPresence => ({ id: opts.clientId, name: opts.peerName, color: opts.peerColor, lastSeen: Date.now() });
  const send = (extra: Omit<SyncPacket, 'clientId' | 'appId' | 'roomId'>) => {
    try { channel?.postMessage({ clientId: opts.clientId, appId: opts.appId, roomId: opts.roomId, ...extra }); } catch { /* ignore */ }
  };
  const emitPeers = () => {
    const now = Date.now();
    for (const [id, p] of peersMap.entries()) if (id !== opts.clientId && now - p.lastSeen > 12000) peersMap.delete(id);
    peersMap.set(opts.clientId, selfPeer());
    opts.onPeersChange(Array.from(peersMap.values()));
  };

  if (channel) {
    channel.onmessage = (msg: MessageEvent<SyncPacket>) => {
      const p = msg.data;
      if (!p || p.clientId === opts.clientId || p.appId !== opts.appId || p.roomId !== opts.roomId) return;
      if (p.peer) { peersMap.set(p.peer.id, { ...p.peer, lastSeen: Date.now() }); emitPeers(); }
      if (p.kind === 'request_sync') {
        send({ kind: 'snapshot', state: opts.getState(), peer: selfPeer() });
      } else if (p.kind === 'snapshot' && p.state) {
        if (p.state.events.length === 0 && opts.getState().events.length > 0) return;
        p.state.events.forEach((e) => seenEventIds.add(e.id));
        opts.onRemoteSnapshot(p.state);
      } else if (p.kind === 'event' && p.event) {
        const eid = p.eventId ?? p.event.id;
        if (seenEventIds.has(eid)) return;
        seenEventIds.add(eid);
        opts.onRemoteEvent(p.event);
      }
    };
  }

  emitPeers();
  send({ kind: 'presence', peer: selfPeer() });
  send({ kind: 'request_sync', peer: selfPeer() });
  const timer = isSupported ? setInterval(() => { emitPeers(); send({ kind: 'presence', peer: selfPeer() }); }, 4000) : null;

  return {
    isSupported,
    broadcastEvent: (event: MarrowEvent) => {
      seenEventIds.add(event.id);
      send({ kind: 'event', eventId: event.id, event });
    },
    destroy: () => { if (timer !== null) clearInterval(timer); channel?.close(); },
  };
}
