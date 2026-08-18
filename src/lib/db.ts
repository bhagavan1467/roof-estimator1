import fs from 'fs';
import path from 'path';
import { AppConfig, Lead, ConfigHistoryEntry } from './types';

// Determine writable DB path (use /tmp on Vercel/serverless environments)
const IS_SERVERLESS = process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NODE_ENV === 'production';
const DATA_DIR = IS_SERVERLESS ? '/tmp' : path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

const INITIAL_CONFIG: AppConfig = {
  config_version: 3,
  business: {
    name: 'Northline Roofing & Exteriors',
    region: 'Columbus, OH',
    currency: 'USD',
  },
  questions: [
    {
      key: 'roof_area',
      label: 'Roughly how big is your roof?',
      type: 'number',
      unit: 'sq ft',
      required: true,
      min: 300,
      max: 12000,
      active: true,
    },
    {
      key: 'material',
      label: 'What material do you want?',
      type: 'select',
      required: true,
      active: true,
      options: [
        { value: 'asphalt_3tab', label: 'Asphalt shingle - 3-tab', rate_per_sqft: 4.25 },
        { value: 'asphalt_arch', label: 'Asphalt shingle - architectural', rate_per_sqft: 5.90 },
        { value: 'metal_standing', label: 'Standing seam metal', rate_per_sqft: 12.40 },
        { value: 'cedar_shake', label: 'Cedar shake', rate_per_sqft: 11.10 },
      ],
    },
    {
      key: 'pitch',
      label: 'How steep is the roof?',
      type: 'select',
      required: true,
      active: true,
      options: [
        { value: 'low', label: 'Low - you could walk on it', multiplier: 1.0 },
        { value: 'medium', label: 'Medium', multiplier: '1.12' },
        { value: 'steep', label: 'Steep - not walkable', multiplier: 1.30 },
      ],
    },
    {
      key: 'layers',
      label: 'How many layers of old roofing are on there now?',
      type: 'select',
      required: true,
      active: true,
      options: [
        { value: '0', label: 'None - new build', tear_off_per_sqft: 0 },
        { value: '1', label: 'One layer', tear_off_per_sqft: 1.15 },
        { value: '2', label: 'Two or more layers', tear_off_per_sqft: 2.05 },
      ],
    },
    {
      key: 'stories',
      label: 'How many stories is the house?',
      type: 'select',
      required: true,
      active: true,
      options: [
        { value: '1', label: 'Single storey', multiplier: 1.0 },
        { value: '2', label: 'Two storeys', multiplier: 1.08 },
        { value: '3', label: 'Three or more', multiplier: 1.18 },
      ],
    },
  ],
  modifiers: {
    waste_factor: 0.10,
    permit_flat_fee: 350,
    range_spread_pct: 12,
  },
  webhook_url: '',
  updated_at: '2026-08-18T12:00:00Z',
  updated_by: 'System Seed',
};

const INITIAL_LEADS: Lead[] = [
  {
    id: 'ld_1041',
    captured_at: '2026-06-02T14:20:11Z',
    config_version: 3,
    name: 'Ana Ruiz',
    phone: '+1-614-555-0148',
    email: 'aruiz@example.com',
    answers: {
      roof_area: 2100,
      material: 'asphalt_arch',
      pitch: 'medium',
      layers: '1',
      stories: '2',
    },
    estimate_low: 21480,
    estimate_high: 27260,
  },
  {
    id: 'ld_0917',
    captured_at: '2026-03-18T09:02:44Z',
    config_version: 1,
    name: 'Bill Tanner',
    phone: '+1-614-555-0192',
    email: 'btanner@example.com',
    answers: {
      roof_area: 1450,
      material: 'slate_natural',
      pitch: 'steep',
      chimney_count: 2,
      gutter_replace: 'yes',
    },
    estimate_low: 38900,
    estimate_high: 44100,
  },
  {
    id: 'ld_1102',
    captured_at: '2026-07-11T18:47:03Z',
    config_version: 3,
    name: 'Priya Nair',
    phone: '+1-614-555-0177',
    email: 'pnair@example.com',
    answers: {
      roof_area: 900,
      material: 'metal_standing',
      pitch: 'low',
      layers: '0',
      stories: '1',
    },
    estimate_low: 12240,
    estimate_high: 15530,
  },
];

