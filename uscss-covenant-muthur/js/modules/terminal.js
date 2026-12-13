import { state, emit, getGlobalO2, resetSavedState } from '../state.js';
import { audio } from '../audio.js';
import { VIRTUAL_FS } from '../data/logs.js';
import { triggerNeutrinoStorm, stabilizeSails } from './telemetry.js';
import { sealAllSectors, restoreAllSectors } from './deckmap.js';
import { decryptAllBiolab } from './biolab.js';
import { unlockDavidArchive } from './david.js';

const COMMAND_LIST = [
  'help',
  'status',
  'ls',
  'cat',
  'decrypt',
  'storm',
  'stabilize',
  'lockdown',
  'restore',
  'alerta',
  'orden 937',
  'david',
  'walter',
  'flauta',
  'selfdestruct',
  'abort',
  'reboot',
  'clear',
  'reset',
];

const history = [];
let historyIndex = -1;

export function initTerminal({ toggleRedAlert, startSelfDestruct, abortSelfDestruct, runBootSequence }) {
  const form = document.getElementById('terminal-form');
  const input = document.getElementById('terminal-input');

  printLine('MU/TH/UR 6000 — INTERFAZ DE COMANDOS v2.104', 'term-sys');
  printLine('Escribe "help" para ver la lista de comandos o pulsa TAB para autocompletar.', 'term-dim');

  input?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0 && historyIndex < history.length - 1) {
        historyIndex++;
        input.value = history[history.length - 1 - historyIndex];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        historyIndex--;
        input.value = history[history.length - 1 - historyIndex];
      } else {
        historyIndex = -1;
        input.value = '';
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const partial = input.value.trim().toLowerCase();
      if (!partial) return;
      const match = COMMAND_LIST.find((c) => c.startsWith(partial));
      if (match) {
        input.value = match;
        audio.key();
      }
    } else if (e.key.length === 1) {
      audio.key();
    }
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = input.value.trim();
    if (!raw) return;

    history.push(raw);
    historyIndex = -1;
    input.value = '';

    printLine(`MUTHUR@COVENANT:~$ ${raw}`, 'term-cmd');
    executeCommand(raw, { toggleRedAlert, startSelfDestruct, abortSelfDestruct, runBootSequence });
  });
}

export function printLine(text, cls = 'term-sys') {
  const out = document.getElementById('terminal-output');
  if (!out) return;
  const div = document.createElement('div');
  div.className = `term-line ${cls}`;
  div.textContent = text;
  out.appendChild(div);
  out.scrollTop = out.scrollHeight;
}

