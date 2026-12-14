/* ==========================================================================
   ZANDCLASS | AI LAB — Fourier Epicycle Intro Splash
   Draws "ZANDCLASS" via real Discrete Fourier Transform (epicycles),
   then reveals the ENTER button to smoothly transition into the main site.
   ========================================================================== */

(() => {
  const SESSION_KEY = "zandclass_intro_seen";
  const params = new URLSearchParams(window.location.search);
  const forceIntro = params.get("intro") === "1";
  const skipIntro = params.get("intro") === "0";
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const navEntry =
    window.performance &&
    performance.getEntriesByType &&
    performance.getEntriesByType("navigation")[0];
  const isReload = navEntry
    ? navEntry.type === "reload"
    : !!(window.performance && performance.navigation && performance.navigation.type === 1);

  let isSameOriginRef = false;
  try {
    if (document.referrer) {
      isSameOriginRef = new URL(document.referrer).origin === window.location.origin;
    }
  } catch {
    // ignore malformed referrer
  }

  const shouldShow =
    !skipIntro &&
    !prefersReduced &&
    (forceIntro ||
      isReload ||
      (!isSameOriginRef && !sessionStorage.getItem(SESSION_KEY)));

  if (!shouldShow) {
    document.documentElement.classList.remove("intro-active");
    return;
  }

  document.documentElement.classList.add("intro-active");

  /* ------------------------------------------------------------------------
     1. Geometric Vector Paths for "ZANDCLASS"
        Coordinates in local letter space: y in [-0.5, +0.5], x in [0, width].
     ------------------------------------------------------------------------ */
  function sampleLine(p0, p1, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      pts.push([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t]);
    }
    return pts;
  }

  function sampleCubic(p0, p1, p2, p3, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const x =
        u * u * u * p0[0] +
        3 * u * u * t * p1[0] +
        3 * u * t * t * p2[0] +
        t * t * t * p3[0];
      const y =
        u * u * u * p0[1] +
        3 * u * u * t * p1[1] +
        3 * u * t * t * p2[1] +
        t * t * t * p3[1];
      pts.push([x, y]);
    }
    return pts;
  }

  function sampleArc(cx, cy, rx, ry, a0, a1, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return pts;
  }

  const GLYPHS = {
    Z: {
      w: 0.64,
      strokes: [
        [
          [0.02, -0.5],
          [0.62, -0.5],
          [0.02, 0.5],
          [0.64, 0.5],
        ],
      ],
    },
    A: {
      w: 0.68,
      strokes: [
        [
          [0.02, 0.5],
          [0.34, -0.5],
          [0.66, 0.5],
        ],
        [
          [0.14, 0.16],
          [0.54, 0.16],
        ],
      ],
    },
    N: {
      w: 0.64,
      strokes: [
        [
          [0.02, 0.5],
          [0.02, -0.5],
          [0.62, 0.5],
          [0.62, -0.5],
        ],
      ],
    },
    D: {
      w: 0.66,
      strokes: [
        [
          [0.02, 0.5],
          [0.02, -0.5],
          [0.22, -0.5],
          ...sampleArc(0.22, 0, 0.42, 0.5, -Math.PI / 2, Math.PI / 2, 22),
          [0.02, 0.5],
        ],
      ],
    },
    C: {
      w: 0.64,
      strokes: [
        sampleArc(
          0.38,
          0,
          0.37,
          0.5,
          -0.23 * Math.PI,
          -1.77 * Math.PI,
          28
        ),
      ],
    },
    L: {
      w: 0.56,
      strokes: [
        [
          [0.04, -0.5],
          [0.04, 0.5],
          [0.54, 0.5],
        ],
      ],
    },
    S: {
      w: 0.60,
      strokes: [
        [
          ...sampleCubic(
            [0.56, -0.34],
            [0.46, -0.55],
            [0.04, -0.53],
            [0.04, -0.26],
            14
          ),
          ...sampleCubic(
            [0.04, -0.26],
            [0.04, -0.04],
            [0.57, 0.02],
            [0.57, 0.25],
            14
          ),
          ...sampleCubic(
            [0.57, 0.25],
            [0.57, 0.55],
            [0.10, 0.55],
            [0.02, 0.34],
            14
          ),
        ],
      ],
    },
  };

  // Target visual widths matching Cormorant Garamond uppercase proportions (height = 1.0)
  const SERIF_WIDTHS = {
    Z: 0.72,
    A: 0.80,
    N: 0.86,
    D: 0.84,
    C: 0.80,
    L: 0.66,
    S: 0.56,
  };

  function buildWordSegments(word, tracking = 0.46) {
    const strokes = [];
    const letterBoxes = [];
    let cursorX = 0;

    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      const g = GLYPHS[ch];
      if (!g) continue;
      const targetW = SERIF_WIDTHS[ch] || g.w;
      const sx = targetW / g.w;
      letterBoxes.push({ ch, xCenter: cursorX + targetW / 2, w: targetW });
      for (const stroke of g.strokes) {
        strokes.push(stroke.map(([x, y]) => [x * sx + cursorX, y]));
      }
      cursorX += targetW + (i < word.length - 1 ? tracking : 0);
    }

    const totalW = cursorX;
    const cx = totalW / 2;

    // Center horizontally around 0 and normalize scale to [-1, 1] width
    const scale = 2 / totalW;
    const centeredStrokes = strokes.map((stroke) =>
      stroke.map(([x, y]) => [(x - cx) * scale, y * scale])
    );
    const letters = letterBoxes.map((b) => ({
      ch: b.ch,
      normX: (b.xCenter - cx) * scale,
      normW: b.w * scale,
    }));

    // Build closed chain of segments with ink flags
    const segments = [];
    for (let s = 0; s < centeredStrokes.length; s++) {
      const st = centeredStrokes[s];
      if (s > 0) {
        const prev = centeredStrokes[s - 1];
        segments.push({
          a: prev[prev.length - 1],
          b: st[0],
          ink: false,
        });
      }
      for (let j = 0; j < st.length - 1; j++) {
        segments.push({
          a: st[j],
          b: st[j + 1],
          ink: true,
        });
      }
    }

    const wordEndLength = segments.reduce(
      (acc, seg) => acc + Math.hypot(seg.b[0] - seg.a[0], seg.b[1] - seg.a[1]),
      0
    );

    // Smooth closing return from end of last S back to start of Z (periodic loop)
    const lastPt = centeredStrokes[centeredStrokes.length - 1].slice(-1)[0];
    const firstPt = centeredStrokes[0][0];
    const returnPts = sampleCubic(
      lastPt,
      [lastPt[0] * 0.45, 0.36],
      [firstPt[0] * 0.45, -0.36],
      firstPt,
      16
    );
    for (let j = 0; j < returnPts.length - 1; j++) {
      segments.push({
        a: returnPts[j],
        b: returnPts[j + 1],
        ink: false,
        isReturn: true,
      });
    }

    const totalLength = segments.reduce(
      (acc, seg) => acc + Math.hypot(seg.b[0] - seg.a[0], seg.b[1] - seg.a[1]),
      0
    );

    return { segments, wordEndLength, totalLength, letters, capNormHeight: scale };
  }

  function resamplePeriodic(segments, totalLength, sampleCount) {
    const points = new Array(sampleCount);
    const inkFlags = new Uint8Array(sampleCount);

    // Precompute cumulative lengths
    const cum = new Float64Array(segments.length + 1);
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      cum[i + 1] = cum[i] + Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
    }

    let segIdx = 0;
    for (let i = 0; i < sampleCount; i++) {
      const target = (i / sampleCount) * totalLength;
      while (segIdx < segments.length - 1 && cum[segIdx + 1] < target) {
        segIdx++;
      }
      const s = segments[segIdx];
      const segLen = cum[segIdx + 1] - cum[segIdx];
      const t = segLen > 1e-9 ? (target - cum[segIdx]) / segLen : 0;
      points[i] = [
        s.a[0] + (s.b[0] - s.a[0]) * t,
        s.a[1] + (s.b[1] - s.a[1]) * t,
      ];
      inkFlags[i] = s.ink ? 1 : 0;
    }

    return { points, inkFlags };
  }

  /* ------------------------------------------------------------------------
     2. Complex Discrete Fourier Transform (DFT)
     ------------------------------------------------------------------------ */
  function computeFourier(points, maxFreq) {
    const N = points.length;
    const coeffs = [];

    for (let k = -maxFreq; k <= maxFreq; k++) {
      let re = 0;
      let im = 0;
      const factor = (-2 * Math.PI * k) / N;
      for (let n = 0; n < N; n++) {
        const angle = factor * n;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const x = points[n][0];
        const y = points[n][1];
        re += x * cos - y * sin;
        im += x * sin + y * cos;
      }
      re /= N;
      im /= N;
      const amp = Math.hypot(re, im);
      const phase = Math.atan2(im, re);
      coeffs.push({ freq: k, re, im, amp, phase });
    }

    // Sort by descending amplitude so the largest epicycles anchor at center
    coeffs.sort((a, b) => b.amp - a.amp);
    return coeffs;
  }

  /* ------------------------------------------------------------------------
     3. Build DOM Overlay
     ------------------------------------------------------------------------ */
  const overlay = document.createElement("div");
  overlay.className = "intro-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "ZANDCLASS 開場形象動畫");

  overlay.innerHTML = `
    <button type="button" class="intro-skip" id="intro-skip">SKIP</button>
    <div class="intro-stage">
      <canvas class="intro-canvas" id="intro-canvas"></canvas>
      <div class="intro-wordmark" id="intro-wordmark" aria-label="ZANDCLASS"></div>
      <div class="intro-footer" id="intro-footer">
        <p class="intro-tagline">AI LAB &nbsp;·&nbsp; 沙漏時計‧永續雅創</p>
        <button type="button" class="intro-enter-btn" id="intro-enter">
          <span>ENTER</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14"></path>
            <path d="m13 6 6 6-6 6"></path>
          </svg>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const canvas = document.getElementById("intro-canvas");
  const ctx = canvas.getContext("2d");
  const wordmarkEl = document.getElementById("intro-wordmark");
  const footerEl = document.getElementById("intro-footer");
  const enterBtn = document.getElementById("intro-enter");
  const skipBtn = document.getElementById("intro-skip");

  /* ------------------------------------------------------------------------
     4. Prepare Fourier Data & Aligned Formal Wordmark Spans
     ------------------------------------------------------------------------ */
  const SAMPLE_COUNT = 820;
  const MAX_FREQ = 155; // 311 epicycle terms for crisp lettering
  const { segments, wordEndLength, totalLength, letters, capNormHeight } =
    buildWordSegments("ZANDCLASS", 0.46);

  const letterSpans = letters.map((item) => {
    const span = document.createElement("span");
    span.className = "intro-wordmark-char";
    span.textContent = item.ch;
    wordmarkEl.appendChild(span);
    return { span, normX: item.normX };
  });
  const { points, inkFlags } = resamplePeriodic(
    segments,
    totalLength,
    SAMPLE_COUNT
  );
  const fourier = computeFourier(points, MAX_FREQ);
  const tEnd = wordEndLength / totalLength;

  // Evaluate epicycle chain at normalized parameter t in [0, 1]
  function evaluateEpicycles(t, scale, cx, cy) {
    let x = cx;
    let y = cy;
    const joints = [];
    const twoPiT = 2 * Math.PI * t;

    for (let i = 0; i < fourier.length; i++) {
      const c = fourier[i];
      const prevX = x;
      const prevY = y;
      const r = c.amp * scale;
      const angle = c.freq * twoPiT + c.phase;
      x += r * Math.cos(angle);
      y += r * Math.sin(angle);

      // Keep top visible circles for clean horological epicycle aesthetic
      if (c.freq !== 0 && joints.length < 30 && r >= 1.8) {
        joints.push({ cx: prevX, cy: prevY, r, x, y });
      }
    }

    return { tipX: x, tipY: y, joints };
  }

  /* ------------------------------------------------------------------------
     5. Canvas Sizing & High-DPI Setup
     ------------------------------------------------------------------------ */
  let width = 0;
  let height = 0;
  let wordScale = 0;
  let centerX = 0;
  let centerY = 0;

  function alignWordmark() {
    const capPx = capNormHeight * wordScale;
    const probeSize = 100;
    ctx.save();
    ctx.font = `600 ${probeSize}px "Cormorant Garamond", "Noto Serif TC", Georgia, serif`;
    ctx.textBaseline = "middle";
    const m = ctx.measureText("H");
    ctx.restore();

    const measuredCap =
      (m.actualBoundingBoxAscent || 68) + (m.actualBoundingBoxDescent || 0);
    const capRatio = measuredCap / probeSize;
    const fontSize = capPx / capRatio;

    // Exact vertical compensation so cap-height center lands directly on centerY
    const asc = (m.actualBoundingBoxAscent || 68) * (fontSize / probeSize);
    const desc = (m.actualBoundingBoxDescent || 0) * (fontSize / probeSize);
    const capOffsetY = (asc - desc) / 2;

    wordmarkEl.style.fontSize = `${fontSize.toFixed(2)}px`;
    const positionedLetters = [];
    for (let i = 0; i < letterSpans.length; i++) {
      const { span, normX } = letterSpans[i];
      const x = centerX + normX * wordScale;
      const y = centerY + capOffsetY;
      span.style.left = `${x.toFixed(2)}px`;
      span.style.top = `${y.toFixed(2)}px`;
      positionedLetters.push({ ch: span.textContent, x, y });
    }

    return { fontSize, capPx, positionedLetters };
  }

  /* ------------------------------------------------------------------------
     Exact CSS / After Effects Cubic-Bezier Timing Function Solver
     ------------------------------------------------------------------------ */
  function createCubicBezier(x1, y1, x2, y2) {
    const cx = 3 * x1;
    const bx = 3 * (x2 - x1) - cx;
    const ax = 1 - cx - bx;
    const cy = 3 * y1;
    const by = 3 * (y2 - y1) - cy;
    const ay = 1 - cy - by;

    function sampleX(t) {
      return ((ax * t + bx) * t + cx) * t;
    }
    function sampleY(t) {
      return ((ay * t + by) * t + cy) * t;
    }
    function sampleDerivX(t) {
      return (3 * ax * t + 2 * bx) * t + cx;
    }

    return function ease(x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 6; i++) {
        const dx = sampleX(t) - x;
        if (Math.abs(dx) < 1e-6) break;
        const d = sampleDerivX(t);
        if (Math.abs(d) < 1e-6) break;
        t -= dx / d;
      }
      if (t < 0 || t > 1) {
        let lo = 0;
        let hi = 1;
        t = x;
        for (let i = 0; i < 12; i++) {
          const val = sampleX(t);
          if (val < x) lo = t;
          else hi = t;
          t = (lo + hi) * 0.5;
        }
      }
      return sampleY(t);
    };
  }

  // Motion-designer cubic-bezier velocity curves:
  // Scatter: crisp wind-gust release, long weightless suspension
  const easeScatter = createCubicBezier(0.18, 0.96, 0.28, 1.0);
  // Coalesce: magnetic pull-in, fluid surge, delicate cushion lock
  const easeReform = createCubicBezier(0.74, 0.0, 0.16, 1.0);

  let wordmarkMetrics = null;
  let particles = null;

  // 8 additive-luminous optical tiers (4 ivory + 4 champagne gold)
  // Lower base alphas because 'lighter' composite blooms naturally where ribbons overlap
  const BUCKET_COLORS = [
    [245, 238, 228, 0.56, 0], // luminous ivory filament core
    [245, 238, 228, 0.34, 1], // soft ivory veil
    [245, 238, 228, 0.17, 2], // airy ivory mist
    [245, 238, 228, 0.08, 3], // sheer edge shimmer
    [222, 188, 144, 0.62, 0], // radiant champagne gold core
    [208, 170, 124, 0.38, 1], // warm gold ribbon
    [198, 158, 112, 0.20, 2], // soft gold dust
    [190, 150, 104, 0.09, 3], // sheer gold haze
  ];

  // Smooth 2D curl-like flow field so neighboring particles move in coherent silk ribbons
  function sampleFlowField(x, y, cx, cy, scale) {
    const rx = (x - cx) / Math.max(scale, 1);
    const ry = (y - cy) / Math.max(scale, 1);
    const w1 = Math.sin(rx * 5.2 + ry * 6.4);
    const w2 = Math.cos(rx * 7.8 - ry * 4.8 + 0.9);
    const w3 = Math.sin((rx - ry) * 3.6 + 1.8);
    // Coherent gentle upward-right silk draft with organic S-curve eddies
    const fx = 0.62 + 0.58 * w2 + 0.28 * w3;
    const fy = -0.36 + 0.78 * w1 - 0.24 * w3;
    return [fx, fy];
  }

  function buildParticles() {
    if (!wordmarkMetrics) wordmarkMetrics = alignWordmark();
    const { fontSize, capPx, positionedLetters } = wordmarkMetrics;
    const count = width < 640 ? 2800 : 5800;

    // 1. Sample dense start points along inked Fourier trace
    const inkPts = [];
    for (let i = 0; i <= TRACE_STEPS; i++) {
      if (traceNorm[i].ink) {
        inkPts.push([
          centerX + traceNorm[i].x * wordScale,
          centerY + traceNorm[i].y * wordScale,
        ]);
      }
    }

    const startPts = new Array(count);
    for (let i = 0; i < count; i++) {
      const idx = Math.floor((i / count) * inkPts.length);
      const base = inkPts[Math.min(inkPts.length - 1, idx)];
      startPts[i] = [
        base[0] + (Math.random() - 0.5) * 1.8,
        base[1] + (Math.random() - 0.5) * 1.8,
      ];
    }

    // 2. Sample target points densely from actual rendered Cormorant Garamond pixels
    const padX = Math.max(40, fontSize * 0.6);
    const padY = Math.max(36, fontSize * 0.5);
    const boxLeft = Math.floor(centerX - wordScale - padX);
    const boxTop = Math.floor(centerY - capPx * 0.8 - padY);
    const boxW = Math.max(64, Math.ceil((wordScale + padX) * 2));
    const boxH = Math.max(64, Math.ceil((capPx * 0.8 + padY) * 2));

    const off = document.createElement("canvas");
    off.width = boxW;
    off.height = boxH;
    const octx = off.getContext("2d");
    octx.font = `600 ${fontSize}px "Cormorant Garamond", "Noto Serif TC", Georgia, serif`;
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    octx.fillStyle = "#ffffff";
    for (let i = 0; i < positionedLetters.length; i++) {
      const l = positionedLetters[i];
      octx.fillText(l.ch, l.x - boxLeft, l.y - boxTop);
    }

    const imgData = octx.getImageData(0, 0, boxW, boxH).data;
    const rawTargets = [];
    for (let y = 0; y < boxH; y++) {
      for (let x = 0; x < boxW; x++) {
        const a = imgData[(y * boxW + x) * 4 + 3];
        if (a > 95) {
          rawTargets.push([boxLeft + x, boxTop + y]);
        }
      }
    }

    // Fisher-Yates shuffle for even pixel coverage across all serifs
    for (let i = rawTargets.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = rawTargets[i];
      rawTargets[i] = rawTargets[j];
      rawTargets[j] = tmp;
    }

    const targetPts = new Array(count);
    for (let i = 0; i < count; i++) {
      if (rawTargets.length > 0) {
        targetPts[i] = rawTargets[i % rawTargets.length];
      } else {
        targetPts[i] = startPts[i];
      }
    }

    // Pair left-to-right so each letter's pixels stay coherent with its own glyph
    startPts.sort((a, b) => a[0] - b[0]);
    targetPts.sort((a, b) => a[0] - b[0]);

    const wordLeft = centerX - wordScale;
    const wordSpan = Math.max(1, wordScale * 2);
    const buckets = BUCKET_COLORS.map(() => []);
    const isMobile = width < 640;
    const flowScale = isMobile ? 24 : 44;

    for (let i = 0; i < count; i++) {
      const sx = startPts[i][0];
      const sy = startPts[i][1];
      const tx = targetPts[i][0];
      const ty = targetPts[i][1];

      // Horizontal wave position (0 at Z, 1 at final S)
      const nx = Math.max(0, Math.min(1, (sx - wordLeft) / wordSpan));

      // Sample coherent curl-like flow field so particles stream in silk ribbons
      const [fx, fy] = sampleFlowField(sx, sy, centerX, centerY, wordScale);

      // Individual particle mass (0 = weightless fast mist, 1 = heavier slower core)
      const mass = Math.random();
      const speedVar = 0.55 + (1 - mass) * 0.95; // 0.55x to 1.50x individual velocity spread

      // Left-to-right breeze wave + individual release jitter
      const t0 = nx * 0.18 + Math.random() * 0.07;
      // Lighter particles fly further and peak later; heavier ones turn around earlier
      const scatterSpan = 0.22 + (1 - mass) * 0.22 + Math.random() * 0.08;
      const tPeak = Math.min(0.64, t0 + scatterSpan);
      // Varied return speeds so particles never lock in as a rigid wall
      const reformSpan = 0.26 + (1 - mass) * 0.24 + Math.random() * 0.10;
      const tEnd = Math.min(1.0, tPeak + reformSpan);

      // Smooth radial depth coupled to mass/speed
      const depth = Math.min(1, Math.pow(1 - mass * 0.72, 1.15) * (0.6 + Math.random() * 0.55));
      const amp = (0.24 + depth * 1.18) * flowScale * (0.75 + speedVar * 0.3);
      const microJitter = (isMobile ? 4 : 8) * depth;

      const mx = sx + fx * amp + (Math.random() - 0.5) * microJitter;
      const my = sy + fy * amp + (Math.random() - 0.5) * microJitter;

      // Sweeping Bezier curve control points with per-particle curvature variance
      const curveBias = 0.16 + Math.random() * 0.22;
      const perpX = -fy * amp * curveBias;
      const perpY = fx * amp * curveBias;
      const scpx = (sx + mx) * 0.5 + perpX;
      const scpy = (sy + my) * 0.5 + perpY;
      const rcpx = (mx + tx) * 0.5 - perpX * (0.9 + Math.random() * 0.5);
      const rcpy = (my + ty) * 0.5 - perpY * (0.9 + Math.random() * 0.5);

      // Assign luminous opacity tier smoothly by ribbon depth
      const g = Math.max(0, Math.min(1, depth + (Math.random() - 0.5) * 0.14));
      const tier = g < 0.24 ? 0 : g < 0.52 ? 1 : g < 0.78 ? 2 : 3;
      const isGold = Math.random() < 0.48;
      const bucketIdx = (isGold ? 4 : 0) + tier;

      buckets[bucketIdx].push({
        sx,
        sy,
        scpx,
        scpy,
        mx,
        my,
        rcpx,
        rcpy,
        tx,
        ty,
        t0,
        tPeak,
        tEnd,
        sz: tier === 0 ? 1.15 : 1,
      });
    }

    particles = buckets;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Keep ZANDCLASS comfortably framed across desktop and mobile
    const maxWordHalfW = Math.min(width * 0.41, 430);
    wordScale = Math.max(maxWordHalfW, 130);
    centerX = width / 2;
    centerY = height * 0.46;

    wordmarkMetrics = alignWordmark();
    particles = null; // Rebuild cleanly if viewport resized before scatter
  }

  resize();
  window.addEventListener("resize", resize);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      wordmarkMetrics = alignWordmark();
      particles = null;
    });
  }

  /* ------------------------------------------------------------------------
     6. Animation Loop
        Phase 1 (0..3000ms)     : Fourier epicycles draw ZANDCLASS
        Phase 2 (3000..3500ms)  : Epicycles fade out; drawn word holds steady
        Phase 3 (3500..4180ms)  : Drawn word scatters into golden sand particles
        Phase 4 (4180..5080ms)  : Particles coalesce into formal Cormorant Garamond
        Phase 5 (4920ms+)       : Formal ZANDCLASS locks in & ENTER appears
     ------------------------------------------------------------------------ */
  const DRAW_DURATION = 3000;
  const HOLD_DURATION = 460;
  const PARTICLE_DURATION = 1950;
  const TRACE_STEPS = 760;

  const T_HOLD_END = DRAW_DURATION + HOLD_DURATION;
  const T_TOTAL = T_HOLD_END + PARTICLE_DURATION;

  // Pre-evaluate smooth trace points along [0, tEnd]
  let traceNorm = [];
  function buildTraceCache() {
    traceNorm = new Array(TRACE_STEPS + 1);
    for (let i = 0; i <= TRACE_STEPS; i++) {
      const t = (i / TRACE_STEPS) * tEnd;
      const sampleIdx = Math.min(
        SAMPLE_COUNT - 1,
        Math.floor(t * SAMPLE_COUNT)
      );
      let x = 0;
      let y = 0;
      const twoPiT = 2 * Math.PI * t;
      for (let m = 0; m < fourier.length; m++) {
        const c = fourier[m];
        const angle = c.freq * twoPiT + c.phase;
        x += c.amp * Math.cos(angle);
        y += c.amp * Math.sin(angle);
      }
      traceNorm[i] = { x, y, ink: inkFlags[sampleIdx] === 1 };
    }
  }
  buildTraceCache();

  let startTime = null;
  let rafId = 0;
  let revealedEnter = false;
  let dismissed = false;

  function drawBackgroundGrid(alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.strokeStyle = `rgba(203, 166, 124, ${0.055 * alpha})`;
    ctx.lineWidth = 1;

    // Subtle astrolabe crosshair
    ctx.beginPath();
    ctx.moveTo(centerX - wordScale * 1.15, centerY);
    ctx.lineTo(centerX + wordScale * 1.15, centerY);
    ctx.moveTo(centerX, centerY - wordScale * 0.48);
    ctx.lineTo(centerX, centerY + wordScale * 0.48);
    ctx.stroke();

    // Subtle outer compass ring
    ctx.strokeStyle = `rgba(208, 217, 217, ${0.045 * alpha})`;
    ctx.beginPath();
    ctx.arc(centerX, centerY, wordScale * 0.56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function render(now) {
    if (dismissed) return;
    if (startTime === null) startTime = now;
    const elapsed = now - startTime;

    ctx.clearRect(0, 0, width, height);

    const drawProgress = Math.min(1, elapsed / DRAW_DURATION);
    const holdProgress =
      elapsed > DRAW_DURATION
        ? Math.min(1, (elapsed - DRAW_DURATION) / HOLD_DURATION)
        : 0;
    const particleProgress =
      elapsed > T_HOLD_END
        ? Math.min(1, (elapsed - T_HOLD_END) / PARTICLE_DURATION)
        : 0;

    // Gentle ease-in-out for drawing sweep
    const eased =
      drawProgress < 0.5
        ? 2 * drawProgress * drawProgress
        : 1 - Math.pow(-2 * drawProgress + 2, 2) / 2;

    // Epicycles fade out cleanly during the hold pause right after drawing
    const epicycleAlpha = 1 - Math.min(1, holdProgress / 0.72);

    // Per-letter synchronized formal wordmark reveal as varied-speed particles lock in
    if (particleProgress > 0.52) {
      wordmarkEl.style.opacity = "1";
      for (let i = 0; i < letterSpans.length; i++) {
        const nx = (letterSpans[i].normX + 1) * 0.5;
        const startAt = 0.56 + nx * 0.16;
        const lp = Math.max(0, Math.min(1, (particleProgress - startAt) / 0.26));
        const le = easeReform(lp);
        letterSpans[i].span.style.opacity = le.toFixed(4);
      }
    } else {
      wordmarkEl.style.opacity = "0";
    }

    const gridAlpha = 0.42 + 0.58 * epicycleAlpha;
    drawBackgroundGrid(gridAlpha);

    // 1. Draw traced ZANDCLASS path up to current progress
    const maxIdx = Math.floor(eased * TRACE_STEPS);

    // Faint ghost bridge during drawing (fades away during hold)
    if (epicycleAlpha > 0.02 && maxIdx > 1) {
      ctx.save();
      ctx.strokeStyle = `rgba(203, 166, 124, ${0.1 * epicycleAlpha})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      let started = false;
      for (let i = 1; i <= maxIdx; i++) {
        const prev = traceNorm[i - 1];
        const curr = traceNorm[i];
        if (!curr.ink) {
          if (!started) {
            ctx.moveTo(centerX + prev.x * wordScale, centerY + prev.y * wordScale);
            started = true;
          }
          ctx.lineTo(centerX + curr.x * wordScale, centerY + curr.y * wordScale);
        } else {
          started = false;
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // Crisp luminous ink for the Fourier letters (dissolves left-to-right as the wind wave hits)
    const strokeFadeAll =
      particleProgress > 0 ? Math.max(0, 1 - particleProgress / 0.28) : 1;
    if (maxIdx > 1 && strokeFadeAll > 0.01) {
      ctx.save();
      if (particleProgress > 0) {
        const waveFrontX =
          centerX - wordScale - 30 + (particleProgress / 0.24) * (wordScale * 2 + 60);
        ctx.beginPath();
        ctx.rect(waveFrontX, 0, width - waveFrontX + 40, height);
        ctx.clip();
      }
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Soft warm gold under-glow
      ctx.strokeStyle = `rgba(203, 166, 124, ${0.32 * strokeFadeAll})`;
      ctx.lineWidth = width < 640 ? 4.2 : 5.5;
      ctx.beginPath();
      let inStroke = false;
      for (let i = 1; i <= maxIdx; i++) {
        const prev = traceNorm[i - 1];
        const curr = traceNorm[i];
        if (curr.ink && prev.ink) {
          if (!inStroke) {
            ctx.moveTo(centerX + prev.x * wordScale, centerY + prev.y * wordScale);
            inStroke = true;
          }
          ctx.lineTo(centerX + curr.x * wordScale, centerY + curr.y * wordScale);
        } else {
          inStroke = false;
        }
      }
      ctx.stroke();

      // Primary sharp ivory-gold vector stroke
      ctx.strokeStyle = `rgba(242, 235, 224, ${strokeFadeAll})`;
      ctx.lineWidth = width < 640 ? 1.8 : 2.35;
      ctx.stroke();
      ctx.restore();
    }

    // 2. Draw Fourier Epicycles (rotating circles + arms + glowing tip)
    if (epicycleAlpha > 0.01) {
      const currentT = eased * tEnd;
      const { tipX, tipY, joints } = evaluateEpicycles(
        currentT,
        wordScale,
        centerX,
        centerY
      );

      ctx.save();
      for (let i = 0; i < joints.length; i++) {
        const j = joints[i];
        const tier = i < 4 ? 1 : i < 12 ? 0.72 : 0.45;
        ctx.strokeStyle =
          i < 3
            ? `rgba(203, 166, 124, ${0.34 * tier * epicycleAlpha})`
            : `rgba(216, 226, 226, ${0.26 * tier * epicycleAlpha})`;
        ctx.lineWidth = i < 3 ? 1.05 : 0.8;
        ctx.beginPath();
        ctx.arc(j.cx, j.cy, j.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.strokeStyle = `rgba(203, 166, 124, ${0.46 * epicycleAlpha})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let i = 0; i < joints.length; i++) {
        const j = joints[i];
        ctx.moveTo(j.cx, j.cy);
        ctx.lineTo(j.x, j.y);
      }
      ctx.stroke();

      ctx.fillStyle = `rgba(229, 206, 173, ${0.65 * epicycleAlpha})`;
      for (let i = 0; i < Math.min(8, joints.length); i++) {
        ctx.beginPath();
        ctx.arc(joints[i].cx, joints[i].cy, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      const glow = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 16);
      glow.addColorStop(0, `rgba(255, 245, 225, ${0.95 * epicycleAlpha})`);
      glow.addColorStop(0.35, `rgba(203, 166, 124, ${0.55 * epicycleAlpha})`);
      glow.addColorStop(1, "rgba(203, 166, 124, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 250, 240, ${epicycleAlpha})`;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Multi-Speed Coherent Flow-Field Particles (Continuous Overlapping Lifecycles)
    if (particleProgress > 0 && particleProgress < 1) {
      if (!particles) buildParticles();

      const particleFadeIn = Math.min(1, particleProgress / 0.08);
      const particleFadeOut =
        particleProgress > 0.78
          ? Math.max(0, 1 - (particleProgress - 0.78) / 0.22)
          : 1;
      const globalPAlpha = particleFadeIn * particleFadeOut;

      if (globalPAlpha > 0.01) {
        // Smooth breathing bell curve peaking around mid-dispersion (pt ≈ 0.44)
        const dipBell = Math.sin(Math.min(1, particleProgress / 0.92) * Math.PI);
        const tierDipStrength = [0.16, 0.30, 0.46, 0.56];

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        for (let b = 0; b < particles.length; b++) {
          const list = particles[b];
          if (list.length === 0) continue;
          const col = BUCKET_COLORS[b];
          const tierIdx = col[4];
          const temporalScale = 1 - dipBell * tierDipStrength[tierIdx];
          const alpha = Math.max(
            0.015,
            Math.min(1, col[3] * temporalScale * globalPAlpha)
          );
          ctx.fillStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${alpha.toFixed(3)})`;

          for (let i = 0; i < list.length; i++) {
            const p = list[i];
            if (particleProgress <= p.t0) continue;

            let px;
            let py;
            if (particleProgress < p.tPeak) {
              // Individual scatter phase with per-particle duration & cubic-bezier easing
              const sp = (particleProgress - p.t0) / (p.tPeak - p.t0);
              const se = easeScatter(sp);
              const u = 1 - se;
              px = u * u * p.sx + 2 * u * se * p.scpx + se * se * p.mx;
              py = u * u * p.sy + 2 * u * se * p.scpy + se * se * p.my;
            } else if (particleProgress < p.tEnd) {
              // Individual reform phase with per-particle return velocity & cubic-bezier easing
              const rp = (particleProgress - p.tPeak) / (p.tEnd - p.tPeak);
              const re = easeReform(rp);
              const u = 1 - re;
              px = u * u * p.mx + 2 * u * re * p.rcpx + re * re * p.tx;
              py = u * u * p.my + 2 * u * re * p.rcpy + re * re * p.ty;
            } else {
              // Already arrived at formal glyph while lighter trailing dust finishes catching up
              px = p.tx;
              py = p.ty;
            }

            ctx.fillRect(px, py, p.sz, p.sz);
          }
        }
        ctx.restore();
      }
    }

    // 4. Trigger ENTER button early enough that its 520ms transition lands
    //    at 100% visibility on the exact beat ZANDCLASS finishes coalescing
    if (particleProgress >= 0.72 && !revealedEnter) {
      revealedEnter = true;
      footerEl.classList.add("is-visible");
      skipBtn.classList.add("is-hidden");
      enterBtn.focus({ preventScroll: true });
    }

    if (elapsed < T_TOTAL) {
      rafId = requestAnimationFrame(render);
    } else {
      wordmarkEl.style.opacity = "1";
      for (let i = 0; i < letterSpans.length; i++) {
        letterSpans[i].span.style.opacity = "1";
      }
      rafId = 0;
    }
  }

  function redrawSettled() {
    if (!revealedEnter || dismissed) return;
    ctx.clearRect(0, 0, width, height);
    drawBackgroundGrid(0.42);
    alignWordmark();
  }

  window.addEventListener("resize", redrawSettled);

  /* ------------------------------------------------------------------------
     7. Dismiss / Enter Transition
     ------------------------------------------------------------------------ */
  function enterSite() {
    if (dismissed) return;
    dismissed = true;
    if (rafId) cancelAnimationFrame(rafId);

    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage errors in restricted modes
    }

    overlay.classList.add("is-leaving");
    document.documentElement.classList.remove("intro-active");

    window.setTimeout(() => {
      overlay.remove();
      window.removeEventListener("resize", resize);
      window.removeEventListener("resize", redrawSettled);
      window.removeEventListener("keydown", onKeyDown);
    }, 680);
  }

  function onKeyDown(e) {
    if (e.key === "Escape") {
      enterSite();
    } else if ((e.key === "Enter" || e.key === " ") && revealedEnter) {
      e.preventDefault();
      enterSite();
    }
  }

  enterBtn.addEventListener("click", enterSite);
  skipBtn.addEventListener("click", enterSite);
  window.addEventListener("keydown", onKeyDown);

  rafId = requestAnimationFrame(render);
})();
