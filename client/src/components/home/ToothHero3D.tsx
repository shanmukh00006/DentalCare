import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles } from 'lucide-react';

export const ToothHero3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webGLSupported, setWebGLSupported] = useState<boolean>(true);
  const [isInteracting, setIsInteracting] = useState<boolean>(false);

  useEffect(() => {
    try {
      // Check for WebGL capability and reduced motion preference
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        setWebGLSupported(false);
        return;
      }

      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGLSupported(false);
        return;
      }

      const container = containerRef.current;
      if (!container) return;

      let width = container.clientWidth || 340;
      let height = container.clientHeight || 340;

      // 1. Scene & Camera Setup
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0.5, 5.2);

      // 2. WebGL Renderer
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);

    // 3. Studio Lighting
    // Ambient soft fill
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    // Main Warm Key Light
    const keyLight = new THREE.DirectionalLight(0xfffbf0, 1.8);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    // Soft Cool Fill Light
    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 1.0);
    fillLight.position.set(-4, 3, -3);
    scene.add(fillLight);

    // Clinical Teal Rim Light (Signature clinic glow)
    const tealRim = new THREE.PointLight(0x0d9488, 3.5, 12);
    tealRim.position.set(0, -2, 2.5);
    scene.add(tealRim);

    // 4. Procedural 3D Molar Tooth Construction
    const toothGroup = new THREE.Group();

    // Enamel Dental Material (Ivory clearcoat shine)
    const enamelMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xfcfdfa,
      emissive: 0x071e22,
      emissiveIntensity: 0.05,
      roughness: 0.16,
      metalness: 0.05,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      reflectivity: 0.85,
    });

    // Crown Base: Smooth anatomical central core
    const crownCoreGeo = new THREE.CylinderGeometry(0.85, 0.72, 1.0, 32, 16);
    // Sculpt crown curvature
    const pos = crownCoreGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // Occlusal flaring and natural contour
      if (y > 0.2) {
        const factor = 1.0 + Math.sin(Math.atan2(z, x) * 2) * 0.12;
        pos.setX(i, x * factor);
        pos.setZ(i, z * factor);
      }
    }
    crownCoreGeo.computeVertexNormals();
    const crownCore = new THREE.Mesh(crownCoreGeo, enamelMaterial);
    crownCore.position.y = 0.2;
    toothGroup.add(crownCore);

    // 4 Anatomical Cusps (Mesiobuccal, Distobuccal, Mesiolingual, Distolingual)
    const cuspPositions = [
      { x: -0.42, y: 0.72, z: 0.42, r: 0.38, h: 0.45 },
      { x: 0.42, y: 0.72, z: 0.42, r: 0.38, h: 0.45 },
      { x: -0.42, y: 0.74, z: -0.42, r: 0.36, h: 0.48 },
      { x: 0.42, y: 0.74, z: -0.42, r: 0.36, h: 0.48 },
    ];

    cuspPositions.forEach((cp) => {
      const cuspGeo = new THREE.SphereGeometry(cp.r, 24, 20);
      cuspGeo.scale(1, 1.25, 1);
      const cusp = new THREE.Mesh(cuspGeo, enamelMaterial);
      cusp.position.set(cp.x, cp.y, cp.z);
      toothGroup.add(cusp);
    });

    // Central Occlusal Fossa Cap
    const fossaGeo = new THREE.TorusGeometry(0.38, 0.16, 16, 32);
    fossaGeo.rotateX(Math.PI / 2);
    const fossa = new THREE.Mesh(fossaGeo, enamelMaterial);
    fossa.position.y = 0.68;
    toothGroup.add(fossa);

    // Bifurcated Roots (Tapered Twin Roots)
    const rootGeo = new THREE.ConeGeometry(0.34, 1.45, 24, 16);
    rootGeo.rotateX(Math.PI); // Point downwards
    const rootMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5f3ea,
      roughness: 0.32,
      clearcoat: 0.4,
    });

    // Mesial Root
    const mesialRoot = new THREE.Mesh(rootGeo, rootMat);
    mesialRoot.position.set(-0.35, -0.85, 0.05);
    mesialRoot.rotation.z = -0.12;
    toothGroup.add(mesialRoot);

    // Distal Root
    const distalRoot = new THREE.Mesh(rootGeo, rootMat);
    distalRoot.position.set(0.35, -0.85, -0.05);
    distalRoot.rotation.z = 0.12;
    toothGroup.add(distalRoot);

    // Scale tooth nicely in frame
    toothGroup.scale.set(1.4, 1.4, 1.4);
    toothGroup.position.y = 0.15;
    scene.add(toothGroup);

    // 5. Delicate Sparkling Twinkle Particles
    const particleCount = 45;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const radius = 1.3 + Math.random() * 0.9;
      particlePositions[i * 3] = Math.cos(theta) * radius;
      particlePositions[i * 3 + 1] = (Math.random() - 0.3) * 2.2;
      particlePositions[i * 3 + 2] = Math.sin(theta) * radius;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0x14b8a6,
      size: 0.075,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 6. Interactive Drag & Pointer Rotation
    let isPointerDown = false;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let targetRotationX = 0.1;
    let targetRotationY = 0;
    let currentRotationX = 0.1;
    let currentRotationY = 0;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      isPointerDown = true;
      setIsInteracting(true);
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      prevPointerX = clientX;
      prevPointerY = clientY;
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isPointerDown) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const deltaX = clientX - prevPointerX;
      const deltaY = clientY - prevPointerY;

      targetRotationY += deltaX * 0.012;
      targetRotationX += deltaY * 0.012;
      // Clamp vertical tilt
      targetRotationX = Math.max(-0.6, Math.min(0.6, targetRotationX));

      prevPointerX = clientX;
      prevPointerY = clientY;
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

    // 7. Visibility Observer (Pause loop when offscreen)
    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.1 }
    );
    observer.observe(container);

    // 8. Animation & Render Loop
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Smooth dampening towards target rotation
      currentRotationX += (targetRotationX - currentRotationX) * 0.08;
      currentRotationY += (targetRotationY - currentRotationY) * 0.08;

      // When not dragging, apply gentle idle rotation & floating vertical bob
      if (!isPointerDown) {
        targetRotationY += 0.005; // Gentle continuous turn
      }

      toothGroup.rotation.x = currentRotationX;
      toothGroup.rotation.y = currentRotationY;
      toothGroup.position.y = 0.15 + Math.sin(elapsed * 1.5) * 0.08;

      // Slowly rotate sparkle particles
      particles.rotation.y = elapsed * 0.12;

      renderer.render(scene, camera);
    };

    animate();

    // 9. Resize Handling
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 340;
      height = container.clientHeight || 340;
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
      renderer.dispose();
    };
    } catch (err) {
      console.warn('WebGL initialization failed, falling back to 2D view:', err);
      setWebGLSupported(false);
    }
  }, []);

  if (!webGLSupported) {
    // Elegant SVG fallback with soft shimmer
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
    <div className="relative w-full aspect-square max-w-[360px] mx-auto flex items-center justify-center select-none">
      {/* Background Soft Glow Aura */}
      <div className="absolute inset-0 bg-gradient-to-tr from-teal-500/10 via-teal-300/15 to-transparent rounded-full blur-2xl pointer-events-none"></div>

      {/* 3D Canvas Container */}
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none z-10"
        title="Interactive 3D Molar — Drag to rotate"
      />

      {/* Subtle Hint Pill */}
      <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none transition-opacity duration-300 ${
        isInteracting ? 'opacity-0' : 'opacity-80 hover:opacity-100'
      }`}>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold shadow-md border border-white/10">
          <Sparkles className="w-3 h-3 text-teal-400" />
          <span>Interactive 3D • Drag to inspect</span>
        </span>
      </div>
    </div>
  );
};
