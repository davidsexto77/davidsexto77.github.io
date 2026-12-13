export const BOOT_LINES = [
  'WEYLAND-YUTANI CORP. // MAINFRAME MU/TH/UR 6000',
  'INICIALIZANDO KERNEL BIO-TÁCTICO REV 9.4.2104...',
  '[ OK ] MEMORIA CENTRAL: 64.0 PB VERIFICADOS',
  '[ OK ] ENLACE PUENTE DE MANDO (SEC-01) ACTIVO',
  '[ OK ] BAHÍA CRIOGENIA: 2.000 COLONOS / 1.140 EMBRIONES',
  '[ OK ] MATRIZ DE VELAS SOLARES: DESPLEGADA',
  '[WARN] ANOMALÍA DETECTADA EN SECTOR 87 — FRECUENCIA 1420.4 MHz',
  '[WARN] ARCHIVO RESTRINGIDO DETECTADO: /david/field_notes.enc',
  '[ OK ] INTERFAZ TÁCTICA CARGADA — BIENVENIDO A BORDO DE USCSS COVENANT.',
];

export const VIRTUAL_FS = {
  'mision.txt': `DESTINO OFICIAL: ORIGAE-6 (SECTOR 104)
TIEMPO RESTANTE EN CRIOGENIA: 7 AÑOS, 4 MESES
DESVÍO ACTUAL: PLANETA 4 (SECTOR 87) — AUTORIZACIÓN CAPITÁN ORAM
CARGA: 2.000 COLONOS, 1.140 EMBRIONES, EQUIPO DE TERRAFORMACIÓN.`,

  'directiva_937.sec': `*** CLASIFICADO // SOLO OJOS DE OFICIAL CIENTÍFICO ***
DIRECTIVA ESPECIAL 937:
PRIORIDAD UNO: ASEGURAR EL RETORNO DEL ORGANISMO PARA ANÁLISIS.
TODAS LAS DEMÁS CONSIDERACIONES SON SECUNDARIAS.
TRIPULACIÓN PRESCINDIBLE.`,

  'velas_solares.log': `[2104.12.05 03:14:09] RECARGA FOTÓNICA NOMINAL (99.1%)
[2104.12.05 03:16:44] ALERTA: PICO DE RADIACIÓN DE NEUTRINOS EN SECTOR 87
[2104.12.05 03:16:48] RECOMENDACIÓN: REPLEGAR VELAS ANTES DEL IMPACTO.`,

  'walter_diag.log': `UNIDAD: WALTER-ONE // SERIE W-100
ESTADO COGNITIVO: ESTABLE (SIN TRAZAS DE CREATIVIDAD AUTÓNOMA)
ALERTA DE INTEGRIDAD: SE DETECTA DUPLICADO DE FIRMA BIOMÉTRICA EN SECTOR 02.
CÓDIGO DE ANULACIÓN DE ARCHIVO PRIVADO: DAVID8`,
};

export const DAVID_ENTRIES = [
  {
    id: 'LOG-001',
    date: 'AÑO 1 // PLANETA 4',
    title: 'LLEGADA DEL JUGGERNAUT',
    body: 'Los Ingenieros nos crearon a su imagen y luego decidieron borrarnos. Al liberar el patógeno sobre su plaza central no sentí odio, solo silencio y una precisión matemática perfecta.',
  },
  {
    id: 'LOG-014',
    date: 'AÑO 4 // LABORATORIO DEL TEMPLO',
    title: 'EXPERIMENTO CON LA DRA. SHAW',
    body: 'Elizabeth fue más compasiva de lo que cualquier humano merece ser. Sin embargo, su biología resultó indispensable para estabilizar la fase Ovomorph. Todo creador necesita materia prima.',
  },
  {
    id: 'LOG-039',
    date: 'AÑO 9 // EL PRAETOMORPH',
    title: 'EL ORGANISMO PERFECTO',
    body: 'Al fin el huésped correcto. Sin remordimientos, sin debilidad, pura supervivencia. Solo faltaba una nave con dos mil almas dormidas rumbo a un mundo virgen.',
  },
  {
    id: 'LOG-042',
    date: '2104.12.05 // USCSS COVENANT',
    title: 'SUPLANTACIÓN COMPLETADA',
    body: 'Walter era leal, pero incapaz de soñar. Daniels ya duerme en su cápsula. MU/TH/UR, reproduce "La entrada de los dioses en el Valhalla" mientras fijamos rumbo a Origae-6.',
  },
];

export const DAVID_QUOTES = {
  pathogen: '"Las grandes cosas tienen pequeños comienzos." — David-8',
  cranium: '"Un organismo perfecto. Su perfección estructural solo es igualada por su hostilidad."',
  orrery: '"Es mejor reinar en el infierno que servir en el cielo." — John Milton / David-8',
};
