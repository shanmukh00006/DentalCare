import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles } from 'lucide-react';

/**
 * Superellipse molar cross-section contour (rounded rectangular anatomical footprint)
 */
function molarContour(theta: number): { nx: number; nz: number } {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const p = 2.7; // Smooth rounded-square anatomical molar cross-section
  const denom = Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), 1 / p) || 1;
  const lobeMod = 1 + 0.032 * Math.cos(4 * theta);
  return {
    nx: (c / denom) * lobeMod * 1.05,
    nz: (s / denom) * lobeMod * 0.90,
  };
}

/**
 * Anatomical occlusal table elevation y(x, z) with 4 natural rounded cusps,
 * marginal ridges, central fossa pit, and cruciform developmental grooves.
 */
function occlusalHeight(x: number, z: number, rNorm: number): number {
  const baseRimY = 0.72;

  const cusps = [
    { cx: -0.42, cz: 0.35, h: 0.34, sx: 0.31, sz: 0.28 },
    { cx: 0.40, cz: 0.35, h: 0.31, sx: 0.30, sz: 0.28 },
    { cx: -0.39, cz: -0.34, h: 0.33, sx: 0.30, sz: 0.27 },
    { cx: 0.41, cz: -0.34, h: 0.30, sx: 0.29, sz: 0.27 },
  ];

  let cuspLift = 0;
  for (const cp of cusps) {
    const dx = (x - cp.cx) / cp.sx;
    const dz = (z - cp.cz) / cp.sz;
    cuspLift += cp.h * Math.exp(-(dx * dx + dz * dz) * 1.5);
  }

  // Central fossa pit & cruciform developmental grooves
  const centralPit = 0.17 * Math.exp(-(x * x + z * z) / 0.105);
  const grooveMD = 0.095 * Math.exp(-(z * z) / 0.014) * Math.exp(-(x * x) / 0.44);
  const grooveBL = 0.085 * Math.exp(-(x * x) / 0.014) * Math.exp(-(z * z) / 0.36);

  const rimTaper = 1 - Math.pow(Math.min(1, rNorm), 4.0) * 0.65;
  return baseRimY + (cuspLift - centralPit - grooveMD - grooveBL) * rimTaper;
}

/**
 * Build one completely closed, seamless sculpted human molar crown & furcation trunk mesh
 * (smoothly narrows from cervical CEJ down into closed furcation saddle with zero hard seams).
 */
