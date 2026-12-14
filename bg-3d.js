/**
 * ZANDCLASS | AI LAB — Three.js 3D Ambient Vector Constellation (背景點線向量網絡)
 * Quiet Luxury palette: mineral mist nodes + champagne-gold vector links behind smoked-glass cards.
 * Zero per-frame allocations; auto-pauses when tab hidden; respects prefers-reduced-motion.
 */

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

function createNodeTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, "rgba(240, 232, 220, 0.95)");
  grad.addColorStop(0.32, "rgba(191, 160, 122, 0.55)");
  grad.addColorStop(1, "rgba(191, 160, 122, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function mountAmbientNetwork() {
  if (document.getElementById("bg-3d-canvas")) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);

  const canvas = renderer.domElement;
  canvas.id = "bg-3d-canvas";
  canvas.className = "bg-3d-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    52,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    100
  );
  camera.position.set(0, 0, 14);

  const isMobile = window.innerWidth < 768;
  const nodeCount = isMobile ? 36 : 64;
  const maxDist = isMobile ? 3.9 : 4.2;
  const maxDistSq = maxDist * maxDist;
  const boundsX = isMobile ? 7.5 : 13.5;
  const boundsY = isMobile ? 9.5 : 8.2;
  const boundsZ = 5.5;

  // Node positions & slow drift velocities
  const nodePos = new Float32Array(nodeCount * 3);
  const nodeVel = new Float32Array(nodeCount * 3);
  const nodeColors = new Float32Array(nodeCount * 3);

  const colGold = new THREE.Color(0xbfa07a);
  const colMist = new THREE.Color(0x8fa3a8);

  for (let i = 0; i < nodeCount; i++) {
    nodePos[i * 3] = (Math.random() - 0.5) * boundsX * 2;
    nodePos[i * 3 + 1] = (Math.random() - 0.5) * boundsY * 2;
    nodePos[i * 3 + 2] = (Math.random() - 0.5) * boundsZ * 2;

    nodeVel[i * 3] = (Math.random() - 0.5) * 0.22;
    nodeVel[i * 3 + 1] = (Math.random() - 0.5) * 0.18;
    nodeVel[i * 3 + 2] = (Math.random() - 0.5) * 0.12;

    const c = i % 3 === 0 ? colGold : colMist;
    nodeColors[i * 3] = c.r;
    nodeColors[i * 3 + 1] = c.g;
    nodeColors[i * 3 + 2] = c.b;
  }

  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute("position", new THREE.BufferAttribute(nodePos, 3));
  pointsGeo.setAttribute("color", new THREE.BufferAttribute(nodeColors, 3));

  const pointsMat = new THREE.PointsMaterial({
    size: isMobile ? 0.24 : 0.22,
    map: createNodeTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const networkGroup = new THREE.Group();
  scene.add(networkGroup);

  const pointsMesh = new THREE.Points(pointsGeo, pointsMat);
  networkGroup.add(pointsMesh);

  // Pre-allocated buffer for dynamic vector links
  const maxSegments = (nodeCount * (nodeCount - 1)) / 2;
  const linePositions = new Float32Array(maxSegments * 6);
  const lineColors = new Float32Array(maxSegments * 6);

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(linePositions, 3).setUsage(THREE.DynamicDrawUsage)
  );
  lineGeo.setAttribute(
    "color",
    new THREE.BufferAttribute(lineColors, 3).setUsage(THREE.DynamicDrawUsage)
  );

  const lineMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const linesMesh = new THREE.LineSegments(lineGeo, lineMat);
  networkGroup.add(linesMesh);

  function rebuildLines() {
    let ptr = 0;
    let segCount = 0;

    for (let i = 0; i < nodeCount; i++) {
      const ix = nodePos[i * 3];
      const iy = nodePos[i * 3 + 1];
      const iz = nodePos[i * 3 + 2];

      for (let j = i + 1; j < nodeCount; j++) {
        const jx = nodePos[j * 3];
        const jy = nodePos[j * 3 + 1];
        const jz = nodePos[j * 3 + 2];

        const dx = ix - jx;
        const dy = iy - jy;
        const dz = iz - jz;
        const distSq = dx * dx + dy * dy + dz * dz;

        if (distSq < maxDistSq) {
          const alpha = 1 - Math.sqrt(distSq) / maxDist;
          const intensity = alpha * alpha; // smooth falloff

          // Blend warm gold for closer links, soft slate-mist for distant links
          const isWarm = (i + j) % 4 === 0;
          const r = (isWarm ? colGold.r : colMist.r) * intensity;
          const g = (isWarm ? colGold.g : colMist.g) * intensity;
          const b = (isWarm ? colGold.b : colMist.b) * intensity;

          linePositions[ptr] = ix;
          linePositions[ptr + 1] = iy;
          linePositions[ptr + 2] = iz;
          lineColors[ptr] = r;
          lineColors[ptr + 1] = g;
          lineColors[ptr + 2] = b;

          linePositions[ptr + 3] = jx;
          linePositions[ptr + 4] = jy;
          linePositions[ptr + 5] = jz;
          lineColors[ptr + 3] = r;
          lineColors[ptr + 4] = g;
          lineColors[ptr + 5] = b;

          ptr += 6;
          segCount += 1;
        }
      }
    }

    lineGeo.setDrawRange(0, segCount * 2);
    lineGeo.attributes.position.needsUpdate = true;
    lineGeo.attributes.color.needsUpdate = true;
  }

  function resize() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  resize();
  window.addEventListener("resize", resize);

  // Subtle damped mouse parallax across viewport
  let targetCamX = 0;
  let targetCamY = 0;
  window.addEventListener(
    "pointermove",
    (e) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      targetCamX = nx * 0.75;
      targetCamY = -ny * 0.45;
    },
    { passive: true }
  );

  // Respect prefers-reduced-motion
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  rebuildLines();
  if (reducedMotion) {
    renderer.render(scene, camera);
    return;
  }

  let isTabActive = !document.hidden;
  let rafId = 0;
  let lastTime = performance.now();

  document.addEventListener("visibilitychange", () => {
    isTabActive = !document.hidden;
    if (isTabActive && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    }
  });

  function animate(now) {
    rafId = 0;
    if (!isTabActive) return;

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    // Gentle 3D drift with soft boundary wrap/bounce
    for (let i = 0; i < nodeCount; i++) {
      const idx = i * 3;
      nodePos[idx] += nodeVel[idx] * dt;
      nodePos[idx + 1] += nodeVel[idx + 1] * dt;
      nodePos[idx + 2] += nodeVel[idx + 2] * dt;

      if (nodePos[idx] > boundsX || nodePos[idx] < -boundsX) {
        nodeVel[idx] *= -1;
      }
      if (nodePos[idx + 1] > boundsY || nodePos[idx + 1] < -boundsY) {
        nodeVel[idx + 1] *= -1;
      }
      if (nodePos[idx + 2] > boundsZ || nodePos[idx + 2] < -boundsZ) {
        nodeVel[idx + 2] *= -1;
      }
    }

    pointsGeo.attributes.position.needsUpdate = true;
    rebuildLines();

    // Very subtle camera parallax + slow spatial drift
    camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 2.2);
    camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * 2.2);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  rafId = requestAnimationFrame(animate);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountAmbientNetwork);
} else {
  mountAmbientNetwork();
}
