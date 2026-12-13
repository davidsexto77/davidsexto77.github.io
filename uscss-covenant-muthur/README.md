# USCSS COVENANT // MU/TH/UR 6000

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-39ff9e?style=for-the-badge)

Interfaz táctica interactiva inspirada en **Alien: Covenant** y los sistemas de a bordo **Weyland-Yutani / MU/TH/UR 6000**. Desarrollada 100% con **HTML5, CSS3 y JavaScript vanilla (ES Modules)** sin dependencias externas ni pasos de compilación, lista para desplegar directamente en **GitHub Pages**.

---

## Características principales

- **Secuencia de arranque BIOS (`MU/TH/UR 6000 BOOT`)**: diagnóstico inicial de memoria, criogenia y velas solares (con opción de saltar).
- **HUD Persistente y Modo Alerta Roja**: telemetría en vivo, filtro CRT activable, motor de sonido procedural basado en **Web Audio API** (sin archivos externos) y modo de emergencia global.
- **01 // Telemetría y Sector 87**:
  - Mapa orbital interactivo de la ruta hacia Origae-6 y la anomalía del Planeta 4.
  - Simulación del incidente de la **Tormenta de Neutrinos** con monitor ECG en tiempo real y protocolo de estabilización de velas solares.
  - Decodificador de la transmisión anómala con osciloscopio animado y registro de tripulación.
- **02 // Plano Táctico de Cubiertas**:
  - Esquema interactivo de los 6 sectores clave de la nave (Puente, Bahía de Criogenia, Laboratorio Médico, Hangar, Bodega de Carga e Ingeniería).
  - Control de **sellado de mamparos** y **despresurización de emergencia** con cálculo dinámico de presión (kPa) y oxígeno (%).
- **03 // Archivo Biológico (Biolab)**:
  - Escáner procedural en Canvas para 4 especímenes (Neomorph, Praetomorph, Patógeno Negro y Ovomorph).
  - Bloques `[CENSURADO]` desencriptables con persistencia en `localStorage`.
- **04 // Rastreador de Movimiento M314**:
  - Radar táctico con persistencia de fósforo, generación de contactos hostiles, simulación de oleadas y sonar Web Audio cuya frecuencia aumenta al acercarse la amenaza.
- **05 // Archivo Secreto de David**:
  - Módulo cifrado desbloqueable mediante código de acceso o desde la consola.
  - Cuaderno de campo del Planeta 4 con ilustraciones generadas proceduralmente en Canvas y registros corruptos.
- **06 // Consola MU/TH/UR 6000 v2**:
  - Terminal interactiva con historial (`↑` / `↓`), autocompletado (`Tab`) y comandos tipo Unix.
  - Secuencia de autodestrucción abortable con cuenta atrás y sirena sintetizada.

---

## Estructura del proyecto

```text
uscss-covenant-muthur/
├── index.html               # Estructura del HUD y carga de módulos ES
├── README.md                # Documentación del proyecto
├── LICENSE                  # Licencia MIT
├── css/
│   ├── variables.css        # Paleta Weyland-Yutani, Alerta Roja y tipografía
│   ├── layout.css           # Rejilla principal, barra superior y responsive
│   ├── components.css       # Paneles, tarjetas, controles y terminal
│   └── effects.css          # Filtro CRT, scanlines, glitch y animaciones
└── js/
    ├── main.js              # Boot sequence, router de módulos y atajos
    ├── state.js             # Estado global y persistencia en localStorage
    ├── audio.js             # Sintetizador Web Audio API
    ├── data/
    │   ├── crew.js          # Manifiesto de tripulación y criogenia
    │   ├── specimens.js     # Base de datos biológica y textos censurados
    │   └── logs.js          # Transmisiones, sistema de archivos y notas de David
    └── modules/
        ├── telemetry.js     # Mapa orbital, ECG y Tormenta de Neutrinos
        ├── deckmap.js       # Plano interactivo y control de presión/mamparos
        ├── biolab.js        # Escáner Canvas de especímenes y desencriptación
        ├── tracker.js       # Rastreador de movimiento M314
        ├── david.js         # Archivo clasificado de David y bocetos Canvas
        └── terminal.js      # Consola MU/TH/UR 6000
```

---

## Comandos de la consola MU/TH/UR 6000

| Comando | Descripción |
| :--- | :--- |
| `help` | Muestra la lista completa de comandos disponibles |
| `status` | Informe global de casco, oxígeno, criogenia y sectores |
| `ls` / `cat <archivo>` | Explora el sistema de archivos interno de MU/TH/UR |
| `decrypt <objetivo>` | Desencripta archivos restringidos (p. ej. `decrypt david` o `decrypt all`) |
| `storm` / `stabilize` | Simula o estabiliza la tormenta de neutrinos en las velas solares |
| `lockdown` | Sella todos los mamparos y activa la Alerta Roja |
| `alerta` | Alterna el estado de Alerta Roja |
| `orden 937` | Consulta la directiva especial corporativa |
| `david` / `walter` | Accede a diagnósticos de sintéticos |
| `flauta` | Reproduce el patrón armónico registrado en el Planeta 4 |
| `selfdestruct` / `abort` | Inicia o cancela la secuencia de autodestrucción (10 s) |
| `reboot` | Reinicia la secuencia BIOS de MU/TH/UR 6000 |
| `clear` / `reset` | Limpia la consola o restablece el progreso guardado |

---

## Atajos de teclado

- `1` – `6`: Cambia rápidamente entre módulos
- `M`: Activa o silencia el sintetizador de audio
- `ESC`: Salta la secuencia de arranque BIOS

---

## Despliegue en local y GitHub Pages

> **Nota**: Como el proyecto utiliza **ES Modules (`type="module"`)**, debes abrirlo mediante un servidor HTTP local (no haciendo doble clic en `file://`).

### En local
```bash
# Con Python 3
python3 -m http.server 8080

# O con la extensión "Live Server" de VS Code
```
Abre `http://localhost:8080` en tu navegador.

### En GitHub Pages
1. Sube todos los archivos a un repositorio de GitHub en la rama `main`.
2. Ve a **Settings → Pages**.
3. En **Build and deployment → Source**, elige **Deploy from a branch**.
4. Selecciona la rama `main` y la carpeta `/ (root)`, y pulsa **Save**.
5. En menos de un minuto tendrás tu web activa en `https://<tu-usuario>.github.io/<nombre-del-repo>/`.
