import type { AgentRule, AppManifest, MarrowEntity, RoomState } from './types';

export interface AgentRunOptions { endpoint?: string; apiKey?: string; timeoutMs?: number; fetchImpl?: typeof fetch; }
export interface AgentTurnResult { text: string; mode: 'live' | 'local-fallback'; memoryTag: string; memorySummary: string; meterDelta?: number; }

function pickRule(
  rules: AgentRule[], trigger: AgentRule['trigger'], state: RoomState,
  ctx: { prompt?: string; entity?: MarrowEntity; toLaneId?: string }
): AgentRule {
  const pool = rules.filter((r) => r.trigger === trigger);
  const activePool = pool.length > 0 ? pool : rules;
  const hay = `${ctx.prompt ?? ''} ${ctx.entity?.title ?? ''} ${Object.values(ctx.entity?.fields ?? {}).join(' ')}`.toLowerCase();
  const lane = ctx.toLaneId ?? ctx.entity?.laneId;
  let best = activePool.find((r) => !r.condition) ?? activePool[0];
  let bestScore = -1;

  for (const r of activePool) {
    const c = r.condition;
    if (!c) continue;
    if (c.laneId && c.laneId !== lane) continue;
    if (c.minEntities !== undefined && state.entities.length < c.minEntities) continue;
    if (c.keyword && !hay.includes(c.keyword.toLowerCase())) continue;
    const score = (c.keyword ? 4 : 0) + (c.laneId ? 2 : 0) + (c.minEntities !== undefined ? 1 : 0);
    if (score > bestScore) { bestScore = score; best = r; }
  }
  return best;
}

export function synthesizeLocalReply(
  manifest: AppManifest, state: RoomState, trigger: AgentRule['trigger'],
  context: { prompt?: string; entity?: MarrowEntity; toLaneId?: string }
): AgentTurnResult {
  const rule = pickRule(manifest.agent.rules, trigger, state, context);
  const ent = context.entity ?? state.entities[state.entities.length - 1];
  const laneId = context.toLaneId ?? ent?.laneId;
  const lane = manifest.lanes.find((l) => l.id === laneId)?.title ?? laneId ?? 'board';
  const minM = manifest.meter?.min ?? 0;
  const maxM = manifest.meter?.max ?? 100;
  const effectiveMeter = typeof rule.meterDelta === 'number'
    ? Math.min(maxM, Math.max(minM, state.meterValue + rule.meterDelta))
    : state.meterValue;
  const vars: Record<string, string> = {
    title: ent?.title ?? manifest.entityNoun,
    lane,
    count: String(state.entities.length),
    meter: manifest.meter ? `${effectiveMeter}${manifest.meter.unit}` : String(effectiveMeter),
    prompt: context.prompt?.trim() || 'status check',
    memoryCount: String(state.agentMemory.length),
    lastMemory: state.agentMemory[state.agentMemory.length - 1]?.summary ?? 'No prior memory',
  };
  const text = rule.responseTemplate.replace(/\{\{(\w+)\}\}/g, (_, k: string) => vars[k] ?? '');
  const summary = context.prompt
    ? `[${trigger}] "${context.prompt.trim().slice(0, 48)}" -> ${rule.memoryTag}`
    : `[${trigger}] ${vars.title} (${lane}) -> ${rule.memoryTag}`;
  return { text, mode: 'local-fallback', memoryTag: rule.memoryTag, memorySummary: summary, meterDelta: rule.meterDelta };
}

export async function runAgentTurn(
  manifest: AppManifest, state: RoomState, trigger: AgentRule['trigger'],
  context: { prompt?: string; entity?: MarrowEntity; toLaneId?: string }, options?: AgentRunOptions
): Promise<AgentTurnResult> {
  const fallback = () => synthesizeLocalReply(manifest, state, trigger, context);
  if (!options?.apiKey && !options?.endpoint && !options?.fetchImpl) return fallback();
  const fetcher = options?.fetchImpl ?? (typeof globalThis.fetch === 'function' ? globalThis.fetch : undefined);
  if (!fetcher) return fallback();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options?.timeoutMs ?? 4500);
  try {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (options?.apiKey) headers['x-marrow-api-key'] = options.apiKey;
    const res = await fetcher(options?.endpoint ?? '/api/agent', {
      method: 'POST', headers, signal: controller.signal,
      body: JSON.stringify({
        appId: manifest.id, roomId: state.roomId, persona: manifest.agent, trigger, ...context,
        state: { meterValue: state.meterValue, entityCount: state.entities.length, entities: state.entities.slice(0, 12), memory: state.agentMemory.slice(-8) },
      }),
    });
    if (!res.ok) return fallback();
    const d = (await res.json()) as Record<string, unknown>;
    if (!d || d.fallback === true || d.mode !== 'live' || typeof d.reply !== 'string' || !d.reply.trim()) return fallback();
    const text = d.reply.trim();
    return {
      text, mode: 'live',
      memoryTag: typeof d.memoryTag === 'string' && d.memoryTag ? d.memoryTag : 'live-turn',
      memorySummary: typeof d.memorySummary === 'string' && d.memorySummary ? d.memorySummary : context.prompt?.trim().slice(0, 64) || text.slice(0, 64),
      meterDelta: typeof d.meterDelta === 'number' ? d.meterDelta : undefined,
    };
  } catch {
    return fallback();
  } finally {
    clearTimeout(timer);
  }
}