const INITIAL_HISTORY: ConfigHistoryEntry[] = [
  {
    id: 'hist_v1',
    config_version: 1,
    changed_at: '2026-01-10T08:00:00Z',
    changed_by: 'Dale Whitmore',
    description: 'Initial system deployment with basic roofing options.',
    snapshot: INITIAL_CONFIG,
  },
  {
    id: 'hist_v2',
    config_version: 2,
    changed_at: '2026-03-01T10:15:00Z',
    changed_by: 'Dale Whitmore',
    description: 'Updated asphalt shingle material rates following distributor price increase.',
    snapshot: INITIAL_CONFIG,
  },
  {
    id: 'hist_v3',
    config_version: 3,
    changed_at: '2026-05-15T14:30:00Z',
    changed_by: 'Dale Whitmore',
    description: 'Added 3-story multiplier and adjusted tear-off removal rate.',
    snapshot: INITIAL_CONFIG,
  },
];

interface DatabaseSchema {
  config: AppConfig;
  leads: Lead[];
  history: ConfigHistoryEntry[];
}

// In-Memory fallback store
let memoryDb: DatabaseSchema = {
  config: JSON.parse(JSON.stringify(INITIAL_CONFIG)),
  leads: JSON.parse(JSON.stringify(INITIAL_LEADS)),
  history: JSON.parse(JSON.stringify(INITIAL_HISTORY)),
};

function ensureDataDir(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.warn('Could not create data directory, using memory fallback:', err);
  }
}

function getDatabase(): DatabaseSchema {
  try {
    ensureDataDir();
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && parsed.config && parsed.leads) {
        memoryDb = parsed;
        return memoryDb;
      }
    } else {
      try {
        fs.writeFileSync(DB_FILE, JSON.stringify(memoryDb, null, 2), 'utf-8');
      } catch (e) {
        console.warn('Filesystem write not available, staying in memory store');
      }
    }
  } catch (err) {
    console.warn('Error accessing database file, falling back to memory state:', err);
  }
  return memoryDb;
}

function saveDatabase(newDb: DatabaseSchema): void {
  memoryDb = newDb;
  try {
    ensureDataDir();
    fs.writeFileSync(DB_FILE, JSON.stringify(newDb, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Filesystem save error (handled gracefully via memory store):', err);
  }
}

export const db = {
  getConfig(): AppConfig {
    const data = getDatabase();
    return data.config;
  },

  getPublicConfig(): AppConfig {
    const data = getDatabase();
    return {
      ...data.config,
      questions: data.config.questions.filter((q) => q.active),
    };
  },

  updateConfig(newConfig: AppConfig, changedBy: string, description: string): AppConfig {
    const data = getDatabase();
    const nextVersion = data.config.config_version + 1;

    const updatedConfig: AppConfig = {
      ...newConfig,
      config_version: nextVersion,
      updated_at: new Date().toISOString(),
      updated_by: changedBy,
    };

    const historyEntry: ConfigHistoryEntry = {
      id: `hist_${Date.now()}`,
      config_version: nextVersion,
      changed_at: updatedConfig.updated_at!,
      changed_by: changedBy,
      description: description || `Config updated to v${nextVersion}`,
      snapshot: updatedConfig,
    };

    const updatedDb: DatabaseSchema = {
      ...data,
      config: updatedConfig,
      history: [historyEntry, ...data.history],
    };

    saveDatabase(updatedDb);
    return updatedConfig;
  },

  getLeads(): Lead[] {
    const data = getDatabase();
    return data.leads;
  },

  addLead(leadData: Omit<Lead, 'id' | 'captured_at'>): Lead {
    const data = getDatabase();
    const newLead: Lead = {
      ...leadData,
      id: `ld_${Date.now().toString(36)}`,
      captured_at: new Date().toISOString(),
    };

    const updatedDb: DatabaseSchema = {
      ...data,
      leads: [newLead, ...data.leads],
    };

    saveDatabase(updatedDb);
    return newLead;
  },

  getHistory(): ConfigHistoryEntry[] {
    const data = getDatabase();
    return data.history;
  },
};
