import { describe, expect, it } from 'vitest';
import { createManifestRegistry, validateManifest } from '../src/core';
import {
  BUILT_IN_MANIFESTS,
  createDefaultRegistry,
  STUDY_SPRINT_PRESET,
  STUDY_SPRINT_PRESET_JSON,
} from '../src/apps';

describe('manifest validation & showcase registry', () => {
  it('validates all 3 built-in manifests and STUDY_SPRINT_PRESET cleanly', () => {
    expect(BUILT_IN_MANIFESTS).toHaveLength(3);
    for (const manifest of [...BUILT_IN_MANIFESTS, STUDY_SPRINT_PRESET]) {
      const res = validateManifest(manifest);
      expect(res.valid, `${manifest.id} errors: ${JSON.stringify(res.errors)}`).toBe(true);
      expect(res.errors).toEqual([]);
      expect(manifest.seedEntities).toHaveLength(manifest.id === 'study-sprint' ? 3 : 4);
      expect(manifest.agent.rules.length).toBeGreaterThanOrEqual(manifest.id === 'study-sprint' ? 3 : 5);
    }

    const registry = createDefaultRegistry();
    expect(registry.list().map((m) => m.id)).toEqual(['crypt-ops', 'logos-crypt', 'seance-table']);
    expect(registry.get('crypt-ops')?.name).toBe('CryptOps');
    expect(registry.get('logos-crypt')?.name).toBe('LogosCrypt');
    expect(registry.get('seance-table')?.name).toBe('SeanceTable');
  });

  it('rejects invalid manifests with field-level ValidationError entries', () => {
    const broken = {
      ...STUDY_SPRINT_PRESET,
      id: 'Invalid Slug!',
      lanes: [{ id: 'only-one', title: 'Only One', subtitle: 'Too few', accent: '#fff' }],
      fields: [{ key: 'cat', label: 'Category', type: 'select', options: [] }],
      seedEntities: [{ laneId: 'missing-lane', title: 'Orphan seed', fields: {}, author: 'Tester' }],
      meter: { label: 'Bad Meter', initial: 50, min: 100, max: 10, unit: '%' },
    };

    const res = validateManifest(broken);
    expect(res.valid).toBe(false);
    const paths = res.errors.map((e) => e.path);
    expect(paths).toContain('id');
    expect(paths).toContain('lanes');
    expect(paths).toContain('fields[0].options');
    expect(paths).toContain('seedEntities[0].laneId');
    expect(paths).toContain('meter');
  });

  it('parseAndRegister rejects malformed JSON and registers valid custom 4th-app JSON', () => {
    const registry = createManifestRegistry();

    const badJson = registry.parseAndRegister('{ not valid json');
    expect(badJson.ok).toBe(false);
    if (!badJson.ok) {
      expect(badJson.errors[0]?.path).toBe('$');
    }

    const good = registry.parseAndRegister(STUDY_SPRINT_PRESET_JSON);
    expect(good.ok).toBe(true);
    expect(registry.get('study-sprint')?.name).toBe('Study Sprint Lab');
  });
});
