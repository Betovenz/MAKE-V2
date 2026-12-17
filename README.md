# MAKE V2 — 20-Component Integrated Production Studio

**Animation · Shaders · Characters · Audio · Export**  
**Pipeline:** `Brief → Layout → Animate → Polish → Render → Publish`

## Quick Start

Double-click **[`start.bat`](start.bat)** to launch the local production server and open the studio in your browser at `http://127.0.0.1:8788`.

---

## The 20 Integrated Components

### Animation & Layout
1. **01 Remotion** (`https://github.com/remotion-dev/remotion`) — Frame-accurate sequence composition, `spring()`, `interpolate()`, and master timeline controller.
2. **02 Anime.js** (`https://github.com/juliangarnier/anime`) — Timelines, elastic/spring easing, and kinetic typography choreography.
3. **03 Scene.js** (`https://github.com/daybrush/scenejs`) — CSS & Canvas multi-stop keyframe sequences (`0% → 25% → 50% → 75% → 100%`).
4. **04 Konva** (`https://github.com/konvajs/konva`) — Layered 2D vector graphics, broadcast lower-thirds, and scene cards.
5. **05 Pencil2D** (`https://github.com/pencil2d/pencil`) — Interactive hand-drawn cel animation directly on the viewport with red/cyan onion-skinning across 8 looping cel frames.
6. **06 Zdog** (`https://github.com/metafizzy/zdog`) — Playful pseudo-3D designer illustrations (Orbital Bot Mascot, Isometric Prism, Cinema Camera Gizmo).

### 3D, Shaders & Characters
7. **07 Three.js** (`https://github.com/mrdoob/three.js`) — Real-time 3D WebGL scene, dynamic key/rim lighting, particle field, and Orbit/Dolly/Crane camera rigs.
8. **08 Filament** (`https://github.com/google/filament`) — Physically Based Rendering (PBR) materials with Metallic, Roughness, Clearcoat, and ACES Filmic tone mapping.
9. **09 ozz-animation** (`https://github.com/guillaumeblanc/ozz-animation`) — 15-joint articulated skeletal character animation rig with real-time bone hierarchy gizmos and blendable clips (`Dance`, `Walk`, `Run`, `Wave`, `Jump`).
10. **10 Planck.js** (`https://github.com/piqnt/planck.js`) — 2D Box2D rigid-body physics, gravity, restitution, and interactive collision bursts.
11. **11 regl** (`https://github.com/regl-project/regl`) — Functional WebGL fragment shader pipeline with real-time uniforms (`Cyberpunk Grid`, `Aurora Flow`, `Liquid Plasma`, `Synthwave Horizon`).
12. **12 WebGL Noise** (`https://github.com/ashima/webgl-noise`) — Ashima 3D Simplex Noise (`snoise`) GLSL shader implementation with multi-octave fBm controls.
13. **13 meshoptimizer** (`https://github.com/zeux/meshoptimizer`) — Live 3D mesh LOD simplification, vertex quantization, ACMR/overdraw telemetry, and wireframe topology inspection.

### Audio Synthesis & Neural DSP
14. **14 MeloTTS** (`https://github.com/myshell-ai/MeloTTS`) — Multilingual voiceover synthesis supporting Thai (`TH`), English (`EN`), Japanese (`JP`), Spanish (`ES`), Chinese (`ZH`), and Korean (`KO`).
15. **15 RNNoise** (`https://github.com/xiph/rnnoise`) — Neural voice cleanup, FFT spectral denoising (`afftdn`), and Voice Activity Detection (VAD) gating with SNR telemetry.
16. **16 Rubber Band** (`https://github.com/breakfastquay/rubberband`) — Formant-preserving audio time-stretching (`0.60x–1.60x`) and pitch-shifting (`-8 to +8 semitones`) powered by FFmpeg `librubberband`.

### Capture, Review & Export
17. **17 OBS Studio** (`https://github.com/obsproject/obs-studio`) — Live screen/window capture (`getDisplayMedia`), webcam layer, Dual Preview/Program Studio Mode with T-Bar transitions, and OBS WebSocket v5 (`ws://127.0.0.1:4455`) bridge.
18. **18 OpenRV** (`https://github.com/AcademySoftwareFoundation/OpenRV`) — Frame-accurate shot review with `J`/`K`/`L` shuttle transport, A/B split wipe comparison, live RGB Parade & Luma Waveform scopes, Exposure (`EV`) / Gamma (`γ`) / LUT grading, and frame-pinned review notes.
19. **19 Mediabunny** (`https://github.com/Vanilagy/mediabunny`) — High-speed in-browser composite video processor and WebM stream muxer.
20. **20 FFmpeg** (`https://github.com/FFmpeg/FFmpeg`) — Production encoding, CRF compression, resolution scaling, and audio muxing into MP4 (`libx264`), WebM (`libvpx-vp9`), or Animated GIF (`lanczos`).