function executeCommand(raw, actions) {
  const lower = raw.toLowerCase();
  const [cmd, ...args] = lower.split(/\s+/);
  const argStr = args.join(' ');

  if (lower === 'orden 937' || lower === 'order 937') {
    audio.alertSiren();
    printLine(VIRTUAL_FS['directiva_937.sec'], 'term-err');
    return;
  }

  switch (cmd) {
    case 'help':
      printLine(
        `COMANDOS DISPONIBLES:
  help               Muestra esta ayuda
  status             Informe global de la USCSS Covenant
  ls                 Lista archivos del sistema MU/TH/UR
  cat <archivo>      Lee un archivo (ej. cat mision.txt)
  decrypt <objetivo> Desencripta "david" o "all" (todos los archivos Biolab)
  storm / stabilize  Simula o estabiliza la Tormenta de Neutrinos
  lockdown / restore Sella todos los mamparos o restaura sectores
  alerta             Alterna el estado de Alerta Roja
  orden 937          Consulta la directiva especial corporativa
  david / walter     Diagnóstico de unidades sintéticas
  flauta             Reproduce la melodía armónica del Planeta 4
  selfdestruct       Inicia secuencia de autodestrucción (10s)
  abort              Cancela la autodestrucción activa
  reboot             Reinicia la secuencia BIOS
  clear / reset      Limpia consola o borra progreso guardado`,
        'term-sys'
      );
      break;

    case 'status':
      printLine(
        `USCSS COVENANT // INFORME DE ESTADO
  CASCO: ${state.hullIntegrity.toFixed(1)}%
  O2 GLOBAL: ${getGlobalO2()}%
  COLONOS EN CRIOGENIA: ${state.cryoAlive} / ${state.cryoTotal}
  TORMENTA DE NEUTRINOS: ${state.stormActive ? 'ACTIVA [CRÍTICO]' : 'INACTIVA'}
  ALERTA ROJA: ${state.redAlert ? 'ACTIVA' : 'NOMINAL'}
  ARCHIVO DAVID: ${state.davidUnlocked ? 'DESBLOQUEADO' : 'ENCRIPTADO'}`,
        'term-sys'
      );
      break;

    case 'ls':
      printLine(Object.keys(VIRTUAL_FS).join('    '), 'term-sys');
      break;

    case 'cat':
      if (!argStr) {
        printLine('Uso: cat <archivo>. Ejecuta "ls" para ver los archivos.', 'term-err');
      } else if (VIRTUAL_FS[argStr]) {
        printLine(VIRTUAL_FS[argStr], 'term-sys');
      } else {
        printLine(`ERROR: Archivo "${argStr}" no encontrado.`, 'term-err');
      }
      break;

    case 'decrypt':
      if (argStr === 'david') {
        unlockDavidArchive();
        printLine('ACCESO CONCEDIDO: Módulo 05 [ARCHIVO DAVID] desbloqueado.', 'term-sys');
      } else if (argStr === 'all' || argStr === 'biolab') {
        decryptAllBiolab();
        unlockDavidArchive();
        printLine('DESENCRIPTACIÓN COMPLETA: Todos los registros Biolab y Archivo David liberados.', 'term-sys');
      } else {
        printLine('Uso: decrypt david | decrypt all', 'term-dim');
      }
      break;

    case 'storm':
      triggerNeutrinoStorm();
      printLine('ALERTA: Tormenta de neutrinos impactando las velas solares.', 'term-err');
      break;

    case 'stabilize':
      stabilizeSails();
      printLine('Velas solares estabilizadas. Flujo de radiación bajo control.', 'term-sys');
      break;

    case 'lockdown':
      sealAllSectors();
      if (!state.redAlert) actions.toggleRedAlert(true);
      printLine('PROTOCOLO LOCKDOWN: Todos los mamparos sellados. Alerta Roja activada.', 'term-err');
      break;

    case 'restore':
      restoreAllSectors();
      if (state.redAlert) actions.toggleRedAlert(false);
      printLine('Sistemas de presurización y mamparos restaurados a estado nominal.', 'term-sys');
      break;

    case 'alerta':
      actions.toggleRedAlert();
      printLine(`ALERTA ROJA: ${state.redAlert ? 'ACTIVADA' : 'DESACTIVADA'}.`, state.redAlert ? 'term-err' : 'term-sys');
      break;

    case 'david':
      printLine(
        `UNIDAD DAVID-8 // PROTOTIPO WEYLAND CORP.
ESTADO: ACTIVO (REGISTRO IRREGULAR EN CUBIERTA B)
MENSAJE INTERCEPTADO: "Yo toco las notas... tú soplas."
TIP: Ejecuta "decrypt david" para abrir su cuaderno de campo.`,
        'term-cmd'
      );
      break;

    case 'walter':
      printLine(VIRTUAL_FS['walter_diag.log'], 'term-sys');
      break;

    case 'flauta':
      audio.playFluteMotif();
      printLine('▶ Reproduciendo secuencia armónica registrada en Planeta 4...', 'term-cmd');
      break;

    case 'selfdestruct':
      actions.startSelfDestruct();
      printLine('ADVERTENCIA CRÍTICA: Secuencia de autodestrucción iniciada (10.0s). Escribe "abort" para cancelar.', 'term-err');
      break;

    case 'abort':
      actions.abortSelfDestruct();
      printLine('SECUENCIA DE AUTODESTRUCCIÓN ABORTADA.', 'term-sys');
      break;

    case 'reboot':
      actions.runBootSequence();
      break;

    case 'clear': {
      const out = document.getElementById('terminal-output');
      if (out) out.innerHTML = '';
      break;
    }

    case 'reset':
      resetSavedState();
      emit('biolab-refresh');
      emit('david-refresh');
      emit('hud-update');
      printLine('Memoria persistente local restablecida a valores de fábrica.', 'term-dim');
      break;

    default:
      audio.error();
      printLine(`COMANDO NO RECONOCIDO: "${raw}". Escribe "help" para ver las opciones.`, 'term-err');
  }
}
