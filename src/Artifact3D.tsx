import { useEffect, useRef } from "react";
import * as THREE from "three";

function makeHeartShape(scale = 1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.95 * scale);
  shape.bezierCurveTo(-0.2 * scale, -0.7 * scale, -1.02 * scale, -0.06 * scale, -0.95 * scale, 0.53 * scale);
  shape.bezierCurveTo(-0.9 * scale, 1.13 * scale, -0.15 * scale, 1.15 * scale, 0, 0.62 * scale);
  shape.bezierCurveTo(0.15 * scale, 1.15 * scale, 0.9 * scale, 1.13 * scale, 0.95 * scale, 0.53 * scale);
  shape.bezierCurveTo(1.02 * scale, -0.06 * scale, 0.2 * scale, -0.7 * scale, 0, -0.95 * scale);
  return shape;
}

export default function Artifact3D() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      host.classList.add("artifact-fallback");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, host.clientWidth / host.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 6.7);
    const relic = new THREE.Group();
    scene.add(relic);

    scene.add(new THREE.AmbientLight(0xffe6bc, 1.15));
    const keyLight = new THREE.PointLight(0xffae4c, 28, 12);
    keyLight.position.set(-2.8, 2.2, 3.8);
    scene.add(keyLight);
    const blueLight = new THREE.PointLight(0x65b9ff, 22, 10);
    blueLight.position.set(2.6, -1.2, 2.5);
    scene.add(blueLight);
    const backLight = new THREE.PointLight(0xffda8b, 35, 9);
    backLight.position.set(0, 0.2, -2.7);
    scene.add(backLight);

    const gold = new THREE.MeshStandardMaterial({ color: 0xd7a64d, metalness: 0.88, roughness: 0.22, emissive: 0x4c2104, emissiveIntensity: 0.42 });
    const paleGold = new THREE.MeshStandardMaterial({ color: 0xffdf8b, metalness: 0.8, roughness: 0.18, emissive: 0x61360a, emissiveIntensity: 0.24 });
    const heartBase = new THREE.ExtrudeGeometry(makeHeartShape(1.14), { depth: 0.24, bevelEnabled: true, bevelSegments: 4, steps: 1, bevelSize: 0.105, bevelThickness: 0.1, curveSegments: 24 });
    heartBase.computeVertexNormals();
    const setting = new THREE.Mesh(heartBase, gold);
    setting.position.z = -0.14;
    relic.add(setting);

    const gemMaterial = new THREE.MeshPhysicalMaterial({ color: 0x43b9c9, metalness: 0.28, roughness: 0.12, transmission: 0.18, thickness: 0.7, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x072e51, emissiveIntensity: 0.8 });
    const gemGeometry = new THREE.ExtrudeGeometry(makeHeartShape(0.84), { depth: 0.2, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.06, bevelThickness: 0.07, curveSegments: 24 });
    gemGeometry.computeVertexNormals();
    const gem = new THREE.Mesh(gemGeometry, gemMaterial);
    gem.position.set(0, 0.02, 0.07);
    relic.add(gem);

    const center = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 1), new THREE.MeshPhysicalMaterial({ color: 0xffe5a1, metalness: 0.48, roughness: 0.09, emissive: 0xff9c28, emissiveIntensity: 1.25, clearcoat: 1 }));
    center.position.set(0, 0.08, 0.42);
    relic.add(center);

    const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.025, 8, 96), paleGold);
    orbit.scale.set(0.86, 0.53, 1);
    orbit.rotation.set(0.5, 0.18, -0.34);
    relic.add(orbit);
    const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(1.63, 0.012, 6, 96), gold);
    orbit2.scale.set(0.65, 0.5, 1);
    orbit2.rotation.set(-0.72, 0.48, 0.54);
    relic.add(orbit2);

    const accents = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), paleGold);
      bead.position.set(Math.cos(angle) * 1.27, Math.sin(angle) * 1.08, 0.12);
      accents.add(bead);
    }
    relic.add(accents);

    let targetX = -0.08;
    let targetY = 0.28;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      renderer.domElement.setPointerCapture(event.pointerId);
      host.classList.add("is-dragging");
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      targetY += (event.clientX - lastX) * 0.009;
      targetX += (event.clientY - lastY) * 0.009;
      targetX = THREE.MathUtils.clamp(targetX, -0.95, 0.95);
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const stopDrag = () => { dragging = false; host.classList.remove("is-dragging"); };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", stopDrag);
    renderer.domElement.addEventListener("pointercancel", stopDrag);
    const onKeyDown = (event: KeyboardEvent) => {
      const step = 0.16;
      if (event.key === "ArrowLeft") targetY -= step;
      else if (event.key === "ArrowRight") targetY += step;
      else if (event.key === "ArrowUp") targetX -= step;
      else if (event.key === "ArrowDown") targetX += step;
      else return;
      event.preventDefault();
    };
    renderer.domElement.addEventListener("keydown", onKeyDown);

    const resize = new ResizeObserver(() => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    });
    resize.observe(host);
    let frame = 0;
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!dragging && !reducedMotion) targetY += 0.0028;
      relic.rotation.x += (targetX - relic.rotation.x) * 0.065;
      relic.rotation.y += (targetY - relic.rotation.y) * 0.065;
      relic.position.y = Math.sin(frame * 0.018) * 0.055;
      center.rotation.y += 0.012;
      center.rotation.x += 0.007;
      frame++;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", stopDrag);
      renderer.domElement.removeEventListener("pointercancel", stopDrag);
      renderer.domElement.removeEventListener("keydown", onKeyDown);
      relic.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className="artifact-3d" tabIndex={0} role="img" aria-label="A glowing three-dimensional Heart of Two Worlds. Drag to rotate, or use the arrow keys."/>;
}
