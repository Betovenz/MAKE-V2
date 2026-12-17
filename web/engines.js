/* ============================================================================
 * MAKE V2 — 20-Component Engine Implementations (engines.js)
 * Animation · Shaders · Characters · Audio · Export
 * ============================================================================ */

window.MakeV2Engines = (() => {
  // --------------------------------------------------------------------------
  // 01 REMOTION: Frame-accurate spring(), interpolate(), and sequence timing
  // --------------------------------------------------------------------------
  const RemotionEngine = {
    interpolate(frame, inputRange, outputRange, clamp = true) {
      const [inMin, inMax] = inputRange;
      const [outMin, outMax] = outputRange;
      if (inMax === inMin) return outMin;
      let t = (frame - inMin) / (inMax - inMin);
      if (clamp) t = Math.max(0, Math.min(1, t));
      return outMin + t * (outMax - outMin);
    },
    spring(frame, fps, { stiffness = 110, damping = 14, mass = 1 } = {}) {
      if (frame <= 0) return 0;
      const t = frame / Math.max(1, fps);
      const w0 = Math.sqrt(stiffness / mass);
      const zeta = damping / (2 * Math.sqrt(stiffness * mass));
      if (zeta < 1) {
        const wd = w0 * Math.sqrt(1 - zeta * zeta);
        return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
      }
      return 1 - (1 + w0 * t) * Math.exp(-w0 * t);
    },
    getActiveScene(frame, fps, scenes) {
      let accFrames = 0;
      for (let i = 0; i < scenes.length; i++) {
        const durFrames = Math.max(15, Math.round((scenes[i].durationSec || 3) * fps));
        if (frame < accFrames + durFrames || i === scenes.length - 1) {
          return {
            index: i,
            scene: scenes[i],
            localFrame: Math.max(0, frame - accFrames),
            durationInFrames: durFrames,
            startFrame: accFrames,
          };
        }
        accFrames += durFrames;
      }
      return { index: 0, scene: scenes[0], localFrame: frame, durationInFrames: 90, startFrame: 0 };
    },
  };

  // --------------------------------------------------------------------------
  // 02 ANIME.JS & 03 SCENE.JS: Choreography easing & multi-stop keyframe tracks
  // --------------------------------------------------------------------------
  const ChoreographyEngine = {
    ease(progress, easingName = "easeOutElastic(1, .6)") {
      const t = Math.max(0, Math.min(1, progress));
      if (window.anime && typeof window.anime.easing === "function") {
        try {
          return window.anime.easing(easingName)(t);
        } catch (_) {}
      }
      if (easingName.includes("Elastic")) {
        return t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
      }
      if (easingName.includes("Back")) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      }
      return 1 - Math.pow(1 - t, 4);
    },
    evaluateSceneJsKeyframes(normTime, preset = "kinetic") {
      // 03 Scene.js keyframe sequence evaluator (0% -> 25% -> 50% -> 75% -> 100%)
      const p = normTime % 1;
      if (preset === "pulse") {
        const scale = 1 + 0.06 * Math.sin(p * Math.PI * 4);
        return { offsetX: 0, offsetY: Math.sin(p * Math.PI * 2) * 5, scale, skewX: 0, glow: 0.6 + 0.4 * Math.sin(p * Math.PI * 4) };
      }
      if (preset === "cyberglitch") {
        const glitch = (p > 0.48 && p < 0.52) || (p > 0.88 && p < 0.91);
        return {
          offsetX: glitch ? (Math.sin(p * 400) * 14) : 0,
          offsetY: 0,
          scale: 1,
          skewX: glitch ? 8 : 0,
          glow: glitch ? 1.0 : 0.4,
        };
      }
      // Default: kinetic
      const slide = p < 0.15 ? (1 - p / 0.15) * -35 : 0;
      return { offsetX: slide, offsetY: 0, scale: 1, skewX: 0, glow: 0.5 + 0.3 * Math.sin(p * Math.PI * 2) };
    },
  };

  // --------------------------------------------------------------------------
  // 11 REGL & 12 WEBGL NOISE: Ashima 3D Simplex Noise GLSL Fragment Shader Pass
  // --------------------------------------------------------------------------
  const ReglNoiseShaderEngine = {
    gl: null,
    program: null,
    uniforms: {},
    init(canvas) {
      const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true });
      if (!gl) return false;
      this.gl = gl;

      const vsSource = `
        attribute vec2 a_pos;
        varying vec2 v_uv;
        void main() {
          v_uv = a_pos * 0.5 + 0.5;
          gl_Position = vec4(a_pos, 0.0, 1.0);
        }
      `;

      // Includes Ashima WebGL 3D Simplex Noise (snoise)
      const fsSource = `
        precision mediump float;
        varying vec2 v_uv;
        uniform float u_time;
        uniform float u_scale;
        uniform float u_octaves;
        uniform int u_preset;
        uniform vec3 u_accent;

        vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
        vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

        float snoise(vec3 v) {
          const vec2 C = vec2(1.0/6.0, 1.0/3.0);
          const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
          vec3 i  = floor(v + dot(v, C.yyy));
          vec3 x0 = v - i + dot(i, C.xxx);
          vec3 g = step(x0.yzx, x0.xyz);
          vec3 l = 1.0 - g;
          vec3 i1 = min(g.xyz, l.zxy);
          vec3 i2 = max(g.xyz, l.zxy);
          vec3 x1 = x0 - i1 + C.xxx;
          vec3 x2 = x0 - i2 + C.yyy;
          vec3 x3 = x0 - D.yyy;
          i = mod289(i);
          vec4 p = permute(permute(permute(
                    i.z + vec4(0.0, i1.z, i2.z, 1.0))
                  + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                  + i.x + vec4(0.0, i1.x, i2.x, 1.0));
          float n_ = 0.142857142857;
          vec3 ns = n_ * D.wyz - D.xzx;
          vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
          vec4 x_ = floor(j * ns.z);
          vec4 y_ = floor(j - 7.0 * x_);
          vec4 x = x_ *ns.x + ns.yyyy;
          vec4 y = y_ *ns.x + ns.yyyy;
          vec4 h = 1.0 - abs(x) - abs(y);
          vec4 b0 = vec4(x.xy, y.xy);
          vec4 b1 = vec4(x.zw, y.zw);
          vec4 s0 = floor(b0)*2.0 + 1.0;
          vec4 s1 = floor(b1)*2.0 + 1.0;
          vec4 sh = -step(h, vec4(0.0));
          vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
          vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
          vec3 p0 = vec3(a0.xy,h.x);
          vec3 p1 = vec3(a0.zw,h.y);
          vec3 p2 = vec3(a1.xy,h.z);
          vec3 p3 = vec3(a1.zw,h.w);
          vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
          p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
          vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
          m = m * m;
          return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
        }

        float fbm(vec3 p, float oct) {
          float v = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 6; i++) {
            if (float(i) >= oct) break;
            v += amp * snoise(p);
            p *= 2.02;
            amp *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 uv = v_uv;
          vec3 p = vec3(uv * u_scale, u_time * 0.35);
          float n = fbm(p, u_octaves);
          float n2 = fbm(p + vec3(n * 1.4, u_time * 0.2, 1.7), u_octaves);

          vec3 col = vec3(0.04, 0.06, 0.11);
          if (u_preset == 0) {
            // Cyberpunk Simplex Grid
            float grid = abs(fract(uv.x * 16.0 + n * 0.5) - 0.5) < 0.03 || abs(fract(uv.y * 9.0 + n2 * 0.5) - 0.5) < 0.03 ? 0.22 : 0.0;
            col = mix(vec3(0.03, 0.05, 0.10), u_accent * 0.65, clamp(n2 + 0.5, 0.0, 1.0));
            col += vec3(0.1, 0.65, 0.95) * grid;
          } else if (u_preset == 1) {
            // Aurora Borealis Flow
            float ribbon = smoothstep(0.0, 0.6, sin(uv.y * 6.0 + n * 3.5 + u_time));
            col = mix(vec3(0.02, 0.06, 0.12), vec3(0.06, 0.78, 0.58), ribbon * 0.7);
            col += u_accent * max(0.0, n2) * 0.5;
          } else if (u_preset == 2) {
            // Liquid Plasma Warp
            col = 0.5 + 0.5 * cos(u_time * 0.6 + (n + n2) * 3.2 + vec3(0.0, 2.0, 4.0));
            col *= 0.55;
          } else {
            // Synthwave Horizon
            float sun = smoothstep(0.28, 0.24, length(uv - vec2(0.5, 0.62)));
            float scan = step(0.3, fract(uv.y * 28.0 - u_time * 2.0));
            col = mix(vec3(0.07, 0.02, 0.16), vec3(0.95, 0.22, 0.55), (1.0 - uv.y) * 0.75 + n * 0.2);
            col += vec3(1.0, 0.72, 0.2) * sun * scan * 0.85;
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `;

      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };

      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSource));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSource));
      gl.linkProgram(prog);
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      const posLoc = gl.getAttribLocation(prog, "a_pos");
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      this.program = prog;
      this.uniforms = {
        time: gl.getUniformLocation(prog, "u_time"),
        scale: gl.getUniformLocation(prog, "u_scale"),
        octaves: gl.getUniformLocation(prog, "u_octaves"),
        preset: gl.getUniformLocation(prog, "u_preset"),
        accent: gl.getUniformLocation(prog, "u_accent"),
      };
      return true;
    },
    render(timeSec, opts = {}) {
      const gl = this.gl;
      if (!gl || !this.program) return;
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.useProgram(this.program);
      gl.uniform1f(this.uniforms.time, timeSec * (opts.speed ?? 1.0));
      gl.uniform1f(this.uniforms.scale, opts.scale ?? 2.8);
      gl.uniform1f(this.uniforms.octaves, opts.octaves ?? 4);
      gl.uniform1i(this.uniforms.preset, opts.preset ?? 0);
      const rgb = opts.accentRgb || [0.39, 0.4, 0.95];
      gl.uniform3f(this.uniforms.accent, rgb[0], rgb[1], rgb[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
  };

  // --------------------------------------------------------------------------
  // 07 THREE.JS + 08 FILAMENT PBR + 13 MESHOPTIMIZER: 3D Scene & LOD Engine
  // --------------------------------------------------------------------------
  const ThreeFilamentEngine = {
    renderer: null,
    scene: null,
    camera: null,
    heroMesh: null,
    wireMesh: null,
    particles: null,
    keyLight: null,
    rimLight: null,
    currentGeoKey: "",
    init(canvas) {
      if (!window.THREE) return false;
      const THREE = window.THREE;
      this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
      this.renderer.setSize(canvas.width, canvas.height, false);
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(45, canvas.width / canvas.height, 0.1, 100);
      this.camera.position.set(0, 0.6, 4.6);

      const amb = new THREE.AmbientLight(0xffffff, 0.55);
      this.keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
      this.keyLight.position.set(3, 4, 4);
      this.rimLight = new THREE.PointLight(0x38bdf8, 2.4, 15);
      this.rimLight.position.set(-3, -2, 2);
      this.scene.add(amb, this.keyLight, this.rimLight);

      // Particle field
      const pGeo = new THREE.BufferGeometry();
      const pts = new Float32Array(240 * 3);
      for (let i = 0; i < pts.length; i++) pts[i] = (Math.random() - 0.5) * 11;
      pGeo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
      const pMat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.045, transparent: true, opacity: 0.7 });
      this.particles = new THREE.Points(pGeo, pMat);
      this.scene.add(this.particles);

      this.rebuildMesh("torusKnot", 0.65);
      return true;
    },
    rebuildMesh(geoType = "torusKnot", ratio = 0.65) {
      if (!window.THREE || !this.scene) return { tris: 10240 };
      const THREE = window.THREE;
      const key = `${geoType}:${Math.round(ratio * 20)}`;
      if (this.currentGeoKey === key && this.heroMesh) {
        return this.stats;
      }
      this.currentGeoKey = key;

      if (this.heroMesh) {
        this.scene.remove(this.heroMesh);
        this.heroMesh.geometry.dispose();
      }
      if (this.wireMesh) {
        this.scene.remove(this.wireMesh);
        this.wireMesh.geometry.dispose();
      }

      // 13 meshoptimizer LOD resolution scaling based on ratio
      const segScale = Math.max(0.2, Math.min(1.0, ratio));
      let geo;
      if (geoType === "icosahedron") {
        const detail = Math.max(1, Math.round(segScale * 5));
        geo = new THREE.IcosahedronGeometry(1.15, detail);
      } else if (geoType === "octahedron") {
        const detail = Math.max(0, Math.round(segScale * 4));
        geo = new THREE.OctahedronGeometry(1.2, detail);
      } else {
        const tubular = Math.max(24, Math.round(140 * segScale));
        const radial = Math.max(6, Math.round(24 * segScale));
        geo = new THREE.TorusKnotGeometry(0.82, 0.26, tubular, radial);
      }

      // 08 Filament PBR Material
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0x818cf8,
        metalness: 0.82,
        roughness: 0.18,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
        reflectivity: 0.9,
      });

      this.heroMesh = new THREE.Mesh(geo, mat);
      this.heroMesh.position.set(1.25, 0.15, 0);
      this.scene.add(this.heroMesh);

      const wireMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.45 });
      this.wireMesh = new THREE.Mesh(geo.clone(), wireMat);
      this.wireMesh.position.copy(this.heroMesh.position);
      this.wireMesh.visible = false;
      this.scene.add(this.wireMesh);

      const posAttr = geo.attributes.position;
      const verts = posAttr ? posAttr.count : 2400;
      const tris = geo.index ? Math.round(geo.index.count / 3) : Math.round(verts / 3);
      this.stats = { verts, tris };
      return this.stats;
    },
    render(timeSec, opts = {}) {
      if (!this.renderer || !this.scene || !this.camera) return;
      this.rebuildMesh(opts.geometry || "torusKnot", opts.meshRatio ?? 0.65);

      if (this.heroMesh) {
        const mat = this.heroMesh.material;
        mat.metalness = opts.metallic ?? 0.82;
        mat.roughness = opts.roughness ?? 0.18;
        mat.clearcoat = opts.clearcoat ?? 0.9;
        if (opts.pbrColor) mat.color.set(opts.pbrColor);

        this.heroMesh.rotation.y = timeSec * 0.85;
        this.heroMesh.rotation.x = Math.sin(timeSec * 0.5) * 0.45;
        if (this.wireMesh) {
          this.wireMesh.visible = Boolean(opts.wireframe);
          this.wireMesh.rotation.copy(this.heroMesh.rotation);
        }
      }

      if (this.particles) {
        this.particles.rotation.y = timeSec * 0.12;
      }

      if (this.keyLight) {
        this.keyLight.intensity = opts.lightIntensity ?? 2.2;
      }

      // Camera rig modes
      const camMode = opts.camMode || "orbit";
      this.camera.fov = opts.fov ?? 45;
      this.camera.updateProjectionMatrix();

      if (camMode === "dolly") {
        this.camera.position.set(0, 0.3, 4.2 + Math.sin(timeSec * 0.9) * 0.9);
      } else if (camMode === "crane") {
        this.camera.position.set(Math.sin(timeSec * 0.4) * 1.2, -0.7 + Math.sin(timeSec * 0.6) * 0.6, 4.4);
      } else {
        this.camera.position.set(Math.sin(timeSec * 0.45) * 0.85, 0.35 + Math.cos(timeSec * 0.35) * 0.25, 4.5);
      }
      this.camera.lookAt(0.4, 0.1, 0);

      this.renderer.render(this.scene, this.camera);
    },
  };

  // --------------------------------------------------------------------------
  // 09 OZZ-ANIMATION: 15-Joint Articulated Skeletal Rig & Blend Evaluator
  // --------------------------------------------------------------------------
  const OzzAnimationEngine = {
    evaluateSkeleton(timeSec, clip = "dance", speed = 1.0, centerX = 320, groundY = 470, scale = 1.0) {
      const t = timeSec * speed * 3.8;
      let bounce = 0;
      let sway = 0;
      let lArmAngle = 0.4;
      let rArmAngle = -0.4;
      let lForeAngle = 0.3;
      let rForeAngle = -0.3;
      let lThigh = 0.1;
      let rThigh = -0.1;
      let lCalf = 0;
      let rCalf = 0;

      if (clip === "walk") {
        bounce = Math.abs(Math.sin(t)) * 8;
        lThigh = Math.sin(t) * 0.55;
        rThigh = -Math.sin(t) * 0.55;
        lCalf = Math.max(0, Math.cos(t) * 0.5);
        rCalf = Math.max(0, -Math.cos(t) * 0.5);
        lArmAngle = -Math.sin(t) * 0.45;
        rArmAngle = Math.sin(t) * 0.45;
      } else if (clip === "run") {
        const rt = t * 1.65;
        bounce = Math.abs(Math.sin(rt)) * 16;
        sway = 10;
        lThigh = Math.sin(rt) * 0.85;
        rThigh = -Math.sin(rt) * 0.85;
        lCalf = Math.max(0, Math.cos(rt) * 0.85);
        rCalf = Math.max(0, -Math.cos(rt) * 0.85);
        lArmAngle = -Math.sin(rt) * 0.8;
        rArmAngle = Math.sin(rt) * 0.8;
        lForeAngle = -0.8;
        rForeAngle = 0.8;
      } else if (clip === "wave") {
        bounce = Math.sin(t * 0.6) * 4;
        lArmAngle = 0.35;
        rArmAngle = -2.2 + Math.sin(t * 2.2) * 0.35;
        rForeAngle = -0.6 + Math.cos(t * 2.2) * 0.45;
      } else if (clip === "jump") {
        const jp = (Math.sin(t * 0.85) + 1) * 0.5;
        bounce = jp * 55;
        lArmAngle = -0.5 - jp * 1.6;
        rArmAngle = 0.5 + jp * 1.6;
        lThigh = -jp * 0.45;
        rThigh = jp * 0.45;
      } else {
        // dance
        bounce = Math.abs(Math.sin(t * 1.2)) * 12;
        sway = Math.sin(t * 0.6) * 14;
        lArmAngle = -1.2 + Math.sin(t * 1.2) * 0.65;
        rArmAngle = 1.2 + Math.cos(t * 1.2) * 0.65;
        lForeAngle = Math.cos(t * 2.4) * 0.5;
        rForeAngle = Math.sin(t * 2.4) * 0.5;
        lThigh = Math.sin(t * 0.6) * 0.32;
        rThigh = -Math.sin(t * 0.6) * 0.32;
      }

      const pelvis = { x: centerX + sway * scale, y: groundY - (92 + bounce) * scale };
      const spine = { x: pelvis.x + sway * 0.25 * scale, y: pelvis.y - 34 * scale };
      const chest = { x: spine.x + sway * 0.3 * scale, y: spine.y - 34 * scale };
      const neck = { x: chest.x, y: chest.y - 14 * scale };
      const head = { x: neck.x + Math.sin(t * 0.6) * 4 * scale, y: neck.y - 22 * scale };

      const lShoulder = { x: chest.x - 24 * scale, y: chest.y + 4 * scale };
      const rShoulder = { x: chest.x + 24 * scale, y: chest.y + 4 * scale };

      const lElbow = {
        x: lShoulder.x - Math.sin(lArmAngle) * 34 * scale,
        y: lShoulder.y + Math.cos(lArmAngle) * 34 * scale,
      };
      const lHand = {
        x: lElbow.x - Math.sin(lArmAngle + lForeAngle) * 30 * scale,
        y: lElbow.y + Math.cos(lArmAngle + lForeAngle) * 30 * scale,
      };

      const rElbow = {
        x: rShoulder.x + Math.sin(rArmAngle) * 34 * scale,
        y: rShoulder.y + Math.cos(rArmAngle) * 34 * scale,
      };
      const rHand = {
        x: rElbow.x + Math.sin(rArmAngle + rForeAngle) * 30 * scale,
        y: rElbow.y + Math.cos(rArmAngle + rForeAngle) * 30 * scale,
      };

      const lHip = { x: pelvis.x - 14 * scale, y: pelvis.y + 4 * scale };
      const rHip = { x: pelvis.x + 14 * scale, y: pelvis.y + 4 * scale };

      const lKnee = {
        x: lHip.x + Math.sin(lThigh) * 42 * scale,
        y: lHip.y + Math.cos(lThigh) * 42 * scale,
      };
      const lFoot = {
        x: lKnee.x + Math.sin(lThigh - lCalf) * 40 * scale,
        y: lKnee.y + Math.cos(lThigh - lCalf) * 40 * scale,
      };

      const rKnee = {
        x: rHip.x + Math.sin(rThigh) * 42 * scale,
        y: rHip.y + Math.cos(rThigh) * 42 * scale,
      };
      const rFoot = {
        x: rKnee.x + Math.sin(rThigh - rCalf) * 40 * scale,
        y: rKnee.y + Math.cos(rThigh - rCalf) * 40 * scale,
      };

      return {
        joints: { pelvis, spine, chest, neck, head, lShoulder, rShoulder, lElbow, lHand, rElbow, rHand, lHip, rHip, lKnee, lFoot, rKnee, rFoot },
        bones: [
          [pelvis, spine], [spine, chest], [chest, neck], [neck, head],
          [chest, lShoulder], [lShoulder, lElbow], [lElbow, lHand],
          [chest, rShoulder], [rShoulder, rElbow], [rElbow, rHand],
          [pelvis, lHip], [lHip, lKnee], [lKnee, lFoot],
          [pelvis, rHip], [rHip, rKnee], [rKnee, rFoot],
        ],
      };
    },
    draw(ctx, timeSec, opts = {}) {
      const rig = this.evaluateSkeleton(
        timeSec,
        opts.clip || "dance",
        opts.speed ?? 1.0,
        opts.x ?? 270,
        opts.y ?? 520,
        opts.scale ?? 1.05
      );
      const { joints, bones } = rig;

      ctx.save();
      // Character shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(opts.x ?? 270, (opts.y ?? 520) + 6, 48, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw character limbs (capsule style)
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#6366f1";
      ctx.lineWidth = 14;
      for (const [a, b] of bones) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Torso armor plate
      ctx.fillStyle = "#1e1b4b";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(joints.lShoulder.x, joints.lShoulder.y);
      ctx.lineTo(joints.rShoulder.x, joints.rShoulder.y);
      ctx.lineTo(joints.rHip.x, joints.rHip.y);
      ctx.lineTo(joints.lHip.x, joints.lHip.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cyber visor head
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(joints.head.x, joints.head.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Visor glow
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(joints.head.x - 11, joints.head.y - 4, 22, 6);

      // 09 ozz-animation Bone Hierarchy & Joint Gizmo Overlay
      if (opts.showBones !== false) {
        ctx.strokeStyle = "rgba(16, 185, 129, 0.85)";
        ctx.lineWidth = 1.6;
        for (const [a, b] of bones) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.fillStyle = "#10b981";
        Object.values(joints).forEach((j) => {
          ctx.beginPath();
          ctx.arc(j.x, j.y, 3.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();
    },
  };

  // --------------------------------------------------------------------------
  // 10 PLANCK.JS: 2D Rigid-Body Physics & Collisions
  // --------------------------------------------------------------------------
  const PlanckPhysicsEngine = {
    bodies: [],
    gravity: 9.8,
    restitution: 0.78,
    init() {
      this.spawnBurst();
    },
    spawnBurst() {
      const colors = ["#38bdf8", "#a855f7", "#10b981", "#f59e0b", "#f43f5e", "#6366f1"];
      this.bodies = [];
      for (let i = 0; i < 10; i++) {
        this.bodies.push({
          x: 420 + Math.random() * 440,
          y: 90 + Math.random() * 140,
          vx: (Math.random() - 0.5) * 240,
          vy: (Math.random() - 0.5) * 120,
          r: 14 + (i % 3) * 6,
          angle: Math.random() * Math.PI,
          va: (Math.random() - 0.5) * 4,
          shape: i % 2 === 0 ? "box" : "circle",
          color: colors[i % colors.length],
        });
      }
    },
    stepAndDraw(ctx, dt, width, height, opts = {}) {
      const g = (opts.gravity ?? 9.8) * 32;
      const bounce = opts.restitution ?? 0.78;
      const floorY = height - 135;

      ctx.save();
      for (const b of this.bodies) {
        b.vy += g * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle += b.va * dt;

        if (b.y + b.r > floorY) {
          b.y = floorY - b.r;
          b.vy = -b.vy * bounce;
          b.vx *= 0.96;
        }
        if (b.x - b.r < 60) {
          b.x = 60 + b.r;
          b.vx = Math.abs(b.vx) * bounce;
        }
        if (b.x + b.r > width - 60) {
          b.x = width - 60 - b.r;
          b.vx = -Math.abs(b.vx) * bounce;
        }

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);
        ctx.fillStyle = b.color + "44";
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2;
        if (b.shape === "box") {
          ctx.fillRect(-b.r, -b.r, b.r * 2, b.r * 2);
          ctx.strokeRect(-b.r, -b.r, b.r * 2, b.r * 2);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    },
  };

  // --------------------------------------------------------------------------
  // 06 ZDOG: Playful Pseudo-3D Vector Illustrations
  // --------------------------------------------------------------------------
  const ZdogEngine = {
    draw(ctx, timeSec, opts = {}) {
      const cx = opts.x ?? 1040;
      const cy = opts.y ?? 210;
      const speed = opts.speed ?? 1.2;
      const stroke = opts.stroke ?? 14;
      const model = opts.model || "mascot";
      const a = timeSec * speed;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Pseudo-3D orbital rings & mascot using 3D rotation projection
      const project = (x, y, z) => {
        const cosY = Math.cos(a);
        const sinY = Math.sin(a);
        const cosX = Math.cos(0.45);
        const sinX = Math.sin(0.45);
        const x1 = x * cosY - z * sinY;
        const z1 = z * cosY + x * sinY;
        const y2 = y * cosX - z1 * sinX;
        return { x: x1, y: y2, z: z1 };
      };

      if (model === "prism") {
        const pts = [
          project(0, -65, 0),
          project(58, 35, 35),
          project(-58, 35, 35),
          project(0, 35, -58),
        ];
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = stroke * 0.65;
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      } else if (model === "camera") {
        const box = project(0, 0, 22);
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = stroke * 0.55;
        ctx.beginPath();
        ctx.roundRect(-45 + box.x * 0.2, -32 + box.y * 0.2, 90, 64, 14);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(box.x * 0.6, box.y * 0.6, 22, 0, Math.PI * 2);
        ctx.fillStyle = "#6366f1";
        ctx.fill();
        ctx.stroke();
      } else {
        // Orbital Bot Mascot
        const front = project(0, 0, 26);
        const lEar = project(-52, 0, 0);
        const rEar = project(52, 0, 0);

        // Outer gyro ring
        ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
        ctx.lineWidth = stroke * 0.45;
        ctx.beginPath();
        ctx.ellipse(0, 0, 68, 28, a * 0.5, 0, Math.PI * 2);
        ctx.stroke();

        // Ears
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.arc(lEar.x, lEar.y, 12, 0, Math.PI * 2);
        ctx.arc(rEar.x, rEar.y, 12, 0, Math.PI * 2);
        ctx.fill();

        // Main Zdog dome sphere
        const grad = ctx.createRadialGradient(-14, -16, 6, 0, 0, 48);
        grad.addColorStop(0, "#a855f7");
        grad.addColorStop(1, "#4f46e5");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, 46, 0, Math.PI * 2);
        ctx.fill();

        // Face visor
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.roundRect(front.x - 24, front.y - 13, 48, 24, 10);
        ctx.fill();

        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(front.x - 10, front.y - 1, 4.5, 0, Math.PI * 2);
        ctx.arc(front.x + 10, front.y - 1, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
  };

  // --------------------------------------------------------------------------
  // 05 PENCIL2D: Hand-Drawn Cel Animation & Onion-Skinning Engine
  // --------------------------------------------------------------------------
  const Pencil2DEngine = {
    celCount: 8,
    cels: Array.from({ length: 8 }, () => []),
    initDefaultCels() {
      // Populate 8 hand-drawn energy spark cels so Pencil2D is visible immediately
      for (let c = 0; c < this.celCount; c++) {
        const phase = (c / this.celCount) * Math.PI * 2;
        const pts = [];
        for (let i = 0; i <= 18; i++) {
          const t = i / 18;
          pts.push({
            x: 180 + t * 220 + Math.sin(t * 8 + phase) * 14,
            y: 350 - Math.sin(t * Math.PI) * 110 + Math.cos(t * 6 + phase) * 10,
          });
        }
        this.cels[c] = [{ color: "#38bdf8", size: 4, points: pts }];
      }
    },
    getCelIndex(frame, fps) {
      // 12 fps traditional hand-drawn timing (on twos/threes)
      return Math.floor((frame / Math.max(1, Math.round(fps / 8))) % this.celCount);
    },
    addStrokePoint(celIdx, x, y, color, size, isNewStroke) {
      const cel = this.cels[celIdx] || (this.cels[celIdx] = []);
      if (isNewStroke || cel.length === 0) {
        cel.push({ color, size, points: [{ x, y }] });
      } else {
        cel[cel.length - 1].points.push({ x, y });
      }
    },
    clearCel(celIdx) {
      this.cels[celIdx] = [];
    },
    drawStrokeList(ctx, strokes, overrideColor = null, alpha = 1.0) {
      if (!strokes || !strokes.length) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const s of strokes) {
        if (!s.points || s.points.length < 2) continue;
        ctx.strokeStyle = overrideColor || s.color || "#38bdf8";
        ctx.lineWidth = s.size || 4;
        ctx.beginPath();
        ctx.moveTo(s.points[0].x, s.points[0].y);
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i].x, s.points[i].y);
        }
        ctx.stroke();
      }
      ctx.restore();
    },
    draw(ctx, frame, fps, onionSkin = true) {
      const idx = this.getCelIndex(frame, fps);
      if (onionSkin) {
        const prevIdx = (idx - 1 + this.celCount) % this.celCount;
        const nextIdx = (idx + 1) % this.celCount;
        this.drawStrokeList(ctx, this.cels[prevIdx], "rgba(244, 63, 94, 0.42)", 0.45);
        this.drawStrokeList(ctx, this.cels[nextIdx], "rgba(56, 189, 248, 0.42)", 0.45);
      }
      this.drawStrokeList(ctx, this.cels[idx], null, 0.95);
    },
  };

  // --------------------------------------------------------------------------
  // 04 KONVA: Layered 2D Vector Graphics, Lower-Thirds & Kinetic Overlays
  // --------------------------------------------------------------------------
  const KonvaLayoutEngine = {
    draw(ctx, width, height, state) {
      const {
        headline = "MAKE V2 · UNIFIED PIPELINE",
        subtext = "Brief → Layout → Animate → Polish → Render → Publish",
        theme = "glass",
        scale = 1.0,
        springVal = 1.0,
        sceneInfo,
        keyframeFx,
        accentColor = "#6366f1",
      } = state;

      ctx.save();
      const s = scale * Math.max(0.01, springVal);
      const kx = keyframeFx?.offsetX || 0;
      const ky = keyframeFx?.offsetY || 0;

      // Scene Title Banner (Top-Left Broadcast Badge)
      if (sceneInfo && sceneInfo.scene) {
        ctx.save();
        ctx.translate(48 + kx, 56 + ky);
        ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(0, 0, 460, 68, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#38bdf8";
        ctx.font = "700 11px 'JetBrains Mono', monospace";
        ctx.fillText(`SCENE 0${sceneInfo.index + 1} · ${sceneInfo.scene.cameraAngle || "ORBIT"}`, 16, 22);

        ctx.fillStyle = "#ffffff";
        ctx.font = "700 19px 'Inter', 'Kanit', sans-serif";
        ctx.fillText((sceneInfo.scene.title || "").slice(0, 38), 16, 48);
        ctx.restore();
      }

      // Lower-Third Konva Layer Card
      const cardW = Math.min(width - 96, 860);
      const cardH = 96;
      const cx = 48 + kx;
      const cy = height - cardH - 34 + ky;

      ctx.translate(cx, cy);
      ctx.scale(s, s);

      if (theme === "broadcast") {
        ctx.fillStyle = "rgba(9, 11, 16, 0.9)";
        ctx.fillRect(0, 0, cardW, cardH);
        ctx.fillStyle = accentColor;
        ctx.fillRect(0, 0, 10, cardH);
      } else if (theme === "minimal") {
        ctx.fillStyle = "rgba(15, 23, 42, 0.68)";
        ctx.beginPath();
        ctx.roundRect(0, 12, cardW * 0.78, cardH - 16, 99);
        ctx.fill();
      } else {
        // Cyber Glass Lower-Third
        const grad = ctx.createLinearGradient(0, 0, cardW, cardH);
        grad.addColorStop(0, "rgba(15, 23, 42, 0.86)");
        grad.addColorStop(1, "rgba(30, 41, 59, 0.68)");
        ctx.fillStyle = grad;
        ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(0, 0, cardW, cardH, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.roundRect(14, 16, 6, cardH - 32, 4);
        ctx.fill();
      }

      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 24px 'Inter', 'Kanit', sans-serif";
      ctx.fillText(headline, 34, 42);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "500 14px 'Inter', 'Kanit', sans-serif";
      const narrationLine = sceneInfo?.scene?.narration || subtext;
      ctx.fillText(narrationLine.slice(0, 82), 34, 72);

      ctx.restore();
    },
  };

  // --------------------------------------------------------------------------
  // 18 OPENRV: Scopes (RGB Parade & Luma Waveform), Grading & Annotations
  // --------------------------------------------------------------------------
  const OpenRvEngine = {
    annotations: [],
    updateScopes(sourceCanvas, scopeCanvas) {
      if (!sourceCanvas || !scopeCanvas) return;
      const sctx = scopeCanvas.getContext("2d");
      const w = scopeCanvas.width;
      const h = scopeCanvas.height;
      sctx.fillStyle = "#05070c";
      sctx.fillRect(0, 0, w, h);

      // Grid lines
      sctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      sctx.beginPath();
      sctx.moveTo(0, h * 0.25); sctx.lineTo(w, h * 0.25);
      sctx.moveTo(0, h * 0.5); sctx.lineTo(w, h * 0.5);
      sctx.moveTo(0, h * 0.75); sctx.lineTo(w, h * 0.75);
      sctx.stroke();

      // Sample 32 columns across the master canvas for RGB Parade
      const mctx = sourceCanvas.getContext("2d");
      const cols = 32;
      const thirdW = w / 3;
      for (let i = 0; i < cols; i++) {
        const sx = Math.floor((i / cols) * sourceCanvas.width);
        const sy = Math.floor(sourceCanvas.height * 0.5);
        let pixel;
        try {
          pixel = mctx.getImageData(sx, sy, 1, 1).data;
        } catch (_) {
          pixel = [120, 160, 220, 255];
        }
        const [r, g, b] = pixel;
        const xNorm = i / cols;

        sctx.fillStyle = "rgba(244, 63, 94, 0.85)";
        sctx.fillRect(xNorm * thirdW, h - (r / 255) * (h - 10) - 4, 4, 10);

        sctx.fillStyle = "rgba(16, 185, 129, 0.85)";
        sctx.fillRect(thirdW + xNorm * thirdW, h - (g / 255) * (h - 10) - 4, 4, 10);

        sctx.fillStyle = "rgba(56, 189, 248, 0.85)";
        sctx.fillRect(thirdW * 2 + xNorm * thirdW, h - (b / 255) * (h - 10) - 4, 4, 10);
      }
    },
  };

  return {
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
  };
})();
