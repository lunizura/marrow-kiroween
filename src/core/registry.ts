import type { AppManifest, FieldType, ValidationError, ValidationResult } from './types';

const SLUG_RE = /^[a-z0-9-]+$/;
const FIELD_TYPES = new Set<FieldType>(['text', 'textarea', 'select', 'badge', 'number']);
const THEME_KEYS = [
  'bgCanvas', 'bgSurface', 'bgElevated', 'textPrimary', 'textMuted',
  'accentPrimary', 'accentSecondary', 'borderSubtle', 'fontDisplay', 'fontBody', 'moodLabel',
];
const isRec = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

export function validateManifest(input: unknown): ValidationResult {
  const errors: ValidationError[] = [];
  const fail = (path: string, message: string) => errors.push({ path, message });
  const needStr = (obj: Record<string, unknown>, k: string, pre = '') => {
    if (!isStr(obj[k])) fail(pre ? `${pre}.${k}` : k, `${k} must be a non-empty string`);
  };
  if (!isRec(input)) return { valid: false, errors: [{ path: '', message: 'Manifest must be an object' }] };

  if (!isStr(input.id) || !SLUG_RE.test(input.id)) fail('id', 'id must match /^[a-z0-9-]+$/');
  for (const k of ['name', 'tagline', 'entityNoun']) needStr(input, k);

  if (!isRec(input.theme)) fail('theme', 'theme must be an object');
  else for (const tk of THEME_KEYS) needStr(input.theme, tk, 'theme');

  const laneIds = new Set<string>();
  if (!Array.isArray(input.lanes)) {
    fail('lanes', 'lanes must contain at least 2 lanes');
  } else {
    if (input.lanes.length < 2) fail('lanes', 'lanes must contain at least 2 lanes');
    input.lanes.forEach((l, i) => {
      if (!isRec(l)) return fail(`lanes[${i}]`, 'lane must be an object');
      if (!isStr(l.id)) fail(`lanes[${i}].id`, 'lane id must be a non-empty string');
      else if (laneIds.has(l.id)) fail(`lanes[${i}].id`, `duplicate lane id "${l.id}"`);
      else laneIds.add(l.id);
      needStr(l, 'title', `lanes[${i}]`);
    });
  }

  if (!Array.isArray(input.fields)) fail('fields', 'fields must be an array');
  else input.fields.forEach((f, i) => {
    if (!isRec(f)) return fail(`fields[${i}]`, 'field must be an object');
    needStr(f, 'key', `fields[${i}]`);
    needStr(f, 'label', `fields[${i}]`);
    if (!isStr(f.type) || !FIELD_TYPES.has(f.type as FieldType)) fail(`fields[${i}].type`, 'invalid field type');
    if (f.type === 'select' && (!Array.isArray(f.options) || f.options.length === 0 || !f.options.every(isStr))) {
      fail(`fields[${i}].options`, 'select field requires non-empty options');
    }
  });

  if (!Array.isArray(input.seedEntities)) fail('seedEntities', 'seedEntities must be an array');
  else input.seedEntities.forEach((s, i) => {
    if (!isRec(s)) return fail(`seedEntities[${i}]`, 'seed entity must be an object');
    if (!isStr(s.laneId) || !laneIds.has(s.laneId)) {
      fail(`seedEntities[${i}].laneId`, 'seed laneId must match a defined lane');
    }
    needStr(s, 'title', `seedEntities[${i}]`);
  });

  if (!isRec(input.agent)) fail('agent', 'agent must be an object');
  else {
    for (const ak of ['id', 'name', 'role', 'systemPrompt']) needStr(input.agent, ak, 'agent');
    if (!Array.isArray(input.agent.rules) || input.agent.rules.length < 1) fail('agent.rules', 'agent.rules needs >= 1 rule');
  }

  if (input.meter !== undefined) {
    if (!isRec(input.meter)) fail('meter', 'meter must be an object');
    else if (typeof input.meter.min !== 'number' || typeof input.meter.max !== 'number' || input.meter.min >= input.meter.max) {
      fail('meter', 'meter.min must be less than meter.max');
    }
  }
  return { valid: errors.length === 0, errors };
}

export function createManifestRegistry(initial: AppManifest[] = []) {
  const map = new Map<string, AppManifest>();
  const register = (manifest: AppManifest): ValidationResult => {
    const res = validateManifest(manifest);
    if (res.valid) map.set(manifest.id, manifest);
    return res;
  };
  initial.forEach((m) => register(m));
  return {
    register,
    get: (id: string) => map.get(id),
    list: () => Array.from(map.values()),
    parseAndRegister: (jsonText: string): { ok: true; manifest: AppManifest } | { ok: false; errors: ValidationError[] } => {
      try {
        const parsed = JSON.parse(jsonText) as AppManifest;
        const res = register(parsed);
        return res.valid ? { ok: true, manifest: parsed } : { ok: false, errors: res.errors };
      } catch (err) {
        return { ok: false, errors: [{ path: '$', message: err instanceof Error ? err.message : 'Invalid JSON' }] };
      }
    },
  };
}
