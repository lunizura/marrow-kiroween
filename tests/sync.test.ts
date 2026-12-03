import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMarrowStore, createSyncBridge, makeId, parseRoomFromHash, writeRoomToHash, type MarrowEvent } from '../src/core';
import { logosCryptManifest } from '../src/apps';

class MockBroadcastChannel {
  static buses = new Map<string, Set<MockBroadcastChannel>>();
  readonly name: string;
  onmessage: ((ev: MessageEvent) => void) | null = null;
  private closed = false;

  constructor(name: string) {
    this.name = name;
    const set = MockBroadcastChannel.buses.get(name) ?? new Set<MockBroadcastChannel>();
    set.add(this);
    MockBroadcastChannel.buses.set(name, set);
  }

  postMessage(data: unknown) {
    if (this.closed) return;
    const peers = MockBroadcastChannel.buses.get(this.name);
    if (!peers) return;
    for (const peer of peers) {
      if (!peer.closed && peer.onmessage) {
        peer.onmessage({ data } as MessageEvent);
      }
    }
  }

  close() {
    this.closed = true;
    MockBroadcastChannel.buses.get(this.name)?.delete(this);
  }

  static reset() {
    MockBroadcastChannel.buses.clear();
  }
}

describe('sync & room hash utilities', () => {
  const originalBroadcastChannel = globalThis.BroadcastChannel;

  beforeEach(() => {
    MockBroadcastChannel.reset();
    vi.useFakeTimers();
    (globalThis as unknown as { BroadcastChannel: typeof BroadcastChannel }).BroadcastChannel =
      MockBroadcastChannel as unknown as typeof BroadcastChannel;
  });

  afterEach(() => {
    vi.useRealTimers();
    (globalThis as unknown as { BroadcastChannel: typeof BroadcastChannel }).BroadcastChannel = originalBroadcastChannel;
    MockBroadcastChannel.reset();
  });

  it('parses valid room hashes and falls back to sanctum-01 on invalid/empty hashes', () => {
    expect(parseRoomFromHash('#room=crypt-42')).toBe('crypt-42');
    expect(parseRoomFromHash('room=Abc-123')).toBe('Abc-123');
    expect(parseRoomFromHash('')).toBe('sanctum-01');
    expect(parseRoomFromHash('#room=x')).toBe('sanctum-01');
    expect(parseRoomFromHash(`#room=${'a'.repeat(33)}`)).toBe('sanctum-01');
    expect(parseRoomFromHash('#room=bad/slug')).toBe('sanctum-01');
    expect(parseRoomFromHash('#other=room-1')).toBe('sanctum-01');

    writeRoomToHash('tribunal-7');
    expect(window.location.hash).toBe('#room=tribunal-7');
  });

  it('propagates events across tabs, suppresses self-echo, and ignores duplicate eventIds', () => {
    const storeA = createMarrowStore(logosCryptManifest, 'debate-01', { storage: null });
    const storeB = createMarrowStore(logosCryptManifest, 'debate-01', { storage: null });

    const remoteEventsA: MarrowEvent[] = [];
    const remoteEventsB: MarrowEvent[] = [];

    const bridgeA = createSyncBridge({
      appId: logosCryptManifest.id,
      roomId: 'debate-01',
      clientId: 'client-a',
      peerName: 'Player A',
      peerColor: '#e5a93c',
      getState: () => storeA.getState(),
      onRemoteEvent: (ev) => {
        remoteEventsA.push(ev);
        storeA.applyRemoteEvent(ev);
      },
      onRemoteSnapshot: (st) => storeA.hydrateRemoteState(st),
      onPeersChange: (peers) => storeA.setPeers(peers),
    });

    const bridgeB = createSyncBridge({
      appId: logosCryptManifest.id,
      roomId: 'debate-01',
      clientId: 'client-b',
      peerName: 'Player B',
      peerColor: '#7c9ce5',
      getState: () => storeB.getState(),
      onRemoteEvent: (ev) => {
        remoteEventsB.push(ev);
        storeB.applyRemoteEvent(ev);
      },
      onRemoteSnapshot: (st) => storeB.hydrateRemoteState(st),
      onPeersChange: (peers) => storeB.setPeers(peers),
    });

    const event: MarrowEvent = {
      id: makeId('evt'),
      ts: Date.now(),
      actor: 'Player A',
      type: 'ENTITY_CREATE',
      payload: {
        id: 'arg-sync-1',
        laneId: 'thesis',
        title: 'Synced dialectical point',
        fields: { stance: 'Claim', reasoning: 'Replicated via BroadcastChannel' },
        author: 'Player A',
        createdAt: Date.now(),
        votes: 0,
      },
    };

    storeA.dispatch(event);
    bridgeA.broadcastEvent(event);

    // Self-echo suppressed on A, delivered once to B
    expect(remoteEventsA).toHaveLength(0);
    expect(remoteEventsB).toHaveLength(1);
    expect(storeB.getState().entities.some((e) => e.id === 'arg-sync-1')).toBe(true);

    // Duplicate eventId delivered directly on channel is ignored by B's seenEventIds set
    const rawChannel = Array.from(MockBroadcastChannel.buses.get('marrow-room:logos-crypt:debate-01') ?? [])[0];
    rawChannel.postMessage({
      kind: 'event',
      clientId: 'client-a',
      appId: logosCryptManifest.id,
      roomId: 'debate-01',
      eventId: event.id,
      event,
    });
    expect(remoteEventsB).toHaveLength(1);

    // Presence reflects both active peers
    expect(storeB.getState().peers.map((p) => p.id).sort()).toEqual(['client-a', 'client-b']);

    bridgeA.destroy();
    bridgeB.destroy();
  });

  it('hydrates newly joined peer from populated peer snapshot without wiping populated peer', () => {
    const storePopulated = createMarrowStore(logosCryptManifest, 'debate-join', { storage: null });
    storePopulated.dispatch({
      id: 'evt-existing',
      ts: 100,
      actor: 'Host',
      type: 'METER_SET',
      payload: { value: 91 },
    });

    const bridgeHost = createSyncBridge({
      appId: logosCryptManifest.id,
      roomId: 'debate-join',
      clientId: 'host',
      peerName: 'Host',
      peerColor: '#e5a93c',
      getState: () => storePopulated.getState(),
      onRemoteEvent: (ev) => storePopulated.applyRemoteEvent(ev),
      onRemoteSnapshot: (st) => storePopulated.hydrateRemoteState(st),
      onPeersChange: (peers) => storePopulated.setPeers(peers),
    });

    const storeJoiner = createMarrowStore(logosCryptManifest, 'debate-join', { storage: null });
    const bridgeJoiner = createSyncBridge({
      appId: logosCryptManifest.id,
      roomId: 'debate-join',
      clientId: 'joiner',
      peerName: 'Joiner',
      peerColor: '#7c9ce5',
      getState: () => storeJoiner.getState(),
      onRemoteEvent: (ev) => storeJoiner.applyRemoteEvent(ev),
      onRemoteSnapshot: (st) => storeJoiner.hydrateRemoteState(st),
      onPeersChange: (peers) => storeJoiner.setPeers(peers),
    });

    expect(storeJoiner.getState().meterValue).toBe(91);
    expect(storePopulated.getState().meterValue).toBe(91);

    bridgeHost.destroy();
    bridgeJoiner.destroy();
  });
});
