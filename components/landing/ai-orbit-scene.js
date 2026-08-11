"use client";

/* global document */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function createLabel(text, color) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "rgba(8, 13, 28, 0.72)";
  context.strokeStyle = color;
  context.lineWidth = 4;
  context.roundRect(22, 24, 340, 80, 24);
  context.fill();
  context.stroke();
  context.font = "600 34px Arial";
  context.fillStyle = "#f8fafc";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, 192, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.75, 0.58, 1);
  return sprite;
}

export function AiOrbitScene() {
  const mountRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 0.8, 8.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    const ambient = new THREE.AmbientLight(0xffffff, 1.6);
    scene.add(ambient);
    const key = new THREE.PointLight(0x7c3aed, 5, 16);
    key.position.set(3, 4, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0x06b6d4, 4, 18);
    rim.position.set(-5, -1, 4);
    scene.add(rim);

    const coreGeometry = new THREE.IcosahedronGeometry(1.15, 5);
    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x8b5cf6,
      metalness: 0.35,
      roughness: 0.18,
      transmission: 0.18,
      thickness: 0.6,
      clearcoat: 1,
      clearcoatRoughness: 0.18,
      emissive: 0x291257,
      emissiveIntensity: 0.35
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    group.add(core);

    const face = new THREE.Group();
    const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const eyeGeometry = new THREE.SphereGeometry(0.075, 18, 18);
    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    const rightEye = leftEye.clone();
    leftEye.position.set(-0.28, 0.18, 1.08);
    rightEye.position.set(0.28, 0.18, 1.08);
    face.add(leftEye, rightEye);
    const smileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.28, -0.18, 1.09),
      new THREE.Vector3(0, -0.32, 1.12),
      new THREE.Vector3(0.28, -0.18, 1.09)
    ]);
    const smile = new THREE.Mesh(
      new THREE.TubeGeometry(smileCurve, 24, 0.018, 8, false),
      new THREE.MeshBasicMaterial({ color: 0xa7f3d0 })
    );
    face.add(smile);
    group.add(face);

    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.42 });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.012, 16, 160), ringMaterial);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.01, 16, 160), ringMaterial.clone());
    ringB.material.opacity = 0.26;
    ringA.rotation.x = Math.PI / 2.45;
    ringB.rotation.x = Math.PI / 2.2;
    ringB.rotation.y = Math.PI / 5;
    group.add(ringA, ringB);

    const moduleData = [
      ["Tasks", 0xf97316],
      ["Habits", 0x22c55e],
      ["Goals", 0x60a5fa],
      ["Calendar", 0xfacc15],
      ["Search", 0x14b8a6],
      ["Analytics", 0xec4899]
    ];
    const modules = moduleData.map(([label, color], index) => {
      const pivot = new THREE.Group();
      pivot.rotation.y = (index / moduleData.length) * Math.PI * 2;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.5, 0.5),
        new THREE.MeshStandardMaterial({ color, metalness: 0.25, roughness: 0.28, emissive: color, emissiveIntensity: 0.16 })
      );
      mesh.position.x = 3.1;
      mesh.rotation.set(0.45, 0.7, 0.2);
      const sprite = createLabel(label, `#${color.toString(16).padStart(6, "0")}`);
      sprite.position.set(3.1, -0.72, 0);
      pivot.add(mesh, sprite);
      group.add(pivot);
      return { pivot, mesh, sprite, speed: 0.15 + index * 0.018 };
    });

    const particlesGeometry = new THREE.BufferGeometry();
    const particleCount = 140;
    const positions = new Float32Array(particleCount * 3);
    for (let index = 0; index < particleCount; index += 1) {
      const radius = 2.4 + Math.random() * 3.2;
      const angle = Math.random() * Math.PI * 2;
      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = (Math.random() - 0.5) * 4.4;
      positions[index * 3 + 2] = Math.sin(angle) * radius;
    }
    particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particlesGeometry,
      new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.025, transparent: true, opacity: 0.72 })
    );
    group.add(particles);

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event) => {
      const rect = mount.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = -(((event.clientY - rect.top) / rect.height - 0.5) * 2);
    };
    mount.addEventListener("pointermove", onPointerMove);

    const onResize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener("resize", onResize);

    let frameId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const elapsed = clock.getElapsedTime();
      core.rotation.x = elapsed * 0.22;
      core.rotation.y = elapsed * 0.32;
      face.rotation.copy(core.rotation);
      ringA.rotation.z = elapsed * 0.18;
      ringB.rotation.z = -elapsed * 0.13;
      particles.rotation.y = elapsed * 0.035;
      modules.forEach((item, index) => {
        item.pivot.rotation.y += prefersReducedMotion ? 0 : item.speed * 0.01;
        item.mesh.rotation.x += 0.01 + index * 0.001;
        item.mesh.rotation.y += 0.012;
        item.sprite.lookAt(camera.position);
      });
      group.rotation.y += ((pointer.x * 0.22) - group.rotation.y) * 0.04;
      group.rotation.x += ((pointer.y * 0.12) - group.rotation.x) * 0.04;
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(animate);
    };
    animate();
    setReady(true);

    return () => {
      window.cancelAnimationFrame(frameId);
      mount.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      coreGeometry.dispose();
      ringA.geometry.dispose();
      ringB.geometry.dispose();
      particlesGeometry.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="relative min-h-[460px] overflow-hidden rounded-lg border bg-slate-950 shadow-soft">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(124,58,237,0.32),transparent_34%),radial-gradient(circle_at_30%_70%,rgba(6,182,212,0.2),transparent_30%)]" />
      <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute left-5 top-5 rounded-md border border-white/10 bg-white/10 px-4 py-3 text-white backdrop-blur-xl">
        <p className="text-xs uppercase tracking-[0.24em] text-cyan-100/80">AI concierge</p>
        <p className="mt-1 text-sm font-semibold">Planning your next best move</p>
      </div>
      
      {!ready ? (
        <div className="absolute inset-0 grid place-items-center text-sm text-white/70">Loading interactive workspace...</div>
      ) : null}
    </div>
  );
}
