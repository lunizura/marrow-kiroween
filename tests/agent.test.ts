import { describe, expect, it, vi } from 'vitest';
import { createMarrowStore, makeId, runAgentTurn, synthesizeLocalReply } from '../src/core';
import { cryptOpsManifest, seanceTableManifest } from '../src/apps';

describe('dual-mode agent runtime & durable memory', () => {
  it('interpolates template variables and matches keyword & laneId rules deterministically', () => {
    const store = createMarrowStore(seanceTableManifest, 'seance-01', { storage: null });

    // Seed a memory checkpoint first
    store.dispatch({
      id: makeId('evt'),
      ts: 100,
      actor: 'The Medium',
      type: 'AGENT_REPLY',
      payload: {
        text: 'Initial whisper',
        mode: 'local-fallback',
        memoryTag: 'omen',
        memorySummary: 'Brass pendulum halted at 11:59',
      },
    });

    const clueReply = synthesizeLocalReply(seanceTableManifest, store.getState(), 'entity_created', {
      entity: store.getState().entities[0],
    });
    expect(clueReply.mode).toBe('local-fallback');
    expect(clueReply.memoryTag).toBe('clue-surfaced');
    expect(clueReply.meterDelta).toBe(6);
    expect(clueReply.text).toContain('Pendulum frozen at 11:59 PM on brass gear');
    expect(clueReply.text).toContain('Clues Found');

    const vaneReply = synthesizeLocalReply(seanceTableManifest, store.getState(), 'manual_ask', {
      prompt: 'Where did Vane hide the chime?',
    });
    expect(vaneReply.memoryTag).toBe('vane-communion');
    expect(vaneReply.text).toContain('Brass pendulum halted at 11:59');
  });

  it('calls live endpoint with x-marrow-api-key header when live JSON response succeeds', async () => {
    const store = createMarrowStore(cryptOpsManifest, 'ops-live', { storage: null });
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          reply: 'Isolate checkout-service pod pool and drain canary traffic.',
          mode: 'live',
          memoryTag: 'live-triage',
          memorySummary: 'Recommended draining canary pool',
          meterDelta: 5,
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )
    );

    const res = await runAgentTurn(
      cryptOpsManifest,
      store.getState(),
      'manual_ask',
      { prompt: 'What next?' },
      { endpoint: '/api/agent', apiKey: 'test-key-123', fetchImpl: fetchMock }
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    expect((init?.headers as Record<string, string>)['x-marrow-api-key']).toBe('test-key-123');
    expect(res.mode).toBe('live');
    expect(res.text).toContain('Isolate checkout-service pod pool');
    expect(res.meterDelta).toBe(5);
  });

  it('falls back seamlessly without throwing on HTTP 500, { fallback: true }, network throw, and timeout', async () => {
    const store = createMarrowStore(cryptOpsManifest, 'ops-fallback', { storage: null });
    const state = store.getState();

    // 1. HTTP 500
    const err500 = vi.fn<typeof fetch>().mockResolvedValue(new Response('Server Error', { status: 500 }));
    const res500 = await runAgentTurn(cryptOpsManifest, state, 'manual_ask', { prompt: 'postmortem steps' }, { endpoint: '/api/agent', fetchImpl: err500 });
    expect(res500.mode).toBe('local-fallback');
    expect(res500.memoryTag).toBe('postmortem-brief');

    // 2. Explicit { fallback: true }
    const explicitFallback = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ fallback: true }), { status: 200, headers: { 'content-type': 'application/json' } })
    );
    const resFlag = await runAgentTurn(cryptOpsManifest, state, 'manual_ask', { prompt: 'triage' }, { endpoint: '/api/agent', fetchImpl: explicitFallback });
    expect(resFlag.mode).toBe('local-fallback');

    // 3. Network error
    const networkFail = vi.fn<typeof fetch>().mockRejectedValue(new Error('ECONNREFUSED'));
    const resNet = await runAgentTurn(cryptOpsManifest, state, 'manual_ask', { prompt: 'status' }, { endpoint: '/api/agent', fetchImpl: networkFail });
    expect(resNet.mode).toBe('local-fallback');

    // 4. Timeout via AbortController
    const slowFetch = vi.fn<typeof fetch>((_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
      })
    );
    const resTimeout = await runAgentTurn(
      cryptOpsManifest,
      state,
      'manual_ask',
      { prompt: 'quick check' },
      { endpoint: '/api/agent', timeoutMs: 20, fetchImpl: slowFetch }
    );
    expect(resTimeout.mode).toBe('local-fallback');
    expect(resTimeout.text.length).toBeGreaterThan(10);
  });
});
