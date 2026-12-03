interface ApiRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ApiResponse {
  status(code: number): ApiResponse;
  json(data: unknown): void;
}

interface AgentPayload {
  appId?: string;
  roomId?: string;
  trigger?: string;
  prompt?: string;
  persona?: { name?: string; role?: string; systemPrompt?: string };
  entity?: { title?: string; laneId?: string; fields?: Record<string, unknown> };
  toLaneId?: string;
  state?: {
    meterValue?: number;
    entityCount?: number;
    entities?: Array<{ title?: string; laneId?: string; votes?: number }>;
    memory?: Array<{ tag?: string; summary?: string }>;
  };
}

function buildPrompt(body: AgentPayload): string {
  const personaName = body.persona?.name ?? 'Marrow Agent';
  const personaRole = body.persona?.role ?? 'Room Moderator';
  const systemPrompt = body.persona?.systemPrompt ?? 'Provide concise, actionable room guidance.';
  const entitiesSummary = (body.state?.entities ?? [])
    .slice(0, 8)
    .map((e) => `- [${e.laneId ?? 'lane'}] ${e.title ?? 'Untitled'} (votes: ${e.votes ?? 0})`)
    .join('\n');
  const memorySummary = (body.state?.memory ?? [])
    .slice(-6)
    .map((m) => `- (${m.tag ?? 'note'}) ${m.summary ?? ''}`)
    .join('\n');

  return [
    `Persona: ${personaName} — ${personaRole}`,
    `System instructions: ${systemPrompt}`,
    `App: ${body.appId ?? 'marrow'} | Room: #${body.roomId ?? 'sanctum-01'} | Trigger: ${body.trigger ?? 'manual_ask'}`,
    `Meter: ${body.state?.meterValue ?? 50} | Total entities: ${body.state?.entityCount ?? 0}`,
    body.entity?.title ? `Focused card: "${body.entity.title}" (lane: ${body.toLaneId ?? body.entity.laneId ?? 'unknown'})` : '',
    entitiesSummary ? `Active board:\n${entitiesSummary}` : '',
    memorySummary ? `Recent durable room memory:\n${memorySummary}` : '',
    `User request: ${body.prompt?.trim() || 'Give a brief tactical next step grounded in the room state.'}`,
    'Respond in 2-4 crisp sentences without markdown code fences.',
  ]
    .filter(Boolean)
    .join('\n\n');
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const rawHeader = req.headers?.['x-marrow-api-key'];
  const headerKey = (Array.isArray(rawHeader) ? rawHeader[0] : rawHeader)?.trim() ?? '';

  const geminiKey = headerKey.startsWith('AIza') ? headerKey : !headerKey ? (env.GEMINI_API_KEY ?? '').trim() : '';
  const openaiKey = headerKey.startsWith('sk-') ? headerKey : !headerKey && !geminiKey ? (env.OPENAI_API_KEY ?? '').trim() : '';

  if (!geminiKey && !openaiKey) {
    res.status(200).json({ fallback: true, mode: 'local-fallback' });
    return;
  }

  let body: AgentPayload = {};
  try {
    body = typeof req.body === 'string' ? (JSON.parse(req.body) as AgentPayload) : ((req.body ?? {}) as AgentPayload);
  } catch {
    res.status(200).json({ fallback: true, mode: 'local-fallback' });
    return;
  }

  const promptText = buildPrompt(body);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);

  try {
    let reply = '';

    if (geminiKey) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`;
      const upstream = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 240 },
        }),
      });
      if (!upstream.ok) {
        res.status(200).json({ fallback: true, mode: 'local-fallback' });
        return;
      }
      const data = (await upstream.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
    } else if (openaiKey) {
      const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${openaiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.4,
          max_tokens: 240,
          messages: [
            { role: 'system', content: body.persona?.systemPrompt ?? 'You are a concise Marrow room moderator.' },
            { role: 'user', content: promptText },
          ],
        }),
      });
      if (!upstream.ok) {
        res.status(200).json({ fallback: true, mode: 'local-fallback' });
        return;
      }
      const data = (await upstream.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      reply = data.choices?.[0]?.message?.content?.trim() ?? '';
    }

    if (!reply) {
      res.status(200).json({ fallback: true, mode: 'local-fallback' });
      return;
    }

    const summaryBase = body.prompt?.trim() || body.entity?.title || reply;
    const memorySummary = `[live] ${summaryBase.slice(0, 72)}`;
    res.status(200).json({
      mode: 'live',
      reply,
      memoryTag: 'live-insight',
      memorySummary,
    });
  } catch {
    res.status(200).json({ fallback: true, mode: 'local-fallback' });
  } finally {
    clearTimeout(timer);
  }
}
