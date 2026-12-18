'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Scène 3D légère du héros, assortie à la DA actuelle du portfolio :
 * fond noir #0B0D10, ivoire #F2F0E9, accent lime #C7F36B,
 * menthe #8EE1B5, bleu #9BB9FF, corail #FF9B7A.
 * Réaction souris douce, pause hors écran, rendu statique si
 * prefers-reduced-motion, repli CSS si WebGL est indisponible.
 */
export default function Hero3DScene() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      try {
        const THREE = await import('three');
        if (disposed) return;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        mount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
        camera.position.set(0, 1.6, 9.2);
        camera.lookAt(0, 0.1, 0);

        scene.add(new THREE.AmbientLight(0xf2f0e9, 0.55));
        const key = new THREE.DirectionalLight(0xffffff, 2.1);
        key.position.set(3.5, 5, 4);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.left = -5; key.shadow.camera.right = 5;
        key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
        scene.add(key);
        const rim = new THREE.PointLight(0xc7f36b, 14, 18);
        rim.position.set(-4, 2.2, 2.5);
        scene.add(rim);

        const group = new THREE.Group();
        scene.add(group);
        const mat = (color: number, rough = 0.38) =>
          new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.08 });

        const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.92, 48, 32), mat(0xc7f36b, 0.3));
        sphere.position.set(-2.35, 0.15, 0);
        const cube = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.35, 1.35), mat(0xf2f0e9, 0.45));
        cube.position.set(-0.55, 0.05, -0.25);
        cube.rotation.set(0.35, 0.6, 0.08);
        const torus = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.3, 28, 64), mat(0x8ee1b5, 0.32));
        torus.position.set(1.25, 0.25, 0.1);
        torus.rotation.set(1.05, 0.25, 0.3);
        const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.8, 40), mat(0x9bb9ff, 0.35));
        cylinder.position.set(2.75, 0.1, -0.35);
        cylinder.rotation.z = 0.06;
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 24), mat(0xff9b7a, 0.3));
        dot.position.set(0.45, 1.35, 0.55);
        const shapes = [sphere, cube, torus, cylinder, dot];
        shapes.forEach((s) => { s.castShadow = true; group.add(s); });

        const ground = new THREE.Mesh(
          new THREE.PlaneGeometry(14, 8),
          new THREE.ShadowMaterial({ opacity: 0.34 }),
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -1.25;
        ground.receiveShadow = true;
        scene.add(ground);

        const resize = () => {
          const w = mount.clientWidth || 1;
          const h = mount.clientHeight || 1;
          renderer.setSize(w, h);
          camera.aspect = w / h;
          camera.position.z = w < 480 ? 11.5 : 9.2;
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(mount);

        let targetX = 0;
        let targetY = 0;
        const onPointer = (event: PointerEvent) => {
          if (event.pointerType !== 'mouse' || reduced) return;
          const rect = mount.getBoundingClientRect();
          targetY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.55;
          targetX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.3;
        };
        const hero = mount.closest('.zip-hero') as HTMLElement | null;
        hero?.addEventListener('pointermove', onPointer);

        let visible = true;
        const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
        io.observe(mount);

        const baseY = shapes.map((s) => s.position.y);
        let raf = 0;
        const clock = new THREE.Clock();
        const render = () => {
          const t = clock.getElapsedTime();
          if (!reduced) {
            shapes.forEach((s, i) => {
              s.position.y = baseY[i] + Math.sin(t * 0.9 + i * 1.3) * 0.09;
            });
            torus.rotation.z += 0.0035;
            cube.rotation.y += 0.0022;
            group.rotation.y += (targetY - group.rotation.y) * 0.045;
            group.rotation.x += (targetX - group.rotation.x) * 0.045;
          }
          renderer.render(scene, camera);
        };
        const loop = () => {
          raf = requestAnimationFrame(loop);
          if (visible && !document.hidden) render();
        };
        if (reduced) render(); else loop();

        cleanup = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          io.disconnect();
          hero?.removeEventListener('pointermove', onPointer);
          scene.traverse((obj) => {
            const mesh = obj as InstanceType<typeof THREE.Mesh>;
            mesh.geometry?.dispose?.();
            const material = mesh.material as { dispose?: () => void } | undefined;
            material?.dispose?.();
          });
          renderer.dispose();
          renderer.domElement.remove();
        };
      } catch {
        if (!disposed) setFailed(true);
      }
    })();

    return () => { disposed = true; cleanup(); };
  }, []);

  if (failed) {
    return <div className="zip-hero3d zip-hero3d-fallback" aria-hidden="true">
      <span className="zip-hero3d-shape is-sphere" /><span className="zip-hero3d-shape is-cube" />
      <span className="zip-hero3d-shape is-torus" /><span className="zip-hero3d-shape is-cylinder" />
    </div>;
  }
  return <div ref={mountRef} className="zip-hero3d" aria-hidden="true" />;
}
