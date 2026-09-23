import React, { useRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import Tape from './Tape';
import Pushpin from './Pushpin';
import { computeStatevector, getBlochVector } from '../utils/quantumState';

/**
 * Creates and manages a 3D Three.js Bloch Sphere inside a container element.
 * - Translucent spherical surface with latitude & longitude rings
 * - X, Y, Z coordinate axes with scientific labels
 * - Data-driven state vector with directional arrow cone, state point, and glow
 * - Interactive pointer drag-to-rotate (mouse + touch) and subtle idle rotation
 */
function createBlochSphereScene(container, isFirstQubit) {
  const width = container.clientWidth || 140;
  const height = container.clientHeight || 140;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  camera.position.set(2.4, 1.8, 3.4);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(3, 5, 4);
  scene.add(dirLight);

  // Root group for user rotation
  const sphereGroup = new THREE.Group();
  scene.add(sphereGroup);

  const sphereRadius = 1.0;
  const baseColor = isFirstQubit ? 0x8b5cf6 : 0x0284c7; // Purple for q[0], Blue for q[1]

  // 1. Translucent Shaded Sphere
  const sphereGeo = new THREE.SphereGeometry(sphereRadius, 32, 24);
  const sphereMat = new THREE.MeshPhongMaterial({
    color: baseColor,
    transparent: true,
    opacity: 0.22,
    shininess: 40,
    depthWrite: false,
  });
  const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
  sphereGroup.add(sphereMesh);

  // 2. Wireframe / Rings
  const equatorGeo = new THREE.BufferGeometry();
  const equatorPts = [];
  for (let i = 0; i <= 64; i++) {
    const theta = (i / 64) * Math.PI * 2;
    equatorPts.push(new THREE.Vector3(Math.cos(theta) * sphereRadius, 0, Math.sin(theta) * sphereRadius));
  }
  equatorGeo.setFromPoints(equatorPts);
  const ringMat = new THREE.LineBasicMaterial({ color: isFirstQubit ? 0x7c3aed : 0x0369a1, transparent: true, opacity: 0.5 });
  const equatorLine = new THREE.Line(equatorGeo, ringMat);
  sphereGroup.add(equatorLine);

  // Meridian 1 (XY plane)
  const meridianGeo1 = new THREE.BufferGeometry();
  const meridianPts1 = [];
  for (let i = 0; i <= 64; i++) {
    const theta = (i / 64) * Math.PI * 2;
    meridianPts1.push(new THREE.Vector3(Math.cos(theta) * sphereRadius, Math.sin(theta) * sphereRadius, 0));
  }
  meridianGeo1.setFromPoints(meridianPts1);
  const meridianLine1 = new THREE.Line(meridianGeo1, new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.35 }));
  sphereGroup.add(meridianLine1);

  // Meridian 2 (YZ plane)
  const meridianGeo2 = new THREE.BufferGeometry();
  const meridianPts2 = [];
  for (let i = 0; i <= 64; i++) {
    const theta = (i / 64) * Math.PI * 2;
    meridianPts2.push(new THREE.Vector3(0, Math.sin(theta) * sphereRadius, Math.cos(theta) * sphereRadius));
  }
  meridianGeo2.setFromPoints(meridianPts2);
  const meridianLine2 = new THREE.Line(meridianGeo2, new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.3 }));
  sphereGroup.add(meridianLine2);

  // 3. Coordinate Axes with Arrows (Z = up/down, X = left/right, Y = front/back)
  const axisMat = new THREE.LineBasicMaterial({ color: 0x1e293b, linewidth: 1.5 });

  // Z Axis (vertical)
  const zGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, -sphereRadius * 1.25, 0),
    new THREE.Vector3(0, sphereRadius * 1.25, 0),
  ]);
  sphereGroup.add(new THREE.Line(zGeo, axisMat));

  // X Axis
  const xGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-sphereRadius * 1.25, 0, 0),
    new THREE.Vector3(sphereRadius * 1.25, 0, 0),
  ]);
  sphereGroup.add(new THREE.Line(xGeo, axisMat));

  // Y Axis
  const yGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, -sphereRadius * 1.25),
    new THREE.Vector3(0, 0, sphereRadius * 1.25),
  ]);
  sphereGroup.add(new THREE.Line(yGeo, new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.6 })));

  // 4. Data-Driven State Vector Elements
  // Line from origin to tip
  const vectorGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, sphereRadius, 0),
  ]);
  const vectorMat = new THREE.LineBasicMaterial({ color: 0x0f172a, linewidth: 3 });
  const vectorLine = new THREE.Line(vectorGeo, vectorMat);
  sphereGroup.add(vectorLine);

  // Arrowhead cone
  const coneGeo = new THREE.ConeGeometry(0.12, 0.28, 16);
  const coneMat = new THREE.MeshPhongMaterial({ color: 0x0f172a });
  const coneMesh = new THREE.Mesh(coneGeo, coneMat);
  sphereGroup.add(coneMesh);

  // State Tip Point
  const pointGeo = new THREE.SphereGeometry(0.1, 16, 16);
  const pointMat = new THREE.MeshBasicMaterial({ color: isFirstQubit ? 0xa855f7 : 0x0ea5e9 });
  const pointMesh = new THREE.Mesh(pointGeo, pointMat);
  sphereGroup.add(pointMesh);

  // Mixed State Indicator (for entangled states where |r| < 0.15)
  const mixedGeo = new THREE.SphereGeometry(0.16, 16, 16);
  const mixedMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.8 });
  const mixedMesh = new THREE.Mesh(mixedGeo, mixedMat);
  mixedMesh.visible = false;
  sphereGroup.add(mixedMesh);

  // Update Vector Function
  function updateVector(rx, ry, rz) {
    const mag = Math.hypot(rx, ry, rz);
    const isMixed = mag < 0.15;

    mixedMesh.visible = isMixed;

    if (isMixed) {
      // Mixed state collapses near center
      vectorLine.visible = false;
      coneMesh.visible = false;
      pointMesh.visible = false;
      mixedMesh.position.set(0, 0, 0);
      return;
    }

    vectorLine.visible = true;
    coneMesh.visible = true;
    pointMesh.visible = true;

    // Three.js coordinates: Y is up (rz), X is right (rx), Z is depth (ry)
    const targetX = rx * sphereRadius;
    const targetY = rz * sphereRadius;
    const targetZ = ry * sphereRadius;
    const targetVec = new THREE.Vector3(targetX, targetY, targetZ);

    // Update line endpoints
    vectorGeo.setFromPoints([new THREE.Vector3(0, 0, 0), targetVec]);
    vectorGeo.attributes.position.needsUpdate = true;

    // Position state point
    pointMesh.position.copy(targetVec);

    // Orient cone along vector direction
    const conePos = targetVec.clone().multiplyScalar(0.9);
    coneMesh.position.copy(conePos);

    const up = new THREE.Vector3(0, 1, 0);
    const dir = targetVec.clone().normalize();
    coneMesh.quaternion.setFromUnitVectors(up, dir);
  }

  // Pointer Interaction (Orbit drag + Zoom)
  let isPointerDown = false;
  let prevPointerX = 0;
  let prevPointerY = 0;
  let rotSpeedX = 0;
  let rotSpeedY = 0;

  const onPointerDown = (e) => {
    isPointerDown = true;
    prevPointerX = e.clientX;
    prevPointerY = e.clientY;
    container.style.cursor = 'grabbing';
  };

  const onPointerMove = (e) => {
    if (!isPointerDown) return;
    const dx = e.clientX - prevPointerX;
    const dy = e.clientY - prevPointerY;
    prevPointerX = e.clientX;
    prevPointerY = e.clientY;

    rotSpeedY = dx * 0.008;
    rotSpeedX = dy * 0.008;
    sphereGroup.rotation.y += rotSpeedY;
    sphereGroup.rotation.x += rotSpeedX;
  };

  const onPointerUp = () => {
    isPointerDown = false;
    container.style.cursor = 'grab';
  };

  // Subtle zoom with wheel (clamped to prevent breaking layout)
  const onWheel = (e) => {
    e.preventDefault();
    camera.position.z = Math.min(Math.max(2.8, camera.position.z + e.deltaY * 0.002), 4.8);
  };

  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  container.addEventListener('wheel', onWheel, { passive: false });
  container.style.cursor = 'grab';

  // Animation Loop
  let reqId;
  const animate = () => {
    reqId = requestAnimationFrame(animate);

    // Inertia and subtle idle rotation
    if (!isPointerDown) {
      rotSpeedY *= 0.94;
      rotSpeedX *= 0.94;
      sphereGroup.rotation.y += rotSpeedY + 0.003;
      sphereGroup.rotation.x += rotSpeedX;
    }

    renderer.render(scene, camera);
  };
  animate();

  const handleResize = () => {
    const w = container.clientWidth || 140;
    const h = container.clientHeight || 140;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  return {
    updateVector,
    destroy: () => {
      cancelAnimationFrame(reqId);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      sphereGeo.dispose();
      sphereMat.dispose();
      equatorGeo.dispose();
      meridianGeo1.dispose();
      meridianGeo2.dispose();
      vectorGeo.dispose();
      coneGeo.dispose();
      pointGeo.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}

/**
 * BlochSphere Component — Real 3D Three.js implementation.
 * - Two interactive 3D spheres (q[0] and q[1])
 * - Data-driven by current circuit statevector / reduced density matrix
 * - Drag to rotate in 3D, wheel to zoom slightly
 * - Card styling: "1. BLOCH SPHERE", "PER-QUBIT" badge, handwritten "Check phase!" note
 */
export default function BlochSphere({ circuit = [] }) {
  const mountRef0 = useRef(null);
  const mountRef1 = useRef(null);
  const sceneRef0 = useRef(null);
  const sceneRef1 = useRef(null);

  const blochVectors = useMemo(() => {
    if (circuit.length === 0) {
      return [[0, 0, 1], [0, 0, 1]];
    }
    const sv = computeStatevector(circuit);
    return [getBlochVector(sv, 0), getBlochVector(sv, 1)];
  }, [circuit]);

  // Mount 3D Three.js scenes
  useEffect(() => {
    if (mountRef0.current && !sceneRef0.current) {
      sceneRef0.current = createBlochSphereScene(mountRef0.current, true);
    }
    if (mountRef1.current && !sceneRef1.current) {
      sceneRef1.current = createBlochSphereScene(mountRef1.current, false);
    }

    return () => {
      if (sceneRef0.current) {
        sceneRef0.current.destroy();
        sceneRef0.current = null;
      }
      if (sceneRef1.current) {
        sceneRef1.current.destroy();
        sceneRef1.current = null;
      }
    };
  }, []);

  // Update 3D vectors whenever circuit state changes
  useEffect(() => {
    if (sceneRef0.current && blochVectors[0]) {
      const [rx, ry, rz] = blochVectors[0];
      sceneRef0.current.updateVector(rx, ry, rz);
    }
    if (sceneRef1.current && blochVectors[1]) {
      const [rx, ry, rz] = blochVectors[1];
      sceneRef1.current.updateVector(rx, ry, rz);
    }
  }, [blochVectors]);

  return (
    <div className="relative bg-[#fbf8ed] rounded-xl p-3 sm:p-3.5 border-2 border-amber-900/20 shadow-md text-slate-800 flex flex-col justify-between overflow-hidden">
      {/* Tape on top */}
      <Tape position="top" angle="-rotate-1" color="#fef08a" className="-top-2 left-8 w-16" />
      <Pushpin color="gold" className="absolute -top-2 right-6 z-10" />

      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-amber-900/10 pb-1.5 mb-1 z-10">
        <div className="flex items-center gap-1.5">
          <span className="font-hand text-xs font-bold text-amber-900">1.</span>
          <h4 className="font-hand text-sm sm:text-base font-extrabold tracking-wider text-slate-900 uppercase">
            BLOCH SPHERE
          </h4>
        </div>
        <span className="font-mono text-[9px] font-bold text-amber-900/70 bg-amber-100/70 px-1.5 py-0.5 rounded border border-amber-300/40">
          PER-QUBIT
        </span>
      </div>

      {/* Real 3D Interactive Scene Container */}
      <div className="relative my-auto flex items-center justify-around py-1">
        {/* Sphere 1: q[0] */}
        <div className="flex flex-col items-center">
          <div
            ref={mountRef0}
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-lg touch-none"
            title="q[0] Bloch Sphere — Drag to rotate in 3D"
          />
          <div className="flex items-center gap-1 mt-0.5">
            <span className="font-hand text-xs font-bold text-slate-900">q[0]</span>
            <span className="font-mono text-[9px] text-purple-700">|ψ₀⟩</span>
          </div>
        </div>

        {/* Sphere 2: q[1] */}
        <div className="flex flex-col items-center">
          <div
            ref={mountRef1}
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-lg touch-none"
            title="q[1] Bloch Sphere — Drag to rotate in 3D"
          />
          <div className="flex items-center gap-1 mt-0.5">
            <span className="font-hand text-xs font-bold text-slate-900">q[1]</span>
            <span className="font-mono text-[9px] text-sky-700">|ψ₁⟩</span>
          </div>
        </div>

        {/* Handwritten Annotation: Check phase! arrow */}
        <div className="absolute -top-1 right-2 pointer-events-none hidden sm:flex items-center gap-1 z-10">
          <span className="font-hand text-[10px] font-bold text-slate-600 -rotate-6">Check phase!</span>
          <svg className="w-4 h-3 text-slate-500 -rotate-45" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 12 C 10 8, 16 6, 20 4 M 14 4 L 20 4 L 20 10" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* Footer description & drag hint */}
      <div className="mt-1 pt-1 border-t border-amber-900/10 flex items-center justify-between text-[9.5px] font-hand text-slate-500 z-10">
        <span>Drag sphere to rotate 3D view</span>
        <span className="font-mono text-[8px] text-slate-400">REAL 3D // THREE.JS</span>
      </div>
    </div>
  );
}
