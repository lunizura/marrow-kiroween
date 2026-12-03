export type FieldType = 'text' | 'textarea' | 'select' | 'badge' | 'number';

export interface FieldSchema {
  key: string; label: string; type: FieldType;
  options?: string[]; required?: boolean; defaultValue?: string | number;
}

export interface LaneDefinition { id: string; title: string; subtitle: string; accent: string; }

export interface AgentRule {
  trigger: 'entity_created' | 'entity_moved' | 'vote_cast' | 'manual_ask';
  condition?: { laneId?: string; minEntities?: number; keyword?: string };
  responseTemplate: string; memoryTag: string; meterDelta?: number;
}

export interface AgentPersonaConfig {
  id: string; name: string; role: string; avatarGlyph: string;
  systemPrompt: string; skillRef: string; rules: AgentRule[];
}

export interface ThemeTokens {
  bgCanvas: string; bgSurface: string; bgElevated: string;
  textPrimary: string; textMuted: string; accentPrimary: string;
  accentSecondary: string; borderSubtle: string;
  fontDisplay: string; fontBody: string; moodLabel: string;
}

export interface MeterConfig { label: string; initial: number; min: number; max: number; unit: string; }

export interface SeedEntity {
  laneId: string; title: string; fields: Record<string, string | number>;
  author: string; aiNote?: string;
}

export interface AppManifest {
  id: string; name: string; tagline: string; category: string; entityNoun: string;
  theme: ThemeTokens; lanes: LaneDefinition[]; fields: FieldSchema[];
  seedEntities: SeedEntity[]; agent: AgentPersonaConfig; meter?: MeterConfig;
}

export interface MarrowEntity {
  id: string; laneId: string; title: string; fields: Record<string, string | number>;
  author: string; createdAt: number; votes: number; aiNote?: string;
}

export interface AgentMemoryEntry { id: string; timestamp: number; tag: string; summary: string; }

export interface AgentMessage {
  id: string; sender: 'agent' | 'user'; text: string;
  timestamp: number; mode: 'live' | 'local-fallback';
}

export interface PeerPresence { id: string; name: string; color: string; lastSeen: number; }

export type MarrowEvent =
  | { id: string; ts: number; actor: string; type: 'ENTITY_CREATE'; payload: MarrowEntity }
  | { id: string; ts: number; actor: string; type: 'ENTITY_MOVE'; payload: { entityId: string; toLaneId: string } }
  | { id: string; ts: number; actor: string; type: 'ENTITY_VOTE'; payload: { entityId: string; delta: 1 | -1 } }
  | { id: string; ts: number; actor: string; type: 'ENTITY_DELETE'; payload: { entityId: string } }
  | { id: string; ts: number; actor: string; type: 'ENTITY_NOTE'; payload: { entityId: string; note: string } }
  | { id: string; ts: number; actor: string; type: 'METER_SET'; payload: { value: number } }
  | { id: string; ts: number; actor: string; type: 'USER_ASK'; payload: { text: string } }
  | { id: string; ts: number; actor: string; type: 'AGENT_REPLY'; payload: { text: string; mode: 'live' | 'local-fallback'; memoryTag?: string; memorySummary?: string; meterDelta?: number } }
  | { id: string; ts: number; actor: string; type: 'ROOM_RESET'; payload: { entities: MarrowEntity[]; meterValue: number } };

export interface RoomState {
  roomId: string; appId: string; entities: MarrowEntity[]; meterValue: number;
  events: MarrowEvent[]; agentMessages: AgentMessage[];
  agentMemory: AgentMemoryEntry[]; peers: PeerPresence[];
}

export interface SyncPacket {
  kind: 'event' | 'presence' | 'request_sync' | 'snapshot';
  clientId: string; appId: string; roomId: string;
  eventId?: string; event?: MarrowEvent; state?: RoomState; peer?: PeerPresence;
}

export interface ValidationError { path: string; message: string; }
export interface ValidationResult { valid: boolean; errors: ValidationError[]; }
