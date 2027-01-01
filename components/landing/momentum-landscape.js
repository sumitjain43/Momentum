"use client";

/* global document, IntersectionObserver, performance, ResizeObserver */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export function MomentumLandscape() {
  const mountRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 0.35, 9.2);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch (error) {
      console.error("Momentum's 3D landscape could not initialize WebGL.", error);
      setReady(true);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const landscape = new THREE.Group();
    scene.add(landscape);
    scene.add(new THREE.AmbientLight(0xfff2d6, 2.2));

    const sunlight = new THREE.DirectionalLight(0xffe2b9, 3.2);
    sunlight.position.set(-3, 5, 6);
    scene.add(sunlight);

    const coolFill = new THREE.PointLight(0x71c8b0, 2.2, 18);
    coolFill.position.set(4, 1, 4);
    scene.add(coolFill);

    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 48, 48),
      new THREE.MeshBasicMaterial({ color: 0xffc98d })
    );
    sun.position.set(2.6, 1.45, -2.5);
    landscape.add(sun);

    const sunHalo = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0xffd5a5, transparent: true, opacity: 0.12 })
    );
    sunHalo.position.copy(sun.position);
    landscape.add(sunHalo);

    const hillMaterial = new THREE.MeshStandardMaterial({ color: 0x7db9a2, roughness: 0.92, metalness: 0 });
    const farHillMaterial = new THREE.MeshStandardMaterial({ color: 0x527f78, roughness: 1, metalness: 0 });
    const foregroundMaterial = new THREE.MeshStandardMaterial({ color: 0x244d4d, roughness: 0.95, metalness: 0 });

    const hills = [
      { x: -3.2, y: -1.38, z: -2.2, sx: 2.8, sy: 1.25, sz: 1.2, material: farHillMaterial },
      { x: 1.25, y: -1.45, z: -2.8, sx: 3.2, sy: 1.5, sz: 1.4, material: farHillMaterial },
      { x: -3.25, y: -1.72, z: -0.9, sx: 2.55, sy: 0.9, sz: 1.15, material: hillMaterial },
      { x: 2.45, y: -1.72, z: -0.65, sx: 2.8, sy: 1.08, sz: 1.25, material: hillMaterial },
      { x: 0, y: -2.45, z: 0.4, sx: 5.2, sy: 1.15, sz: 1.4, material: foregroundMaterial }
    ];

    hills.forEach(({ x, y, z, sx, sy, sz, material }) => {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), material);
      hill.position.set(x, y, z);
      hill.scale.set(sx, sy, sz);
      landscape.add(hill);
    });

    const pathCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.9, -1.96, 1.9),
      new THREE.Vector3(-2.2, -1.66, 2.08),
      new THREE.Vector3(-1.35, -1.55, 2.12),
      new THREE.Vector3(-0.15, -1.82, 2.15),
      new THREE.Vector3(1.0, -1.76, 2.1),
      new THREE.Vector3(2.15, -1.47, 1.98),
      new THREE.Vector3(3.9, -1.7, 1.7)
    ]);
    const path = new THREE.Mesh(
      new THREE.TubeGeometry(pathCurve, 120, 0.12, 10, false),
      new THREE.MeshStandardMaterial({ color: 0xf2d6ad, roughness: 0.84, metalness: 0 })
    );
    landscape.add(path);

    const markerColors = [0xffd29c, 0x9fe0c0, 0xc3b7ff, 0x9ddbe1];
    markerColors.forEach((color, index) => {
      const point = pathCurve.getPoint(0.12 + index * 0.24);
      const marker = new THREE.Group();
      marker.position.copy(point);
      marker.position.y += 0.13;

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 24, 24),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.15, roughness: 0.3 })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.012, 8, 40),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.66 })
      );
      ring.rotation.x = Math.PI / 2;
      marker.add(orb, ring);
      landscape.add(marker);
    });

    const seedGeometry = new THREE.BufferGeometry();
    const seedCount = 90;
    const seedPositions = new Float32Array(seedCount * 3);
    for (let index = 0; index < seedCount; index += 1) {
      seedPositions[index * 3] = (Math.random() - 0.5) * 11;
      seedPositions[index * 3 + 1] = Math.random() * 4.4 - 0.5;
      seedPositions[index * 3 + 2] = -3.5 + Math.random() * 5;
    }
    seedGeometry.setAttribute("position", new THREE.BufferAttribute(seedPositions, 3));
    const seeds = new THREE.Points(
      seedGeometry,
      new THREE.PointsMaterial({ color: 0xf3ddba, size: 0.026, transparent: true, opacity: 0.55 })
    );
    landscape.add(seeds);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event) => {
      if (reducedMotion) return;
      const rect = mount.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = -(((event.clientY - rect.top) / rect.height - 0.5) * 2);
    };
    mount.addEventListener("pointermove", onPointerMove);

    const resizeObserver = new ResizeObserver(() => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.render(scene, camera);
    });
    resizeObserver.observe(mount);

    let frameId = 0;
    let inView = true;
    const startTime = performance.now();
    const renderFrame = () => {
      if (!inView || document.hidden) {
        frameId = 0;
        return;
      }

      const elapsed = (performance.now() - startTime) / 1000;
      if (!reducedMotion) {
        landscape.rotation.y += ((pointer.x * 0.055) - landscape.rotation.y) * 0.025;
        landscape.rotation.x += ((pointer.y * 0.035) - landscape.rotation.x) * 0.025;
        sunHalo.scale.setScalar(1 + Math.sin(elapsed * 0.7) * 0.018);
        seeds.rotation.y = elapsed * 0.012;
      }
      renderer.render(scene, camera);
      if (!reducedMotion) frameId = window.requestAnimationFrame(renderFrame);
    };

    const startRendering = () => {
      if (!frameId && !reducedMotion) frameId = window.requestAnimationFrame(renderFrame);
      else if (reducedMotion) renderFrame();
    };
    const stopRendering = () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
    };
    const onVisibilityChange = () => {
      if (document.hidden) stopRendering();
      else startRendering();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) startRendering();
      else stopRendering();
    }, { rootMargin: "100px" });
    visibilityObserver.observe(mount);
    startRendering();
    setReady(true);

    return () => {
      stopRendering();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      mount.removeEventListener("pointermove", onPointerMove);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            if (material.map) material.map.dispose();
            material.dispose();
          });
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="lp-landscape-scene" role="img" aria-label="A softly animated landscape with a winding path and milestones">
      <div className="lp-landscape-sky" aria-hidden="true" />
      <div ref={mountRef} className="lp-landscape-canvas" aria-hidden="true" />
      <div className="lp-landscape-label lp-landscape-label-one"><span />FOCUS</div>
      <div className="lp-landscape-label lp-landscape-label-two"><span />RHYTHM</div>
      <div className="lp-landscape-label lp-landscape-label-three"><span />GROWTH</div>
      {!ready ? <div className="lp-landscape-fallback" aria-hidden="true" /> : null}
    </div>
  );
}
