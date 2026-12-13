const STORAGE_KEY = 'uscss_covenant_muthur_v2';

const DEFAULT_PERSISTED = {
  crtEnabled: true,
  audioEnabled: true,
  davidUnlocked: false,
  decryptedBlocks: [],
  signalDecoded: false,
};

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PERSISTED };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      decryptedBlocks: Array.isArray(parsed.decryptedBlocks) ? parsed.decryptedBlocks : [],
    };
  } catch {
    return { ...DEFAULT_PERSISTED };
  }
}

const persisted = loadPersisted();

export const state = {
  activeModule: 'telemetry',
  crtEnabled: persisted.crtEnabled,
  audioEnabled: persisted.audioEnabled,
  redAlert: false,
  stormActive: false,
  hullIntegrity: 98.4,
  cryoAlive: 2000,
  cryoTotal: 2000,
  davidUnlocked: persisted.davidUnlocked,
  decryptedBlocks: new Set(persisted.decryptedBlocks),
  signalDecoded: persisted.signalDecoded,
  selfDestructActive: false,
  selfDestructRemaining: 10.0,
  sectors: [
    {
      id: 'SEC-01',
      name: 'PUENTE DE MANDO',
      deck: 'CUBIERTA A',
      pressure: 101.3,
      o2: 21.0,
      temp: 20.5,
      sealed: false,
      depressurized: false,
      crewCount: 4,
      notes: 'Centro neurálgico de navegación y enlaces con MU/TH/UR 6000.',
    },
    {
      id: 'SEC-02',
      name: 'BAHÍA DE CRIOGENIA',
      deck: 'CUBIERTA B',
      pressure: 101.1,
      o2: 20.8,
      temp: 16.0,
      sealed: false,
      depressurized: false,
      crewCount: 2000,
      notes: 'Alberga 2.000 colonos y 1.140 embriones humanos en hipersueño.',
    },
    {
      id: 'SEC-03',
      name: 'LABORATORIO MÉDICO',
      deck: 'CUBIERTA B',
      pressure: 101.4,
      o2: 21.2,
      temp: 19.2,
      sealed: false,
      depressurized: false,
      crewCount: 2,
      notes: 'Unidad de cuarentena biológica nivel 4. Protocolo de contención activo.',
    },
    {
      id: 'SEC-04',
      name: 'HANGAR LANDER-1',
      deck: 'CUBIERTA C',
      pressure: 100.8,
      o2: 20.6,
      temp: 14.5,
      sealed: false,
      depressurized: false,
      crewCount: 2,
      notes: 'Plataforma de despliegue orbital para lanzaderas y vehículos de carga.',
    },
    {
      id: 'SEC-05',
      name: 'BODEGA DE TERRAFORMACIÓN',
      deck: 'CUBIERTA D',
      pressure: 100.9,
      o2: 20.7,
      temp: 12.8,
      sealed: false,
      depressurized: false,
      crewCount: 1,
      notes: 'Maquinaria pesada, módulos habitacionales y compuerta exterior de expulsión.',
    },
    {
      id: 'SEC-06',
      name: 'INGENIERÍA Y VELAS SOLARES',
      deck: 'CUBIERTA E',
      pressure: 101.0,
      o2: 20.9,
      temp: 24.4,
      sealed: false,
      depressurized: false,
      crewCount: 3,
      notes: 'Núcleo de fusión y matriz de recarga fotónica desplegable.',
    },
  ],
};

const listeners = new Set();

export function saveState() {
  try {
    const payload = {
      crtEnabled: state.crtEnabled,
      audioEnabled: state.audioEnabled,
      davidUnlocked: state.davidUnlocked,
      decryptedBlocks: Array.from(state.decryptedBlocks),
      signalDecoded: state.signalDecoded,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function resetSavedState() {
  state.crtEnabled = true;
  state.audioEnabled = true;
  state.davidUnlocked = false;
  state.decryptedBlocks.clear();
  state.signalDecoded = false;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  emit('state-changed');
}

export function on(eventName, callback) {
  const entry = { eventName, callback };
  listeners.add(entry);
  return () => listeners.delete(entry);
}

export function emit(eventName, detail = null) {
  for (const entry of listeners) {
    if (entry.eventName === eventName || entry.eventName === '*') {
      entry.callback(detail, eventName);
    }
  }
}

export function getGlobalO2() {
  const sum = state.sectors.reduce((acc, s) => acc + s.o2, 0);
  return (sum / state.sectors.length).toFixed(1);
}
