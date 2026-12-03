import { createManifestRegistry, type AppManifest } from '../core';
import { cryptOpsManifest } from './crypt-ops.manifest';
import { logosCryptManifest } from './logos-crypt.manifest';
import { seanceTableManifest } from './seance-table.manifest';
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
