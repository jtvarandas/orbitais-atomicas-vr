# Orbitais Atómicas 3D & WebXR (VR)

**Live Demo / Demonstração:** [orbitais10a.netlify.app](https://orbitais10a.netlify.app/)

![Orbitais Atómicas 3D e WebXR — Orbital 3dz²](preview.png)

> **EN** — Interactive 3D and WebXR (VR + Hand Tracking) visualizer of hydrogen-like atomic orbitals (*s, p, d, f*) built for 10th-grade Physics & Chemistry (*Física e Química A*). Students can inspect the probability cloud, the 90% probability isosurface computed via Marching Cubes, wave-function phase signs (`+` / `−`), and 3D coordinate axes — on desktop, mobile, or VR headsets, completely offline as a Progressive Web App (PWA).
>
> **PT** — Visualizador interativo em 3D e Realidade Virtual (WebXR com deteção de mãos) de orbitais atómicas para Física e Química A (10.º ano). Permite explorar a nuvem eletrónica, a superfície de contorno (90% de probabilidade via *Marching Cubes*), a fase da função de onda (`+` / `−`) e os eixos *x, y, z* no computador, telemóvel ou óculos VR, com funcionamento offline (PWA).

## Key Features / Funcionalidades Principais

- **Three Representation Modes** — Probability cloud (*Nuvem*), 90% boundary isosurface (*Superfície*), or both simultaneously.
- **WebXR & Hand Tracking** — Enter VR mode (`VRButton`) and grab, rotate, or two-hand scale orbitals using natural pinch gestures (`XRHandPrimitiveModel`), plus floating VR controls.
- **Offline-First PWA** — Includes `manifest.webmanifest`, service worker (`sw.js`), and bundled `Three.js` + addons (`OrbitControls`, `MarchingCubes`, `VRButton`).

## Run Locally / Executar Localmente

Because the app uses ES modules and a service worker, serve the folder over HTTP:

```bash
python3 -m http.server 8000
# Open http://localhost:8000
```

## License / Licença

MIT © 2026 João Varandas *(bundled Three.js modules retain their respective MIT licenses)*.
