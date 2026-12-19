import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Decorative 3D scene: a wireframe "sphere" with a glowing core, orbiting rings,
 * floating booth cubes and a particle field. Purely visual, no app logic.
 * variant="hero" is large and interactive, "ambient" is a calmer background.
 */
const PALETTE = [0x8b7bff, 0x22d3ee, 0xf472b6, 0xa855f7, 0xfbbf24];

const Scene3D = ({ variant = 'hero', className = '' }) => {
  const mountRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      setFailed(true);
      return undefined;
    }

    const isHero = variant === 'hero';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, isHero ? 9 : 11);

    // Lights
    scene.add(new THREE.AmbientLight(0x8890ff, 0.55));
    const l1 = new THREE.PointLight(0xa855f7, 60, 30); l1.position.set(5, 4, 5); scene.add(l1);
    const l2 = new THREE.PointLight(0x22d3ee, 55, 30); l2.position.set(-6, -3, 4); scene.add(l2);
    const l3 = new THREE.PointLight(0xf472b6, 35, 30); l3.position.set(0, 6, -4); scene.add(l3);

    const root = new THREE.Group();
    scene.add(root);
    const disposables = [];
    const track = (o) => { disposables.push(o); return o; };

    // Core
    const coreGeo = track(new THREE.IcosahedronGeometry(1.15, 1));
    const coreMat = track(new THREE.MeshStandardMaterial({
      color: 0x5b4bf0, emissive: 0x2a1f9e, emissiveIntensity: 0.9, metalness: 0.55, roughness: 0.28, flatShading: true,
    }));
    const core = new THREE.Mesh(coreGeo, coreMat);
    root.add(core);

    // Wire shell
    const shellGeo = track(new THREE.IcosahedronGeometry(1.75, 2));
    const shellMat = track(new THREE.MeshBasicMaterial({ color: 0x9a8cff, wireframe: true, transparent: true, opacity: 0.28 }));
    const shell = new THREE.Mesh(shellGeo, shellMat);
    root.add(shell);

    // Rings with satellites
    const rings = [];
    const ringColors = [0x22d3ee, 0xf472b6, 0x8b7bff];
    ringColors.forEach((c, i) => {
      const g = new THREE.Group();
      const geo = track(new THREE.TorusGeometry(2.45 + i * 0.42, 0.012, 12, 220));
      const mat = track(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.75 }));
      g.add(new THREE.Mesh(geo, mat));
      const satGeo = track(new THREE.SphereGeometry(0.075 + i * 0.01, 16, 16));
      const satMat = track(new THREE.MeshBasicMaterial({ color: c }));
      const sat = new THREE.Mesh(satGeo, satMat);
      sat.position.set(2.45 + i * 0.42, 0, 0);
      const satPivot = new THREE.Group();
      satPivot.add(sat);
      g.add(satPivot);
      g.rotation.set(Math.PI / 2.4 + i * 0.55, i * 0.7, i * 0.4);
      root.add(g);
      rings.push({ g, satPivot, speed: 0.5 + i * 0.22 });
    });

    // Floating booth cubes
    const cubes = [];
    const cubeGeo = track(new THREE.BoxGeometry(1, 1, 1));
    const edgeGeo = track(new THREE.EdgesGeometry(cubeGeo));
    const count = isHero ? 22 : 14;
    for (let i = 0; i < count; i += 1) {
      const color = PALETTE[i % PALETTE.length];
      const mat = track(new THREE.MeshStandardMaterial({ color, metalness: 0.4, roughness: 0.35, transparent: true, opacity: 0.88, emissive: color, emissiveIntensity: 0.18 }));
      const m = new THREE.Mesh(cubeGeo, mat);
      const s = 0.13 + Math.random() * 0.24;
      m.scale.setScalar(s);
      const lineMat = track(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
      m.add(new THREE.LineSegments(edgeGeo, lineMat));
      const r = 3.2 + Math.random() * 2.6;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      m.position.set(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.75, r * Math.sin(ph) * Math.sin(th));
      m.userData = { base: m.position.clone(), spin: (Math.random() - 0.5) * 1.2, bob: Math.random() * Math.PI * 2, amp: 0.1 + Math.random() * 0.25 };
      root.add(m);
      cubes.push(m);
    }

    // Particles
    const pCount = isHero ? 700 : 400;
    const pos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i += 1) {
      const r = 5 + Math.random() * 9;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph);
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const pGeo = track(new THREE.BufferGeometry());
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = track(new THREE.PointsMaterial({ color: 0xc9c2ff, size: 0.045, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    // Sizing
    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.position.z = (isHero ? 9 : 11) * (w / h < 0.9 ? 1.45 : 1);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // Pointer parallax
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const onMove = (e) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    // Loop (paused when hidden or off screen)
    let raf = 0;
    let visible = true;
    let tabVisible = !document.hidden;
    const clock = new THREE.Clock();
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || !tabVisible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      current.x += (target.x - current.x) * 0.05;
      current.y += (target.y - current.y) * 0.05;
      root.rotation.y = current.x * 0.55 + t * 0.12;
      root.rotation.x = current.y * 0.3;
      core.rotation.y -= dt * 0.35;
      core.rotation.x += dt * 0.15;
      shell.rotation.y += dt * 0.12;
      const pulse = 1 + Math.sin(t * 1.6) * 0.025;
      core.scale.setScalar(pulse);
      rings.forEach((r, i) => {
        r.g.rotation.z += dt * 0.12 * (i % 2 ? -1 : 1);
        r.satPivot.rotation.z += dt * r.speed;
      });
      cubes.forEach((c) => {
        c.rotation.x += dt * c.userData.spin;
        c.rotation.y += dt * c.userData.spin * 0.8;
        c.position.y = c.userData.base.y + Math.sin(t * 0.9 + c.userData.bob) * c.userData.amp;
      });
      points.rotation.y = t * 0.012 + current.x * 0.05;
      l1.position.x = Math.sin(t * 0.6) * 6;
      l2.position.y = Math.cos(t * 0.5) * 4;
      renderer.render(scene, camera);
    };
    if (reduceMotion) {
      clock.getDelta();
      renderer.render(scene, camera);
    } else {
      frame();
    }

    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.01 });
    io.observe(mount);
    const onVis = () => { tabVisible = !document.hidden; };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
      disposables.forEach((d) => d.dispose && d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [variant]);

  if (failed) {
    return <div className={`scene3d scene3d-fallback ${className}`} aria-hidden="true" />;
  }
  return <div ref={mountRef} className={`scene3d scene3d-${variant} ${className}`} aria-hidden="true" />;
};

export default Scene3D;
