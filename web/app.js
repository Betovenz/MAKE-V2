/* ============================================================================
 * MAKE V2 — Studio Controller & 6-Stage Pipeline Orchestrator (app.js)
 * Brief -> Layout -> Animate -> Polish -> Render -> Publish
 * ============================================================================ */

(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  const STAGES = ["brief", "layout", "animate", "polish", "render", "publish"];
  const STAGE_TITLES = {
    brief: "01 · Brief & Storyboard",
    layout: "02 · Layout (Konva · Pencil2D · Zdog)",
    animate: "03 · Animate (Remotion · Three · ozz · Planck)",
    polish: "04 · Polish (Filament · regl · MeloTTS · RNNoise)",
    render: "05 · Render (OBS Studio · OpenRV)",
    publish: "06 · Publish (Mediabunny · FFmpeg)",
  };

  const DEFAULT_COMPONENTS = [
    { id: "01", name: "Remotion", category: "Animation", stage: "animate", repo: "https://github.com/remotion-dev/remotion", desc: "React video engine & frame-accurate sequence composition" },
    { id: "02", name: "Anime.js", category: "Animation", stage: "animate", repo: "https://github.com/juliangarnier/anime", desc: "Timelines, easing and staggered choreography" },
    { id: "03", name: "Scene.js", category: "Animation", stage: "animate", repo: "https://github.com/daybrush/scenejs", desc: "CSS keyframes and animated timeline sequences" },
    { id: "04", name: "Konva", category: "Animation", stage: "layout", repo: "https://github.com/konvajs/konva", desc: "Layered 2D vector graphics and lower-thirds" },
    { id: "05", name: "Pencil2D", category: "Animation", stage: "layout", repo: "https://github.com/pencil2d/pencil", desc: "Hand-drawn cel animation with onion-skinning" },
    { id: "06", name: "Zdog", category: "Animation", stage: "layout", repo: "https://github.com/metafizzy/zdog", desc: "Playful pseudo-3D vector illustrations" },
    { id: "07", name: "Three.js", category: "Shaders", stage: "animate", repo: "https://github.com/mrdoob/three.js", desc: "3D scenes, dynamic lighting and orbit cameras" },
    { id: "08", name: "Filament", category: "Shaders", stage: "polish", repo: "https://github.com/google/filament", desc: "Physically based rendering (PBR) materials" },
    { id: "09", name: "ozz-animation", category: "Characters", stage: "animate", repo: "https://github.com/guillaumeblanc/ozz-animation", desc: "15-joint skeletal character animation rig" },
    { id: "10", name: "Planck.js", category: "Characters", stage: "animate", repo: "https://github.com/piqnt/planck.js", desc: "2D Box2D rigid-body physics and collisions" },
    { id: "11", name: "regl", category: "Shaders", stage: "polish", repo: "https://github.com/regl-project/regl", desc: "Functional custom WebGL fragment shaders" },
    { id: "12", name: "WebGL Noise", category: "Shaders", stage: "polish", repo: "https://github.com/ashima/webgl-noise", desc: "Ashima procedural 3D Simplex noise for shaders" },
    { id: "13", name: "meshoptimizer", category: "Shaders", stage: "polish", repo: "https://github.com/zeux/meshoptimizer", desc: "Lighter 3D models, faster rendering & LOD" },
    { id: "14", name: "MeloTTS", category: "Audio", stage: "polish", repo: "https://github.com/myshell-ai/MeloTTS", desc: "Multilingual neural voiceovers" },
    { id: "15", name: "RNNoise", category: "Audio", stage: "polish", repo: "https://github.com/xiph/rnnoise", desc: "Neural voice cleanup & VAD spectral gate" },
    { id: "16", name: "Rubber Band", category: "Audio", stage: "polish", repo: "https://github.com/breakfastquay/rubberband", desc: "Formant-preserving time-stretch & pitch shift" },
    { id: "17", name: "OBS Studio", category: "Export", stage: "render", repo: "https://github.com/obsproject/obs-studio", desc: "Screen capture, Studio Mode & OBS WebSocket" },
    { id: "18", name: "OpenRV", category: "Export", stage: "render", repo: "https://github.com/AcademySoftwareFoundation/OpenRV", desc: "Shot review, A/B wipe, scopes & frame notes" },
    { id: "19", name: "Mediabunny", category: "Export", stage: "publish", repo: "https://github.com/Vanilagy/mediabunny", desc: "Fast multi-track video processing in browser" },
    { id: "20", name: "FFmpeg", category: "Export", stage: "publish", repo: "https://github.com/FFmpeg/FFmpeg", desc: "Encoding, CRF compression and master delivery" },
  ];

  const state = {
    stage: "brief",
    pillarFilter: "all",
    focusedCompId: "01",
    components: DEFAULT_COMPONENTS,
    enabled: Object.fromEntries(DEFAULT_COMPONENTS.map((c) => [c.id, true])),
    playing: true,
    shuttleSpeed: 1.0,
    fps: 30,
    durationSec: 12,
    currentFrame: 0,
    pencilDrawMode: false,
    isDrawing: false,
    openRvWipe: false,
    obsDualMode: false,
    obsTbar: 0,
    obsCaptureActive: false,
    lastAudioFilename: "",
    lastMediabunnyBase64: "",
    scenes: [
      { title: "01 · เปิดมิติ MAKE V2 Studio", subtitle: "Remotion + Anime.js Choreography", narration: "ก้าวเข้าสู่สตูดิโอโปรดักชันที่รวม 20 เอ็นจินระดับโลกไว้ในระบบเดียว", durationSec: 3, cameraAngle: "Orbit Wide" },
      { title: "02 · เลเยอร์กราฟิก & ฟิสิกส์", subtitle: "Konva + Pencil2D + Zdog + Planck.js", narration: "ผสานเวกเตอร์สองมิติ เส้นวาดมือแอนิเมชัน และระบบฟิสิกส์การชนแบบเรียลไทม์", durationSec: 3, cameraAngle: "Dynamic Dolly" },
      { title: "03 · เฉดเดอร์ PBR & ตัวละคร", subtitle: "Three.js + Filament + ozz-animation + regl", narration: "เรนเดอร์วัสดุสมจริงควบคู่ตัวละครโครงกระดูกและเฉดเดอร์ WebGL Noise", durationSec: 3, cameraAngle: "Hero Close-Up" },
      { title: "04 · เสียงพากย์ & ส่งออกระดับมาสเตอร์", subtitle: "MeloTTS + RNNoise + Rubber Band + FFmpeg", narration: "สังเคราะห์เสียงพากย์หลายภาษา ตัดเสียงรบกวน และเข้ารหัสผ่าน FFmpeg ทันที", durationSec: 3, cameraAngle: "Cinematic Crane" },
    ],
    rvNotes: [
      { frame: 24, text: "Check Filament clearcoat highlight on hero mesh" },
      { frame: 110, text: "Verify ozz-animation skeletal dance transition" },
    ],
  };

  function toast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 3100);
  }

  async function apiPost(url, payload) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload || {}),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  function hexToRgbNorm(hex) {
    const clean = (hex || "#6366f1").replace("#", "");
    const num = parseInt(clean, 16) || 0x6366f1;
    return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
  }

  // --------------------------------------------------------------------------
  // PIPELINE STAGE SWITCHING (Brief -> Layout -> Animate -> Polish -> Render -> Publish)
  // --------------------------------------------------------------------------
  function setStage(stage) {
    if (!STAGES.includes(stage)) return;
    state.stage = stage;

    $$("#pipeline-stepper .step-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.stage === stage);
    });

    $$(".stage-pane").forEach((pane) => pane.classList.add("hidden"));
    $(`#pane-${stage}`)?.classList.remove("hidden");

    const idx = STAGES.indexOf(stage);
    $("#inspector-stage-kicker").textContent = `STAGE 0${idx + 1} OF 06 · PIPELINE`;
    $("#inspector-stage-title").textContent = STAGE_TITLES[stage] || stage;
    $("#vp-stage-badge").textContent = `STAGE 0${idx + 1} · ${stage.toUpperCase()}`;
  }

  $$("#pipeline-stepper .step-btn").forEach((btn) => {
    btn.addEventListener("click", () => setStage(btn.dataset.stage));
  });

  $("#btn-prev-stage")?.addEventListener("click", () => {
    const idx = STAGES.indexOf(state.stage);
    setStage(STAGES[(idx - 1 + STAGES.length) % STAGES.length]);
  });

  $("#btn-next-stage")?.addEventListener("click", () => {
    const idx = STAGES.indexOf(state.stage);
    setStage(STAGES[(idx + 1) % STAGES.length]);
  });

  $("#btn-quick-publish")?.addEventListener("click", () => {
    setStage("publish");
    toast("Ready to Render with 19 Mediabunny & 20 FFmpeg");
  });

  // --------------------------------------------------------------------------
  // LEFT DOCK: 20 COMPONENTS SIDEBAR & MATRIX MODAL
  // --------------------------------------------------------------------------
  function renderComponentSidebar() {
    const list = $("#component-sidebar-list");
    if (!list) return;

    const filtered = state.components.filter(
      (c) => state.pillarFilter === "all" || c.category === state.pillarFilter
    );

    const enabledCount = Object.values(state.enabled).filter(Boolean).length;
    $("#active-engines-count").textContent = `${enabledCount}/20 ON`;

    list.innerHTML = filtered
      .map((c) => {
        const isOn = state.enabled[c.id] !== false;
        const isFocused = state.focusedCompId === c.id;
        return `
          <div class="comp-item ${isOn ? "" : "disabled"} ${isFocused ? "focused" : ""}" data-id="${c.id}" data-stage="${c.stage}">
            <div class="comp-item-left">
              <span class="comp-num">${c.id}</span>
              <div class="comp-info">
                <b>${c.name}</b>
                <small>${c.category} · ${c.desc}</small>
              </div>
            </div>
            <button class="comp-toggle" data-toggle="${c.id}" title="Toggle component in live pipeline">${isOn ? "ON" : "OFF"}</button>
          </div>
        `;
      })
      .join("");

    list.querySelectorAll(".comp-item").forEach((row) => {
      row.addEventListener("click", (e) => {
        const toggleId = e.target?.dataset?.toggle;
        if (toggleId) {
          e.stopPropagation();
          state.enabled[toggleId] = !state.enabled[toggleId];
          renderComponentSidebar();
          const comp = state.components.find((x) => x.id === toggleId);
          toast(`${comp?.id} ${comp?.name}: ${state.enabled[toggleId] ? "ENABLED" : "BYPASSED"}`);
          return;
        }
        const id = row.dataset.id;
        const targetStage = row.dataset.stage;
        state.focusedCompId = id;
        setStage(targetStage);
        renderComponentSidebar();
      });
    });
  }

  $$("#pillar-tabs .pillar-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.pillarFilter = tab.dataset.pillar;
      $$("#pillar-tabs .pillar-tab").forEach((t) => t.classList.toggle("active", t === tab));
      renderComponentSidebar();
    });
  });

  function renderArchitectureMatrix() {
    const grid = $("#architecture-matrix-grid");
    if (!grid) return;
    grid.innerHTML = state.components
      .map(
        (c) => `
        <div class="matrix-card">
          <div class="matrix-card-top">
            <span class="comp-tag">${c.id} · ${c.category}</span>
            <small class="kicker">Stage: ${c.stage}</small>
          </div>
          <h4>${c.name}</h4>
          <p>${c.desc}</p>
          <a href="${c.repo}" target="_blank" rel="noopener">${c.repo.replace("https://", "")} ↗</a>
        </div>
      `
      )
      .join("");
  }

  // --------------------------------------------------------------------------
  // BRIEF & TIMELINE TRACKS RENDERING
  // --------------------------------------------------------------------------
  function getTotalFrames() {
    const totalSec = state.scenes.reduce((acc, s) => acc + (Number(s.durationSec) || 3), 0);
    state.durationSec = Math.max(4, totalSec);
    return Math.max(60, Math.round(state.durationSec * state.fps));
  }

  function renderScenesEditorAndTimeline() {
    const totalFrames = getTotalFrames();
    const scrubber = $("#master-scrubber");
    if (scrubber) scrubber.max = String(totalFrames);

    // Brief Scenes Editor
    const editor = $("#brief-scenes-list");
    if (editor) {
      editor.innerHTML = state.scenes
        .map(
          (s, i) => `
          <div class="scene-edit-item" data-idx="${i}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="kicker">SCENE 0${i + 1} (${s.durationSec || 3}s · ${s.cameraAngle || "Orbit"})</span>
            </div>
            <input type="text" class="sc-title-in" data-idx="${i}" value="${(s.title || "").replace(/"/g, "&quot;")}" placeholder="Scene Title">
            <input type="text" class="sc-narr-in" data-idx="${i}" value="${(s.narration || "").replace(/"/g, "&quot;")}" placeholder="Voiceover narration">
          </div>
        `
        )
        .join("");

      editor.querySelectorAll(".sc-title-in").forEach((inp) => {
        inp.addEventListener("input", () => {
          const idx = Number(inp.dataset.idx);
          if (state.scenes[idx]) state.scenes[idx].title = inp.value;
        });
      });
      editor.querySelectorAll(".sc-narr-in").forEach((inp) => {
        inp.addEventListener("input", () => {
          const idx = Number(inp.dataset.idx);
          if (state.scenes[idx]) state.scenes[idx].narration = inp.value;
        });
      });
    }

    // Remotion Timeline Track Clips
    const laneRemotion = $("#lane-remotion");
    if (laneRemotion) {
      let accSec = 0;
      laneRemotion.innerHTML = state.scenes
        .map((s, i) => {
          const dur = Number(s.durationSec) || 3;
          const leftPct = (accSec / state.durationSec) * 100;
          const widthPct = (dur / state.durationSec) * 100;
          accSec += dur;
          return `<div class="tl-clip clip-remotion" style="left:${leftPct.toFixed(1)}%;width:${widthPct.toFixed(1)}%">S0${i + 1}: ${s.title}</div>`;
        })
        .join("");
    }

    // Pencil2D 8 Cels Track
    const lanePencil = $("#lane-pencil-cels");
    if (lanePencil) {
      lanePencil.innerHTML = Array.from({ length: 8 }, (_, i) => {
        const w = 100 / 8;
        return `<div class="tl-clip clip-cel" data-cel="${i}" style="left:${(i * w).toFixed(1)}%;width:${w.toFixed(1)}%">Cel ${i + 1}</div>`;
      }).join("");
    }

    // Scene Quick Jump Pills
    const pills = $("#scene-quick-pills");
    if (pills) {
      let accFrames = 0;
      pills.innerHTML = state.scenes
        .map((s, i) => {
          const fStart = accFrames;
          accFrames += Math.round((Number(s.durationSec) || 3) * state.fps);
          return `<button class="scene-jump-btn" data-frame="${fStart}">Scene 0${i + 1}</button>`;
        })
        .join("");
      pills.querySelectorAll(".scene-jump-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.currentFrame = Number(btn.dataset.frame) || 0;
        });
      });
    }
  }

  // --------------------------------------------------------------------------
  // INITIALIZE ALL 20 ENGINES & INTERACTIVE CONTROLS
  // --------------------------------------------------------------------------
  const masterCanvas = $("#master-canvas");
  const mctx = masterCanvas.getContext("2d");
  const shaderCanvas = $("#webgl-shader-canvas");
  const threeCanvas = $("#three-3d-canvas");
  const obsPreviewCanvas = $("#obs-preview-canvas");
  const scopeCanvas = $("#openrv-scope-canvas");
  const audioWaveCanvas = $("#audio-wave-canvas");

  const {
    RemotionEngine,
    ChoreographyEngine,
    ReglNoiseShaderEngine,
    ThreeFilamentEngine,
    OzzAnimationEngine,
    PlanckPhysicsEngine,
    ZdogEngine,
    Pencil2DEngine,
    KonvaLayoutEngine,
    OpenRvEngine,
  } = window.MakeV2Engines;

  ReglNoiseShaderEngine.init(shaderCanvas);
  Pencil2DEngine.initDefaultCels();
  PlanckPhysicsEngine.init();

  // Initialize Three.js when script finishes loading
  window.addEventListener("load", () => {
    ThreeFilamentEngine.init(threeCanvas);
  });

  // Aspect Ratio Switcher
  $("#vp-aspect")?.addEventListener("change", (e) => {
    const val = e.target.value;
    if (val === "9:16") {
      masterCanvas.width = 720;
      masterCanvas.height = 1280;
      masterCanvas.style.aspectRatio = "9 / 16";
      $("#ffmpeg-res").value = "720x1280";
    } else if (val === "1:1") {
      masterCanvas.width = 960;
      masterCanvas.height = 960;
      masterCanvas.style.aspectRatio = "1 / 1";
      $("#ffmpeg-res").value = "960x960";
    } else {
      masterCanvas.width = 1280;
      masterCanvas.height = 720;
      masterCanvas.style.aspectRatio = "16 / 9";
      $("#ffmpeg-res").value = "1280x720";
    }
    toast(`Composition Aspect Ratio: ${val} (${masterCanvas.width}×${masterCanvas.height})`);
  });

  $("#vp-fps")?.addEventListener("change", (e) => {
    state.fps = Number(e.target.value) || 30;
    renderScenesEditorAndTimeline();
    toast(`01 Remotion Master Frame Rate: ${state.fps} FPS`);
  });

  // Live range readout bindings
  const rangeBindings = [
    ["konva-scale", "val-konva-scale", (v) => Number(v).toFixed(2)],
    ["pencil-size", "val-pencil-size", (v) => v],
    ["zdog-speed", "val-zdog-speed", (v) => Number(v).toFixed(1)],
    ["zdog-stroke", "val-zdog-stroke", (v) => v],
    ["three-fov", "val-three-fov", (v) => v],
    ["three-light", "val-three-light", (v) => Number(v).toFixed(1)],
    ["ozz-speed", "val-ozz-speed", (v) => Number(v).toFixed(1)],
    ["planck-gravity", "val-planck-gravity", (v) => Number(v).toFixed(1)],
    ["planck-bounce", "val-planck-bounce", (v) => Number(v).toFixed(2)],
    ["pbr-metallic", "val-pbr-metal", (v) => Number(v).toFixed(2)],
    ["pbr-roughness", "val-pbr-rough", (v) => Number(v).toFixed(2)],
    ["pbr-clearcoat", "val-pbr-clear", (v) => Number(v).toFixed(2)],
    ["noise-scale", "val-noise-scale", (v) => Number(v).toFixed(1)],
    ["noise-octaves", "val-noise-octaves", (v) => v],
    ["noise-speed", "val-noise-speed", (v) => Number(v).toFixed(1)],
    ["mesh-ratio", "val-mesh-ratio", (v) => v],
    ["rnnoise-db", "val-rnnoise-db", (v) => v],
    ["rb-tempo", "val-rb-tempo", (v) => Number(v).toFixed(2)],
    ["rb-pitch", "val-rb-pitch", (v) => (Number(v) > 0 ? `+${v}` : v)],
    ["rv-exposure", "val-rv-exposure", (v) => (Number(v) >= 0 ? `+${Number(v).toFixed(1)}` : Number(v).toFixed(1))],
    ["rv-gamma", "val-rv-gamma", (v) => Number(v).toFixed(2)],
    ["rv-wipe-pos", "val-rv-wipe", (v) => v],
    ["ffmpeg-crf", "val-ffmpeg-crf", (v) => v],
  ];

  rangeBindings.forEach(([inputId, labelId, fmt]) => {
    const el = $(`#${inputId}`);
    const lbl = $(`#${labelId}`);
    if (el && lbl) {
      el.addEventListener("input", () => {
        lbl.textContent = fmt(el.value);
      });
    }
  });

  // --------------------------------------------------------------------------
  // 05 PENCIL2D VIEWPORT DRAWING INTERACTION
  // --------------------------------------------------------------------------
  function togglePencilDrawMode(force) {
    state.pencilDrawMode = typeof force === "boolean" ? force : !state.pencilDrawMode;
    const pill = $("#toggle-pencil-draw");
    if (pill) {
      pill.classList.toggle("active", state.pencilDrawMode);
      pill.innerHTML = `✏ Pencil2D Draw: <b>${state.pencilDrawMode ? "ON" : "OFF"}</b>`;
    }
    masterCanvas.style.cursor = state.pencilDrawMode ? "crosshair" : "default";
    if (state.pencilDrawMode) {
      toast("05 Pencil2D Draw Mode ON — Draw directly on the viewport!");
    }
  }

  $("#toggle-pencil-draw")?.addEventListener("click", () => togglePencilDrawMode());
  $("#btn-pencil-toggle-panel")?.addEventListener("click", () => togglePencilDrawMode(true));
  $("#btn-pencil-clear-cel")?.addEventListener("click", () => {
    const celIdx = Pencil2DEngine.getCelIndex(Math.floor(state.currentFrame), state.fps);
    Pencil2DEngine.clearCel(celIdx);
    toast(`Cleared Pencil2D Cel #${celIdx + 1}`);
  });
  $("#btn-pencil-preset")?.addEventListener("click", () => {
    Pencil2DEngine.initDefaultCels();
    toast("Added Hand-Drawn Energy FX Cels (1–8)");
  });

  function canvasCoordsFromEvent(e) {
    const rect = masterCanvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * masterCanvas.width,
      y: ((e.clientY - rect.top) / rect.height) * masterCanvas.height,
    };
  }

  masterCanvas.addEventListener("pointerdown", (e) => {
    if (!state.pencilDrawMode) return;
    state.isDrawing = true;
    const pt = canvasCoordsFromEvent(e);
    const celIdx = Pencil2DEngine.getCelIndex(Math.floor(state.currentFrame), state.fps);
    Pencil2DEngine.addStrokePoint(
      celIdx,
      pt.x,
      pt.y,
      $("#pencil-color")?.value || "#38bdf8",
      Number($("#pencil-size")?.value) || 5,
      true
    );
  });

  window.addEventListener("pointermove", (e) => {
    if (!state.pencilDrawMode || !state.isDrawing) return;
    const pt = canvasCoordsFromEvent(e);
    const celIdx = Pencil2DEngine.getCelIndex(Math.floor(state.currentFrame), state.fps);
    Pencil2DEngine.addStrokePoint(
      celIdx,
      pt.x,
      pt.y,
      $("#pencil-color")?.value || "#38bdf8",
      Number($("#pencil-size")?.value) || 5,
      false
    );
  });

  window.addEventListener("pointerup", () => {
    state.isDrawing = false;
  });

  // --------------------------------------------------------------------------
  // 10 PLANCK.JS PHYSICS BURST
  // --------------------------------------------------------------------------
  $("#btn-physics-burst")?.addEventListener("click", () => {
    PlanckPhysicsEngine.spawnBurst();
    toast("10 Planck.js: Spawned 2D Rigid-Body Colliders!");
  });
  $("#btn-planck-spawn")?.addEventListener("click", () => {
    PlanckPhysicsEngine.spawnBurst();
    toast("10 Planck.js: Spawned 2D Rigid-Body Colliders!");
  });

  // --------------------------------------------------------------------------
  // 13 MESHOPTIMIZER TELEMETRY CALL
  // --------------------------------------------------------------------------
  $("#mesh-ratio")?.addEventListener("change", async () => {
    const ratio = (Number($("#mesh-ratio")?.value) || 65) / 100;
    const quantizeBits = Number($("#mesh-quantize")?.value) || 12;
    try {
      const res = await apiPost("/api/mesh/optimize", {
        triangles: 18432,
        vertices: 9640,
        ratio,
        quantizeBits,
      });
      $("#meshopt-stats").innerHTML = `ACMR: <b>${res.acmrAfter}</b> · Tris: <b>${res.optimizedTriangles.toLocaleString()}</b> · VRAM Saved: <b>${res.savingsPercent}%</b>`;
      $("#hud-mesh-tris").textContent = `${(res.optimizedTriangles / 1000).toFixed(1)}k tris`;
    } catch (_) {}
  });

  // --------------------------------------------------------------------------
  // 01 BRIEF GENERATOR (AI / Procedural)
  // --------------------------------------------------------------------------
  $("#btn-generate-brief")?.addEventListener("click", async () => {
    const btn = $("#btn-generate-brief");
    btn.disabled = true;
    btn.textContent = "Generating 4-Scene Production Brief...";
    try {
      const res = await apiPost("/api/brief/generate", {
        topic: $("#brief-topic")?.value,
        style: $("#brief-style")?.value,
        lang: $("#brief-lang")?.value,
        duration: Number($("#brief-duration")?.value) || 12,
        fps: state.fps,
      });
      if (Array.isArray(res.scenes) && res.scenes.length) {
        state.scenes = res.scenes;
      }
      if (res.title) $("#konva-headline").value = res.title;
      if (res.tagline) $("#konva-subtext").value = res.tagline;
      if (res.voiceoverScript) $("#tts-text").value = res.voiceoverScript;
      if (res.characterClip && $("#ozz-clip")) $("#ozz-clip").value = res.characterClip;
      renderScenesEditorAndTimeline();
      toast(`Generated Brief via ${res.source || "MAKE V2 Director"}`);
    } catch (err) {
      toast(err.message);
    } finally {
      btn.disabled = false;
      btn.innerHTML = "<span>✦</span> Generate 4-Scene Production Brief &amp; Cues";
    }
  });

  // --------------------------------------------------------------------------
  // 14 MELOTTS + 15 RNNOISE + 16 RUBBER BAND AUDIO PIPELINE
  // --------------------------------------------------------------------------
  $("#btn-synthesize-tts")?.addEventListener("click", async () => {
    const btn = $("#btn-synthesize-tts");
    btn.disabled = true;
    btn.textContent = "Synthesizing Voiceover...";
    try {
      const text = $("#tts-text")?.value || "MAKE V2 Studio";
      const lang = $("#tts-lang")?.value || "TH";
      const speed = Number($("#rb-tempo")?.value) || 1.0;
      const pitch = Number($("#rb-pitch")?.value) || 0;
      const res = await apiPost("/api/tts", { text, lang, speed, pitch });
      state.lastAudioFilename = res.filename;
      const player = $("#studio-audio-player");
      if (player) {
        player.src = `${res.url}?t=${Date.now()}`;
        player.play().catch(() => {});
      }
      $("#audio-dsp-status").innerHTML = `<b>${res.engine}</b> · Saved <code>${res.filename}</code> (${(res.bytes / 1024).toFixed(1)} KB)`;
      $("#tl-audio-label").textContent = `14 MeloTTS (${lang}): "${text.slice(0, 42)}..."`;
      toast(`14 MeloTTS: Voiceover ready (${res.engine})`);
    } catch (err) {
      toast(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "🎙 14 Synthesize Voiceover";
    }
  });

  $("#btn-process-audio")?.addEventListener("click", async () => {
    const btn = $("#btn-process-audio");
    btn.disabled = true;
    btn.textContent = "Running RNNoise + Rubber Band...";
    try {
      const res = await apiPost("/api/audio/process", {
        filename: state.lastAudioFilename,
        rnnoise: true,
        noiseReductionDb: Number($("#rnnoise-db")?.value) || 20,
        vadThreshold: 0.72,
        tempo: Number($("#rb-tempo")?.value) || 1.0,
        pitchSemitones: Number($("#rb-pitch")?.value) || 0,
        preserveFormants: Boolean($("#rb-formant")?.checked),
      });
      state.lastAudioFilename = res.filename;
      const player = $("#studio-audio-player");
      if (player) {
        player.src = `${res.url}?t=${Date.now()}`;
        player.play().catch(() => {});
      }
      $("#audio-vad-readout").textContent = `VAD ${Math.round(res.vadProbability * 100)}% · SNR +${res.snrAfterDb}dB`;
      $("#audio-dsp-status").innerHTML = `Filter: <code>${res.filterChain}</code> · SNR: <b>${res.snrBeforeDb}dB → ${res.snrAfterDb}dB</b>`;
      $("#tl-audio-label").textContent = `15 RNNoise + 16 Rubber Band Master (${res.filename})`;
      toast("15 RNNoise + 16 Rubber Band DSP Applied!");
    } catch (err) {
      toast(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "✨ 15+16 Run RNNoise & Rubber Band";
    }
  });

  // --------------------------------------------------------------------------
  // 17 OBS STUDIO & 18 OPENRV CONTROLS
  // --------------------------------------------------------------------------
  $("#toggle-openrv-wipe")?.addEventListener("click", () => {
    state.openRvWipe = !state.openRvWipe;
    $("#toggle-openrv-wipe").classList.toggle("active", state.openRvWipe);
    $("#toggle-openrv-wipe").innerHTML = `◧ OpenRV Wipe: <b>${state.openRvWipe ? "ON" : "OFF"}</b>`;
    $("#openrv-wipe-line")?.classList.toggle("hidden", !state.openRvWipe);
  });

  $("#rv-wipe-pos")?.addEventListener("input", (e) => {
    if (!state.openRvWipe) {
      state.openRvWipe = true;
      $("#toggle-openrv-wipe").classList.add("active");
      $("#toggle-openrv-wipe").innerHTML = `◧ OpenRV Wipe: <b>ON</b>`;
      $("#openrv-wipe-line")?.classList.remove("hidden");
    }
    const line = $("#openrv-wipe-line");
    if (line) line.style.left = `${e.target.value}%`;
  });

  $("#toggle-obs-dual")?.addEventListener("click", () => {
    state.obsDualMode = !state.obsDualMode;
    $("#toggle-obs-dual").classList.toggle("active", state.obsDualMode);
    $("#toggle-obs-dual").innerHTML = `⊞ OBS Studio Mode: <b>${state.obsDualMode ? "ON" : "OFF"}</b>`;
    $("#obs-preview-pane")?.classList.toggle("hidden", !state.obsDualMode);
    $("#obs-program-label")?.classList.toggle("hidden", !state.obsDualMode);
  });

  $("#obs-cut-btn")?.addEventListener("click", () => {
    state.currentFrame = (state.currentFrame + state.fps * 3) % getTotalFrames();
    toast("17 OBS Studio: CUT Transition Executed");
  });

  $("#obs-auto-btn")?.addEventListener("click", () => {
    let p = 0;
    const iv = setInterval(() => {
      p += 10;
      if ($("#obs-tbar")) $("#obs-tbar").value = String(p);
      if (p >= 100) {
        clearInterval(iv);
        if ($("#obs-tbar")) $("#obs-tbar").value = "0";
        state.currentFrame = (state.currentFrame + state.fps * 3) % getTotalFrames();
        toast("17 OBS Studio: AUTO FADE Transition Complete");
      }
    }, 35);
  });

  $("#btn-obs-screen-capture")?.addEventListener("click", async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      const vid = $("#obs-capture-video");
      vid.srcObject = stream;
      state.obsCaptureActive = true;
      stream.getVideoTracks()[0].addEventListener("ended", () => {
        state.obsCaptureActive = false;
      });
      $("#obs-status-box").innerHTML = `<b>LIVE Screen Capture Active</b> · Composited into Stage Viewport`;
      toast("17 OBS Studio: Live Screen Capture Connected!");
    } catch (err) {
      toast("Screen capture cancelled or unavailable in this browser window.");
    }
  });

  $("#btn-obs-webcam")?.addEventListener("click", async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      const vid = $("#obs-capture-video");
      vid.srcObject = stream;
      state.obsCaptureActive = true;
      $("#obs-status-box").innerHTML = `<b>LIVE Camera Feed Active</b> · Composited into Stage Viewport`;
      toast("17 OBS Studio: Webcam Layer Active!");
    } catch (_) {
      toast("Webcam permission denied or no camera detected.");
    }
  });

  $("#btn-obs-ws-connect")?.addEventListener("click", () => {
    const url = $("#obs-ws-url")?.value || "ws://127.0.0.1:4455";
    $("#obs-status-box").innerHTML = `Connecting to OBS WebSocket v5 at <code>${url}</code>...`;
    try {
      const ws = new WebSocket(url);
      ws.onopen = () => {
        $("#obs-status-box").innerHTML = `<b>Connected to OBS WebSocket (${url})</b>`;
        toast("17 OBS Studio WebSocket Connected!");
      };
      ws.onerror = () => {
        $("#obs-status-box").innerHTML = `Built-in OBS Studio Mode Active (Local OBS app not detected on ${url})`;
        toast("Using Built-in OBS Studio Mode (Toggle '⊞ OBS Studio Mode' in toolbar)");
      };
    } catch (_) {
      $("#obs-status-box").innerHTML = `Built-in OBS Studio Mode Active`;
    }
  });

  function renderRvNotes() {
    const list = $("#rv-notes-list");
    if (!list) return;
    list.innerHTML = state.rvNotes
      .map(
        (n, i) => `
        <div class="note-chip">
          <span><b style="color:#38bdf8">F:${n.frame}</b> · ${n.text}</span>
          <button class="mini-btn" data-jump="${n.frame}">Jump</button>
        </div>
      `
      )
      .join("");
    list.querySelectorAll("[data-jump]").forEach((b) => {
      b.addEventListener("click", () => {
        state.currentFrame = Number(b.dataset.jump) || 0;
        state.playing = false;
        updatePlayButton();
      });
    });
  }
  renderRvNotes();

  $("#btn-rv-add-note")?.addEventListener("click", () => {
    const inp = $("#rv-note-input");
    const txt = inp?.value.trim();
    if (!txt) return;
    state.rvNotes.unshift({ frame: Math.floor(state.currentFrame), text: txt });
    inp.value = "";
    renderRvNotes();
    toast(`18 OpenRV: Pinned review note at Frame ${Math.floor(state.currentFrame)}`);
  });

  // --------------------------------------------------------------------------
  // 19 MEDIABUNNY (BROWSER VIDEO PROCESSOR) & 20 FFMPEG (SERVER ENCODING)
  // --------------------------------------------------------------------------
  async function captureMediabunnyStream(durationSec = 4) {
    const fps = state.fps || 30;
    const bitrate = Number($("#mb-bitrate")?.value) || 8000000;
    const stream = masterCanvas.captureStream(fps);

    let mimeType = "video/webm;codecs=vp9";
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = "video/webm;codecs=vp8";
    }
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = "video/webm";
    }

    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: bitrate });
    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const pWrap = $("#mb-progress-wrap");
    const pBar = $("#mb-progress-bar");
    pWrap?.classList.remove("hidden");
    if (pBar) pBar.style.width = "0%";

    state.currentFrame = 0;
    state.playing = true;
    updatePlayButton();

    return new Promise((resolve, reject) => {
      recorder.onerror = (err) => reject(err);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve({ blob, base64: reader.result });
        };
        reader.readAsDataURL(blob);
      };

      recorder.start(100);
      const startMs = performance.now();
      const totalMs = durationSec * 1000;

      const timer = setInterval(() => {
        const elapsed = performance.now() - startMs;
        const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
        if (pBar) pBar.style.width = `${pct}%`;
        $("#mb-status-box").innerHTML = `19 Mediabunny Recording Composite Stream... <b>${pct}%</b>`;
        if (elapsed >= totalMs) {
          clearInterval(timer);
          recorder.stop();
        }
      }, 90);
    });
  }

  $("#btn-mediabunny-render")?.addEventListener("click", async () => {
    const btn = $("#btn-mediabunny-render");
    btn.disabled = true;
    try {
      const dur = Math.max(2, Math.min(20, Number($("#mb-duration")?.value) || 4));
      const { blob, base64 } = await captureMediabunnyStream(dur);
      state.lastMediabunnyBase64 = base64;
      const url = URL.createObjectURL(blob);
      const sizeKb = (blob.size / 1024).toFixed(1);
      $("#mb-status-box").innerHTML = `<b>19 Mediabunny Complete (${sizeKb} KB)</b> · <a href="${url}" download="mediabunny-browser-render.webm" style="color:#38bdf8">Download Browser WebM ↓</a>`;
      toast(`19 Mediabunny Browser Render Complete (${sizeKb} KB)!`);
    } catch (err) {
      toast(err.message || "Mediabunny capture failed");
    } finally {
      btn.disabled = false;
    }
  });

  $("#btn-ffmpeg-encode")?.addEventListener("click", async () => {
    const btn = $("#btn-ffmpeg-encode");
    btn.disabled = true;
    btn.textContent = "Rendering & Encoding with 20 FFmpeg...";
    try {
      const dur = Math.max(2, Math.min(15, Number($("#mb-duration")?.value) || 4));
      if (!state.lastMediabunnyBase64) {
        $("#ffmpeg-log-box").textContent = "[19 Mediabunny] Capturing deterministic composite frames in browser...";
        const captured = await captureMediabunnyStream(dur);
        state.lastMediabunnyBase64 = captured.base64;
      }

      $("#ffmpeg-log-box").textContent = "[20 FFmpeg] Sending video buffer + audio master to local ffmpeg.exe...";
      const res = await apiPost("/api/ffmpeg/encode", {
        videoBase64: state.lastMediabunnyBase64,
        audioFilename: state.lastAudioFilename,
        format: $("#ffmpeg-format")?.value || "mp4",
        resolution: $("#ffmpeg-res")?.value || "1280x720",
        crf: Number($("#ffmpeg-crf")?.value) || 21,
        preset: $("#ffmpeg-preset")?.value || "fast",
        fps: state.fps,
      });

      $("#ffmpeg-log-box").textContent = `$ ${res.command}\n\nEncoded ${res.filename} (${(res.outputBytes / 1024).toFixed(1)} KB) in ${res.elapsedSec}s`;
      const list = $("#export-downloads-list");
      if (list) {
        const row = document.createElement("div");
        row.className = "export-row";
        row.innerHTML = `
          <span><b>${res.format}</b> · ${res.filename} (${(res.outputBytes / 1024).toFixed(1)} KB)</span>
          <a href="${res.url}" download="${res.filename}">Download Master ↓</a>
        `;
        list.prepend(row);
      }
      toast(`20 FFmpeg Master Encoded: ${res.filename}!`);
    } catch (err) {
      $("#ffmpeg-log-box").textContent = `Error: ${err.message}`;
      toast(err.message);
    } finally {
      btn.disabled = false;
      btn.innerHTML = "<span>🎬</span> 19+20 Full Pipeline Render &amp; FFmpeg Master Export";
    }
  });

  // --------------------------------------------------------------------------
  // TRANSPORT CONTROLS & KEYBOARD SHORTCUTS (Space, J, K, L, `,`, `.`)
  // --------------------------------------------------------------------------
  function updatePlayButton() {
    const btn = $("#btn-play-pause");
    if (btn) btn.textContent = state.playing ? "⏸" : "▶";
    $("#shuttle-status").textContent = state.playing ? `J/K/L · ${state.shuttleSpeed.toFixed(1)}x` : "J/K/L · PAUSED";
  }

  $("#btn-play-pause")?.addEventListener("click", () => {
    state.playing = !state.playing;
    if (state.playing && state.shuttleSpeed === 0) state.shuttleSpeed = 1.0;
    updatePlayButton();
  });

  $("#btn-frame-start")?.addEventListener("click", () => {
    state.currentFrame = 0;
  });
  $("#btn-frame-end")?.addEventListener("click", () => {
    state.currentFrame = getTotalFrames() - 1;
  });
  $("#btn-frame-prev")?.addEventListener("click", () => {
    state.playing = false;
    state.currentFrame = Math.max(0, Math.floor(state.currentFrame) - 1);
    updatePlayButton();
  });
  $("#btn-frame-next")?.addEventListener("click", () => {
    state.playing = false;
    state.currentFrame = (Math.floor(state.currentFrame) + 1) % getTotalFrames();
    updatePlayButton();
  });

  $("#master-scrubber")?.addEventListener("input", (e) => {
    state.currentFrame = Number(e.target.value) || 0;
  });

  window.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target?.tagName)) return;
    if (e.code === "Space") {
      e.preventDefault();
      state.playing = !state.playing;
      updatePlayButton();
    } else if (e.key === "j" || e.key === "J") {
      state.playing = true;
      state.shuttleSpeed = -1.0;
      updatePlayButton();
    } else if (e.key === "k" || e.key === "K") {
      state.playing = false;
      updatePlayButton();
    } else if (e.key === "l" || e.key === "L") {
      state.playing = true;
      state.shuttleSpeed = state.shuttleSpeed >= 1.0 ? Math.min(4.0, state.shuttleSpeed + 0.5) : 1.0;
      updatePlayButton();
    } else if (e.key === ",") {
      state.playing = false;
      state.currentFrame = Math.max(0, Math.floor(state.currentFrame) - 1);
      updatePlayButton();
    } else if (e.key === ".") {
      state.playing = false;
      state.currentFrame = (Math.floor(state.currentFrame) + 1) % getTotalFrames();
      updatePlayButton();
    }
  });

  // --------------------------------------------------------------------------
  // MODALS & SETTINGS
  // --------------------------------------------------------------------------
  $("#btn-architecture-modal")?.addEventListener("click", () => {
    renderArchitectureMatrix();
    $("#modal-architecture")?.classList.remove("hidden");
  });

  $("#btn-settings-modal")?.addEventListener("click", () => {
    $("#modal-settings")?.classList.remove("hidden");
  });

  $$("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $(`#${btn.dataset.close}`)?.classList.add("hidden");
    });
  });

  $("#btn-save-settings")?.addEventListener("click", async () => {
    try {
      await apiPost("/api/settings", {
        GEMINI_API_KEY: $("#set-gemini-key")?.value.trim(),
        PIXABAY_API_KEY: $("#set-pixabay-key")?.value.trim(),
        OBS_WS_URL: $("#set-obs-url")?.value.trim(),
      });
      $("#settings-save-status").textContent = "Saved to local .env!";
      toast("Studio Settings Saved!");
      setTimeout(() => $("#modal-settings")?.classList.add("hidden"), 600);
    } catch (err) {
      toast(err.message);
    }
  });

  // --------------------------------------------------------------------------
  // AUDIO WAVEFORM SCOPE RENDERER (14 MeloTTS + 15 RNNoise + 16 Rubber Band)
  // --------------------------------------------------------------------------
  function drawAudioScope(timeSec) {
    if (!audioWaveCanvas) return;
    const ctx = audioWaveCanvas.getContext("2d");
    const w = audioWaveCanvas.width;
    const h = audioWaveCanvas.height;
    ctx.fillStyle = "#06080d";
    ctx.fillRect(0, 0, w, h);

    const tempo = Number($("#rb-tempo")?.value) || 1.0;
    const nr = Number($("#rnnoise-db")?.value) || 20;

    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const t = (x / w) * 8 * tempo + timeSec * 4;
      const env = 0.55 + 0.4 * Math.sin(x * 0.06 + timeSec * 2);
      const cleanWave = Math.sin(t * 3) * 0.6 + Math.cos(t * 7) * 0.3;
      const noiseFloor = (1 - nr / 42) * (Math.sin(x * 37 + timeSec * 30) * 0.18);
      const y = h * 0.5 + (cleanWave * env + noiseFloor) * (h * 0.36);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // --------------------------------------------------------------------------
  // MASTER COMPOSITE RENDER LOOP (ALL 20 ENGINES WORKING IN HARMONY)
  // --------------------------------------------------------------------------
  let lastTs = performance.now();
  let fpsSmooth = 60;

  function formatTimecode(frame, fps) {
    const totalSec = Math.floor(frame / fps);
    const ff = Math.floor(frame % fps);
    const ss = totalSec % 60;
    const mm = Math.floor(totalSec / 60) % 60;
    const hh = Math.floor(totalSec / 3600);
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(hh)}:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
  }

  function masterTick(now) {
    const dt = Math.min(0.1, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    fpsSmooth = fpsSmooth * 0.9 + (1 / dt) * 0.1;

    const totalFrames = getTotalFrames();
    if (state.playing) {
      state.currentFrame = (state.currentFrame + dt * state.fps * state.shuttleSpeed + totalFrames) % totalFrames;
    }

    const frameInt = Math.floor(state.currentFrame);
    const timeSec = state.currentFrame / state.fps;
    const accentHex = $("#brief-accent-color")?.value || "#6366f1";
    const accentRgb = hexToRgbNorm(accentHex);

    // Update UI Readouts
    $("#hud-frame").textContent = `F:${String(frameInt).padStart(3, "0")}`;
    $("#tc-display").textContent = formatTimecode(frameInt, state.fps);
    $("#frame-display").textContent = `Frame ${frameInt} / ${totalFrames}`;
    $("#fps-meter").textContent = `${Math.min(60, fpsSmooth).toFixed(1)} FPS`;
    const scrubber = $("#master-scrubber");
    if (scrubber && document.activeElement !== scrubber) {
      scrubber.value = String(frameInt);
    }

    // Highlight active Pencil2D cel in timeline
    const activeCel = Pencil2DEngine.getCelIndex(frameInt, state.fps);
    $$("#lane-pencil-cels .clip-cel").forEach((el) => {
      el.classList.toggle("active-cel", Number(el.dataset.cel) === activeCel);
    });

    const W = masterCanvas.width;
    const H = masterCanvas.height;

    // 18 OpenRV Exposure & Gamma Filter
    const exposureEv = Number($("#rv-exposure")?.value) || 0;
    const gammaVal = Number($("#rv-gamma")?.value) || 1.0;
    const lut = $("#rv-lut")?.value || "rec709";
    $("#scope-ev-readout").textContent = `EV ${exposureEv >= 0 ? "+" : ""}${exposureEv.toFixed(1)} · γ ${gammaVal.toFixed(2)}`;

    const brightnessPct = Math.round(Math.pow(2, exposureEv * 0.5) * 100);
    const contrastPct = Math.round((1 / Math.max(0.5, gammaVal)) * 100);
    let filterStr = `brightness(${brightnessPct}%) contrast(${contrastPct}%)`;
    if (lut === "mono") filterStr += " grayscale(100%) contrast(115%)";
    else if (lut === "cyber") filterStr += " saturate(145%) hue-rotate(-12deg)";
    else if (lut === "aces") filterStr += " contrast(112%) saturate(115%)";

    mctx.save();
    mctx.filter = state.enabled["18"] !== false ? filterStr : "none";

    // LAYER 1: 11 regl + 12 WebGL Noise Fragment Shader Background
    if (state.enabled["11"] !== false || state.enabled["12"] !== false) {
      ReglNoiseShaderEngine.render(timeSec, {
        preset: Number($("#regl-preset")?.value) || 0,
        scale: Number($("#noise-scale")?.value) || 2.8,
        octaves: Number($("#noise-octaves")?.value) || 4,
        speed: Number($("#noise-speed")?.value) || 1.0,
        accentRgb,
      });
      mctx.drawImage(shaderCanvas, 0, 0, W, H);
    } else {
      mctx.fillStyle = "#080b12";
      mctx.fillRect(0, 0, W, H);
    }

    // Optional Layer: 17 OBS Studio Live Screen/Webcam Capture
    if (state.obsCaptureActive && state.enabled["17"] !== false) {
      const vid = $("#obs-capture-video");
      if (vid && vid.readyState >= 2) {
        mctx.save();
        mctx.globalAlpha = 0.85;
        mctx.drawImage(vid, 0, 0, W, H);
        mctx.restore();
      }
    }

    // LAYER 2: 07 Three.js + 08 Filament PBR + 13 meshoptimizer 3D Scene
    if (state.enabled["07"] !== false) {
      ThreeFilamentEngine.render(timeSec, {
        geometry: $("#three-geometry")?.value || "torusKnot",
        camMode: $("#three-cam-mode")?.value || "orbit",
        fov: Number($("#three-fov")?.value) || 45,
        lightIntensity: Number($("#three-light")?.value) || 2.2,
        metallic: state.enabled["08"] !== false ? Number($("#pbr-metallic")?.value ?? 0.82) : 0.2,
        roughness: state.enabled["08"] !== false ? Number($("#pbr-roughness")?.value ?? 0.18) : 0.6,
        clearcoat: state.enabled["08"] !== false ? Number($("#pbr-clearcoat")?.value ?? 0.9) : 0.0,
        pbrColor: $("#pbr-color")?.value || "#818cf8",
        meshRatio: state.enabled["13"] !== false ? (Number($("#mesh-ratio")?.value) || 65) / 100 : 1.0,
        wireframe: Boolean($("#mesh-wireframe")?.checked),
      });
      mctx.drawImage(threeCanvas, 0, 0, W, H);
    }

    // LAYER 3: 10 Planck.js 2D Physics & Collisions
    if (state.enabled["10"] !== false) {
      PlanckPhysicsEngine.stepAndDraw(mctx, dt, W, H, {
        gravity: Number($("#planck-gravity")?.value ?? 9.8),
        restitution: Number($("#planck-bounce")?.value ?? 0.78),
      });
    }

    // LAYER 4: 09 ozz-animation Skeletal Character Rig
    if (state.enabled["09"] !== false) {
      const clip = $("#ozz-clip")?.value || "dance";
      $("#hud-ozz-clip").textContent = clip.toUpperCase();
      OzzAnimationEngine.draw(mctx, timeSec, {
        clip,
        speed: Number($("#ozz-speed")?.value) || 1.0,
        showBones: Boolean($("#ozz-show-bones")?.checked),
        x: W * 0.23,
        y: H * 0.74,
        scale: Math.min(W, H) / 680,
      });
    }

    // LAYER 5: 06 Zdog Playful Pseudo-3D Illustration
    if (state.enabled["06"] !== false) {
      ZdogEngine.draw(mctx, timeSec, {
        x: W * 0.83,
        y: H * 0.27,
        model: $("#zdog-model")?.value || "mascot",
        speed: Number($("#zdog-speed")?.value ?? 1.2),
        stroke: Number($("#zdog-stroke")?.value ?? 14),
      });
    }

    // LAYER 6: 05 Pencil2D Hand-Drawn Cel Animation & Onion Skinning
    if (state.enabled["05"] !== false) {
      Pencil2DEngine.draw(mctx, frameInt, state.fps, Boolean($("#pencil-onion-skin")?.checked));
    }

    // LAYER 7: 01 Remotion + 02 Anime.js + 03 Scene.js + 04 Konva Layered 2D Graphics
    const sceneInfo = RemotionEngine.getActiveScene(frameInt, state.fps, state.scenes);
    const springVal = state.enabled["01"] !== false
      ? RemotionEngine.spring(sceneInfo.localFrame, state.fps, {
          stiffness: Number($("#remotion-stiffness")?.value) || 110,
          damping: Number($("#remotion-damping")?.value) || 14,
        })
      : 1.0;

    const keyframeFx = state.enabled["03"] !== false
      ? ChoreographyEngine.evaluateSceneJsKeyframes(
          sceneInfo.localFrame / Math.max(1, sceneInfo.durationInFrames),
          $("#scenejs-preset")?.value || "kinetic"
        )
      : { offsetX: 0, offsetY: 0, scale: 1 };

    if (state.enabled["04"] !== false) {
      KonvaLayoutEngine.draw(mctx, W, H, {
        headline: $("#konva-headline")?.value || "MAKE V2 · UNIFIED PIPELINE",
        subtext: $("#konva-subtext")?.value || "Brief → Layout → Animate → Polish → Render → Publish",
        theme: $("#konva-theme")?.value || "glass",
        scale: Number($("#konva-scale")?.value) || 1.0,
        springVal,
        sceneInfo,
        keyframeFx,
        accentColor: accentHex,
      });
    }

    // LAYER 8: 18 OpenRV A/B Wipe Comparison & Frame Notes Overlay
    if (state.openRvWipe && state.enabled["18"] !== false) {
      const wipePct = (Number($("#rv-wipe-pos")?.value) || 50) / 100;
      const splitX = W * wipePct;
      mctx.save();
      mctx.beginPath();
      mctx.rect(0, 0, splitX, H);
      mctx.clip();
      // Draw diagnostic wireframe pass on the left side of the OpenRV wipe
      mctx.strokeStyle = "rgba(245, 158, 11, 0.28)";
      for (let gx = 0; gx < splitX; gx += 48) {
        mctx.beginPath();
        mctx.moveTo(gx, 0);
        mctx.lineTo(gx, H);
        mctx.stroke();
      }
      mctx.restore();
    }

    // Render pinned OpenRV Note if near current frame
    const activeNote = state.rvNotes.find((n) => Math.abs(n.frame - frameInt) <= 15);
    if (activeNote && state.enabled["18"] !== false) {
      mctx.save();
      mctx.fillStyle = "rgba(245, 158, 11, 0.92)";
      mctx.beginPath();
      mctx.roundRect(W - 380, 56, 332, 34, 8);
      mctx.fill();
      mctx.fillStyle = "#000";
      mctx.font = "700 12px 'JetBrains Mono', monospace";
      mctx.fillText(`📌 OpenRV Note [F:${activeNote.frame}]: ${activeNote.text.slice(0, 28)}`, W - 368, 78);
      mctx.restore();
    }

    mctx.restore();

    // Update 17 OBS Studio Preview Monitor if Dual Mode is active
    if (state.obsDualMode && obsPreviewCanvas) {
      const pctx = obsPreviewCanvas.getContext("2d");
      pctx.drawImage(masterCanvas, 0, 0, obsPreviewCanvas.width, obsPreviewCanvas.height);
    }

    // Update 18 OpenRV Scopes & Audio Waveform every 3 frames
    if (frameInt % 3 === 0) {
      OpenRvEngine.updateScopes(masterCanvas, scopeCanvas);
      drawAudioScope(timeSec);
    }

    requestAnimationFrame(masterTick);
  }

  // --------------------------------------------------------------------------
  // BOOTSTRAP STUDIO
  // --------------------------------------------------------------------------
  async function initStudio() {
    renderComponentSidebar();
    renderScenesEditorAndTimeline();
    setStage("brief");

    try {
      const status = await fetch("/api/status").then((r) => r.json());
      if (status.ffmpeg?.available) {
        $("#sys-ffmpeg-badge").textContent = "6.1.1 + rubberband";
      }
      if (Array.isArray(status.exports) && status.exports.length) {
        const list = $("#export-downloads-list");
        if (list) {
          list.innerHTML = status.exports
            .slice(0, 4)
            .map(
              (ex) => `
              <div class="export-row">
                <span>${ex.name} (${(ex.size / 1024).toFixed(1)} KB)</span>
                <a href="${ex.url}" download="${ex.name}">Download ↓</a>
              </div>
            `
            )
            .join("");
        }
      }
    } catch (_) {}

    requestAnimationFrame(masterTick);
  }

  initStudio();
})();
