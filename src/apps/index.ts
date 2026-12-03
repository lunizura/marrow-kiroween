import { createManifestRegistry, type AppManifest } from '../core';
import { cryptOpsManifest } from '../../apps/crypt-ops/manifest';
import { logosCryptManifest } from '../../apps/logos-crypt/manifest';
import { seanceTableManifest } from '../../apps/seance-table/manifest';
import { STUDY_SPRINT_PRESET, STUDY_SPRINT_PRESET_JSON } from './presets';

export const BUILT_IN_MANIFESTS: AppManifest[] = [
  cryptOpsManifest,
  logosCryptManifest,
  seanceTableManifest,
];

export {
  cryptOpsManifest,
  logosCryptManifest,
  seanceTableManifest,
  STUDY_SPRINT_PRESET,
  STUDY_SPRINT_PRESET_JSON,
};

export function createDefaultRegistry() {
  return createManifestRegistry(BUILT_IN_MANIFESTS);
}