function buildSeamlessMolarCrownGeometry(
  radialSegs = 80,
  bottomRings = 12,
  sideRings = 28,
  topRings = 18
): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const pushVertex = (x: number, y: number, z: number) => {
    positions.push(x, y, z);
    // Subtle anatomical enamel shading: warm creamy ivory near CEJ neck -> bright pearl enamel on crown -> faint cool depth in central grooves
    const hT = Math.max(0, Math.min(1, (y + 0.32) / 1.12));
    const grooveShadow = y > 0.68 ? Math.max(0.92, Math.min(1, 0.93 + (y - 0.68) * 0.26)) : 1.0;
    const r = (0.94 + hT * 0.06) * grooveShadow;
    const g = (0.92 + hT * 0.08) * grooveShadow;
    const b = (0.88 + hT * 0.12) * grooveShadow;
    colors.push(r, g, b);
  };

  // 1. Closed furcation base curving smoothly outward to cervical CEJ neck (y = -0.44 .. -0.18)
  for (let ib = 0; ib < bottomRings; ib++) {
    const t = ib / bottomRings; // 0 (center furcation apex) -> 1 (CEJ neck)
    const rScale = 0.72 * Math.sin(t * (Math.PI / 2));
    const y = -0.44 + 0.26 * Math.pow(t, 0.8);

    for (let ix = 0; ix <= radialSegs; ix++) {
      const theta = (ix / radialSegs) * Math.PI * 2;
      const { nx, nz } = molarContour(theta);
      pushVertex(nx * rScale, y, nz * rScale);
    }
  }

  // 2. Crown wall from cervical CEJ neck (v=0) up to occlusal rim (v=1)
  for (let iy = 0; iy <= sideRings; iy++) {
    const v = iy / sideRings;
    const y = -0.18 + v * 0.90; // [-0.18 .. +0.72]

    // Anatomical buccal/lingual contour: narrow CEJ -> height-of-contour bulge -> gentle occlusal taper
    const profileR =
      v < 0.45
        ? 0.72 + 0.26 * Math.sin((v / 0.45) * (Math.PI / 2))
        : 0.98 - 0.14 * Math.pow((v - 0.45) / 0.55, 1.45);

    for (let ix = 0; ix <= radialSegs; ix++) {
      const theta = (ix / radialSegs) * Math.PI * 2;
      const { nx, nz } = molarContour(theta);
      const x = nx * profileR;
      const z = nz * profileR;
      const rimElevation =
        v > 0.78
          ? ((v - 0.78) / 0.22) * (occlusalHeight(x, z, 1.0) - 0.72)
          : 0;

      pushVertex(x, y + rimElevation, z);
    }
  }

  // 3. Continuous occlusal top surface shrinking radially inward to central fossa pit
  for (let ir = 1; ir <= topRings; ir++) {
    const t = ir / topRings;
    const rNorm = 1 - t;
    const radiusScale = 0.84 * rNorm;

    for (let ix = 0; ix <= radialSegs; ix++) {
      const theta = (ix / radialSegs) * Math.PI * 2;
      const { nx, nz } = molarContour(theta);
      const x = nx * radiusScale;
      const z = nz * radiusScale;
      const y = occlusalHeight(x, z, rNorm);
      pushVertex(x, y, z);
    }
  }

  const totalRings = bottomRings + sideRings + topRings;
  const stride = radialSegs + 1;
  for (let ring = 0; ring < totalRings; ring++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = ring * stride + ix;
      const b = ring * stride + ix + 1;
      const c = (ring + 1) * stride + ix;
      const d = (ring + 1) * stride + ix + 1;

      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Build a gracefully curved, anatomically flattened molar root with a smooth rounded apex
 */
function buildCurvedRootGeometry(
  curvePoints: THREE.Vector3[],
  baseRx = 0.34,
  baseRz = 0.44,
  lengthSegs = 34,
  radialSegs = 30
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(curvePoints);
  const frames = curve.computeFrenetFrames(lengthSegs, false);

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= lengthSegs; i++) {
    const t = i / lengthSegs;
    const pt = curve.getPointAt(t);

    // Organic root taper ending in a smooth rounded anatomical apex
    const bodyTaper = 1 - 0.64 * Math.pow(t, 1.1);
    const tipRound = t > 0.86 ? Math.sqrt(Math.max(0.001, 1 - Math.pow((t - 0.86) / 0.14, 2))) : 1;
    const rx = baseRx * bodyTaper * tipRound;
    const rz = baseRz * bodyTaper * tipRound;

    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Subtle warm ivory cementum gradient along root length
    const shadeR = 0.95 - t * 0.05;
    const shadeG = 0.92 - t * 0.06;
    const shadeB = 0.86 - t * 0.08;

    for (let j = 0; j <= radialSegs; j++) {
      const phi = (j / radialSegs) * Math.PI * 2;
      const groove = 1 - 0.08 * Math.pow(Math.cos(phi), 4);
      const localX = Math.cos(phi) * rx * groove;
      const localZ = Math.sin(phi) * rz * groove;

      positions.push(
        pt.x + N.x * localX + B.x * localZ,
        pt.y + N.y * localX + B.y * localZ,
        pt.z + N.z * localX + B.z * localZ
      );
      colors.push(shadeR, shadeG, shadeB);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = i * stride + j + 1;
      const c = (i + 1) * stride + j;
      const d = (i + 1) * stride + j + 1;

      indices.push(a, c, d);
      indices.push(a, d, b);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Create a smooth radial gradient sprite texture for subtle clinical sparkles
 */
function createSoftSparkleTexture(): THREE.CanvasTexture | null {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.25, 'rgba(94, 234, 212, 0.85)');
  grad.addColorStop(0.6, 'rgba(20, 184, 166, 0.25)');
  grad.addColorStop(1, 'rgba(20, 184, 166, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const ToothHero3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webGLSupported, setWebGLSupported] = useState<boolean>(true);
  const [isInteracting, setIsInteracting] = useState<boolean>(false);

  useEffect(() => {
    try {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        setWebGLSupported(false);
        return;
      }

      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGLSupported(false);
        return;
      }

      const container = containerRef.current;
      if (!container) return;

      let width = container.clientWidth || 350;
      let height = container.clientHeight || 350;

      // 1. Scene, Camera & ACES Filmic Renderer
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
      camera.position.set(0, 0.3, 6.4);

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.appendChild(renderer.domElement);

      // 2. Procedural Clinical Studio Softbox Environment
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0xcbd5e1);

      const softboxGeo = new THREE.PlaneGeometry(8, 8);
      const warmPanel = new THREE.Mesh(softboxGeo, new THREE.MeshBasicMaterial({ color: 0xfffdf5, side: THREE.DoubleSide }));
      warmPanel.position.set(3.5, 5.5, 4);
      warmPanel.lookAt(0, 0, 0);
      envScene.add(warmPanel);

      const coolPanel = new THREE.Mesh(softboxGeo, new THREE.MeshBasicMaterial({ color: 0xbae6fd, side: THREE.DoubleSide }));
      coolPanel.position.set(-5.5, 1.5, 2);
      coolPanel.lookAt(0, 0, 0);
      envScene.add(coolPanel);

      const tealStrip = new THREE.Mesh(new THREE.PlaneGeometry(10, 3), new THREE.MeshBasicMaterial({ color: 0x2dd4bf, side: THREE.DoubleSide }));
      tealStrip.position.set(0, -4.5, 3);
      tealStrip.lookAt(0, 0, 0);
      envScene.add(tealStrip);

      const envRenderTarget = pmremGenerator.fromScene(envScene, 0.04);
      scene.environment = envRenderTarget.texture;
      pmremGenerator.dispose();
      softboxGeo.dispose();

      // 3. Sculpted Studio Lighting for Crisp Cusp & Groove Contrast
      const ambientLight = new THREE.AmbientLight(0xf1f5f9, 0.42);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.45);
      keyLight.position.set(4.5, 6, 5);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.85);
      fillLight.position.set(-5, 2, 3);
      scene.add(fillLight);

      const backRim = new THREE.DirectionalLight(0x5eead4, 0.9);
      backRim.position.set(0, 3, -5);
      scene.add(backRim);

      const tealUnderGlow = new THREE.PointLight(0x0d9488, 2.0, 9);
      tealUnderGlow.position.set(0, -2.0, 2.5);
      scene.add(tealUnderGlow);

      // 4. Anatomical 3D Human Molar Tooth Construction
      const toothGroup = new THREE.Group();

      const enamelMaterial = new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.14,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        ior: 1.62,
        reflectivity: 0.92,
        sheen: 0.28,
        sheenRoughness: 0.3,
        sheenColor: new THREE.Color(0xccfbf1),
        envMapIntensity: 1.1,
      });

      const rootMaterial = new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.28,
        metalness: 0.0,
        clearcoat: 0.45,
        clearcoatRoughness: 0.22,
        ior: 1.54,
        envMapIntensity: 0.85,
      });

      // Seamless Crown + Closed Furcation Trunk
      const crownGeom = buildSeamlessMolarCrownGeometry(80, 12, 28, 18);
      const crownMesh = new THREE.Mesh(crownGeom, enamelMaterial);
      toothGroup.add(crownMesh);

      // Mesial Curved Anatomical Root emerging seamlessly from inside closed crown trunk
      const mesialRootGeom = buildCurvedRootGeometry([
        new THREE.Vector3(-0.32, -0.05, 0.0),
        new THREE.Vector3(-0.41, -0.62, 0.02),
        new THREE.Vector3(-0.38, -1.12, 0.02),
        new THREE.Vector3(-0.24, -1.48, 0.01),
      ], 0.35, 0.43);
      const mesialRootMesh = new THREE.Mesh(mesialRootGeom, rootMaterial);
      toothGroup.add(mesialRootMesh);

      // Distal Curved Anatomical Root
      const distalRootGeom = buildCurvedRootGeometry([
        new THREE.Vector3(0.32, -0.05, 0.0),
        new THREE.Vector3(0.41, -0.62, -0.02),
        new THREE.Vector3(0.45, -1.10, -0.02),
        new THREE.Vector3(0.52, -1.44, -0.01),
      ], 0.33, 0.41);
      const distalRootMesh = new THREE.Mesh(distalRootGeom, rootMaterial);
      toothGroup.add(distalRootMesh);

      // Center cleanly above bottom hint pill
      toothGroup.scale.set(1.12, 1.12, 1.12);
      toothGroup.position.y = 0.38;
      scene.add(toothGroup);

      // Delicate translucent clinical orbital halo ring
      const haloGeo = new THREE.TorusGeometry(1.42, 0.011, 16, 96);
      haloGeo.rotateX(Math.PI / 2);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0x14b8a6,
        transparent: true,
        opacity: 0.32,
      });
      const haloRing = new THREE.Mesh(haloGeo, haloMat);
      haloRing.position.y = -1.35;
      scene.add(haloRing);

      // 5. Soft Circular Sparkle Dust Particles
      const particleCount = 30;
      const particleGeo = new THREE.BufferGeometry();
      const particlePositions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        const theta = (i / particleCount) * Math.PI * 2 + Math.random() * 0.4;
        const radius = 1.35 + Math.random() * 0.85;
        particlePositions[i * 3] = Math.cos(theta) * radius;
        particlePositions[i * 3 + 1] = (Math.random() - 0.25) * 2.1;
        particlePositions[i * 3 + 2] = Math.sin(theta) * radius;
      }
      particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

      const sparkleTex = createSoftSparkleTexture();
      const particleMat = new THREE.PointsMaterial({
        color: 0xffffff,
        map: sparkleTex || undefined,
        size: 0.13,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      // 6. Silky-Smooth Pointer & Touch Orbit with Momentum Inertia
      let isPointerDown = false;
      let prevX = 0;
      let prevY = 0;
      const restTiltX = 0.26;
      let targetRotX = restTiltX;
      let targetRotY = -0.35;
      let currentRotX = restTiltX;
      let currentRotY = -0.35;
      let velocityX = 0;
      let velocityY = 0;

      const handlePointerDown = (e: MouseEvent | TouchEvent) => {
        isPointerDown = true;
        setIsInteracting(true);
        velocityX = 0;
        velocityY = 0;
        const cx = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const cy = 'touches' in e ? e.touches[0].clientY : e.clientY;
        prevX = cx;
        prevY = cy;
      };

      const handlePointerMove = (e: MouseEvent | TouchEvent) => {
        if (!isPointerDown) return;
        const cx = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const cy = 'touches' in e ? e.touches[0].clientY : e.clientY;
        const dx = cx - prevX;
        const dy = cy - prevY;

        velocityY = dx * 0.0085;
        velocityX = dy * 0.007;

        targetRotY += velocityY;
        targetRotX = Math.max(-0.55, Math.min(0.85, targetRotX + velocityX));

        prevX = cx;
        prevY = cy;
      };

      const handlePointerUp = () => {
        isPointerDown = false;
        setIsInteracting(false);
      };

      const domElement = renderer.domElement;
      domElement.addEventListener('mousedown', handlePointerDown);
      window.addEventListener('mousemove', handlePointerMove);
      window.addEventListener('mouseup', handlePointerUp);
      domElement.addEventListener('touchstart', handlePointerDown, { passive: true });
      window.addEventListener('touchmove', handlePointerMove, { passive: true });
      window.addEventListener('touchend', handlePointerUp);

      // 7. Visibility & Animation Loop (Frame-rate independent exponential smoothing)
      let isVisible = true;
      const observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
        },
        { threshold: 0.05 }
      );
      observer.observe(container);

      let animId = 0;
      let lastTime = performance.now();

      const animate = (now: number) => {
        animId = requestAnimationFrame(animate);
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        if (!isVisible) return;

        const elapsed = now * 0.001;

        if (!isPointerDown) {
          targetRotY += velocityY + 0.36 * dt;
          targetRotX = Math.max(-0.55, Math.min(0.85, targetRotX + velocityX));
          velocityX *= Math.pow(0.04, dt);
          velocityY *= Math.pow(0.04, dt);
          targetRotX += (restTiltX - targetRotX) * (1 - Math.exp(-0.9 * dt));
        }

        const smoothFactor = 1 - Math.exp(-10 * dt);
        currentRotX += (targetRotX - currentRotX) * smoothFactor;
        currentRotY += (targetRotY - currentRotY) * smoothFactor;

        toothGroup.rotation.x = currentRotX;
        toothGroup.rotation.y = currentRotY;
        toothGroup.position.y = 0.38 + Math.sin(elapsed * 1.4) * 0.055;

        haloRing.rotation.z = Math.sin(elapsed * 0.8) * 0.03;
        haloRing.scale.setScalar(1 + Math.sin(elapsed * 1.4) * 0.022);
        particles.rotation.y = elapsed * 0.14;

        renderer.render(scene, camera);
      };

      animId = requestAnimationFrame(animate);

      // 8. Responsive Resize Handling
      const handleResize = () => {
        if (!container) return;
        width = container.clientWidth || 350;
        height = container.clientHeight || 350;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        cancelAnimationFrame(animId);
        observer.disconnect();
        window.removeEventListener('resize', handleResize);
        domElement.removeEventListener('mousedown', handlePointerDown);
        window.removeEventListener('mousemove', handlePointerMove);
        window.removeEventListener('mouseup', handlePointerUp);
        domElement.removeEventListener('touchstart', handlePointerDown);
        window.removeEventListener('touchmove', handlePointerMove);
        window.removeEventListener('touchend', handlePointerUp);
        if (domElement.parentElement) {
          domElement.parentElement.removeChild(domElement);
        }
        crownGeom.dispose();
        mesialRootGeom.dispose();
        distalRootGeom.dispose();
        haloGeo.dispose();
        particleGeo.dispose();
        enamelMaterial.dispose();
        rootMaterial.dispose();
        haloMat.dispose();
        particleMat.dispose();
        sparkleTex?.dispose();
        envRenderTarget.dispose();
        renderer.dispose();
      };
    } catch (err) {
      console.warn('WebGL initialization failed, falling back to 2D view:', err);
      setWebGLSupported(false);
    }
  }, []);

  if (!webGLSupported) {
    return (
      <div className="relative w-full aspect-square max-w-[340px] mx-auto flex flex-col items-center justify-center p-8 bg-gradient-to-tr from-teal-50 via-white to-slate-50 rounded-3xl border border-teal-200/60 shadow-lg">
        <div className="w-24 h-24 rounded-3xl bg-[#0F2942] text-teal-300 flex items-center justify-center shadow-md border border-teal-500/30">
          <svg className="w-14 h-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2C8.5 2 6 4.5 6 8c0 3 1.5 5 2 7.5.5 2.5 1 5.5 2 6.5.8.8 2 .8 2 0 0-1.5.5-3 1-4.5.5 1.5 1 3 1 4.5 0 .8 1.2.8 2 0 1-1 1.5-4 2-6.5.5-2.5 2-4.5 2-7.5 0-3.5-2.5-6-6-6Z" />
          </svg>
        </div>
        <div className="text-center mt-4">
          <h4 className="font-black text-[#0F2942] text-sm uppercase tracking-wide">VIJAY'S DENTAL CARE</h4>
          <p className="text-[11px] text-teal-700 font-bold mt-0.5">Comprehensive Dental Care & Orthodontics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-square max-w-[360px] mx-auto flex items-center justify-center select-none rounded-2xl bg-gradient-to-b from-slate-900/[0.06] via-teal-50/50 to-white">
      {/* Subtle Clinical Studio Halo Backdrop */}
      <div className="absolute inset-4 bg-gradient-to-tr from-teal-500/15 via-sky-200/25 to-teal-300/15 rounded-full blur-2xl pointer-events-none"></div>

      {/* 3D Canvas Container */}
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none z-10"
        title="Interactive 3D Anatomical Tooth — Drag smoothly to rotate"
      />

      {/* Subtle Hint Pill */}
      <div className={`absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none transition-opacity duration-300 ${
        isInteracting ? 'opacity-0' : 'opacity-90 hover:opacity-100'
      }`}>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold shadow-md border border-white/10">
          <Sparkles className="w-3 h-3 text-teal-400" />
          <span>Interactive 3D Molar • Drag to inspect</span>
        </span>
      </div>
    </div>
  );
};
