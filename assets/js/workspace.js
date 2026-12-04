import { createEditor } from './editor-texture.js';

const hero = document.getElementById('hero');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function hasWebGL() {
  try {
    const probe = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (probe.getContext('webgl2') || probe.getContext('webgl')));
  } catch {
    return false;
  }
}

function shouldRun() {
  return Boolean(hero) &&
    !reducedMotion.matches &&
    window.innerWidth >= 768 &&
    !(navigator.connection && navigator.connection.saveData) &&
    hasWebGL();
}

function makeMaterial(THREE, color) {
  return new THREE.MeshLambertMaterial({ color, flatShading: true });
}

function box(THREE, w, h, d, color) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), makeMaterial(THREE, color));
}

async function init() {
  if (!shouldRun()) return;

  let THREE;
  try {
    THREE = await import('./vendor/three.module.min.js');
  } catch {
    return;
  }

  try {
    build(THREE);
  } catch (error) {
    hero.classList.remove('is-3d');
    const orphan = hero.querySelector('.hero__canvas');
    if (orphan) orphan.remove();
    console.error('workspace scene failed:', error);
  }
}

function build(THREE) {
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: false,
    powerPreference: 'low-power'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;

  const canvas = renderer.domElement;
  canvas.className = 'hero__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('role', 'presentation');
  hero.insertBefore(canvas, hero.firstChild);
  hero.classList.add('is-3d');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  const cameraHome = new THREE.Vector3(0.25, 2.35, 8.2);
  const cameraTarget = new THREE.Vector3(0.85, 1.45, 0.4);
  camera.position.copy(cameraHome);
  camera.lookAt(cameraTarget);

  scene.add(new THREE.AmbientLight(0x707aa2, 0.6));

  const set = new THREE.Group();
  scene.add(set);

  const desk = box(THREE, 16, 0.4, 7, 0x2c2640);
  desk.position.set(0.8, -0.2, 1.4);
  set.add(desk);

  const deskEdge = box(THREE, 16.1, 0.08, 7.05, 0x3d3556);
  deskEdge.position.set(0.8, 0.02, 1.4);
  set.add(deskEdge);

  const backWall = box(THREE, 18, 8, 0.2, 0x1b1e33);
  backWall.position.set(0.8, 3.4, -2.0);
  set.add(backWall);

  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(1.5, 2.02, 0.5);
  monitorGroup.rotation.x = -0.1;

  const monitorFrame = box(THREE, 3.9, 2.34, 0.2, 0x171a2e);
  monitorGroup.add(monitorFrame);

  const bezel = box(THREE, 3.77, 2.21, 0.02, 0x0b0d1a);
  bezel.position.z = 0.105;
  monitorGroup.add(bezel);

  const editor = createEditor();
  const texture = new THREE.CanvasTexture(editor.canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  if ('colorSpace' in texture) texture.colorSpace = THREE.SRGBColorSpace;

  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(3.65, 2.1),
    new THREE.MeshBasicMaterial({ map: texture })
  );
  monScreen.position.z = 0.118;
  monitorGroup.add(monScreen);
  set.add(monitorGroup);

  const stand = box(THREE, 0.42, 1.0, 0.22, 0x1b1e33);
  stand.position.set(1.5, 1.15, 0.3);
  set.add(stand);

  const foot = box(THREE, 1.7, 0.09, 0.8, 0x1b1e33);
  foot.position.set(1.5, 0.05, 0.6);
  set.add(foot);

  const keyboard = box(THREE, 2.7, 0.08, 0.85, 0x22263c);
  keyboard.position.set(1.55, 0.05, 1.9);
  set.add(keyboard);

  const keycapGeometry = new THREE.BoxGeometry(0.16, 0.06, 0.16);
  const keycapMaterial = makeMaterial(THREE, 0x3b4468);
  const activeKeyMaterial = makeMaterial(THREE, 0x5a83c4);
  const animatedKeys = [];

  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 10; col += 1) {
      const isAnimated = row === 1 && (col === 3 || col === 5 || col === 6);
      const key = new THREE.Mesh(keycapGeometry, isAnimated ? activeKeyMaterial : keycapMaterial);
      key.position.set(
        0.42 + col * 0.24,
        0.1,
        1.78 + row * 0.21
      );
      set.add(key);
      if (isAnimated) {
        animatedKeys.push({
          mesh: key,
          baseY: key.position.y,
          timer: 0.4 + col * 0.17,
          period: 0.18 + col * 0.05
        });
      }
    }
  }

  const mugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.19, 0.48, 10),
    makeMaterial(THREE, 0x4f4570)
  );
  mugBody.position.set(0.1, 0.24, 1.88);
  set.add(mugBody);

  const notebook = box(THREE, 1.05, 0.07, 0.68, 0x423a5e);
  notebook.position.set(0.72, 0.04, 2.4);
  notebook.rotation.y = 0.12;
  set.add(notebook);

  const lampLight = new THREE.PointLight(0xffc978, 34, 18, 2);
  lampLight.position.set(-1.5, 2.6, 2.0);
  set.add(lampLight);

  const screenLight = new THREE.PointLight(0x41a6f6, 18, 13, 2);
  screenLight.position.set(1.5, 1.85, 1.1);
  set.add(screenLight);

  const fillLight = new THREE.PointLight(0xc86bd8, 9, 14, 2);
  fillLight.position.set(-3, 1.7, 3.4);
  set.add(fillLight);

  const FIGURE = { x: 0.75, y: -0.12, z: 2.9, scale: 2.4 };
  const figure = new THREE.Group();
  figure.scale.setScalar(FIGURE.scale);
  set.add(figure);

  const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x1d2542 });
  const hairMaterial = new THREE.MeshLambertMaterial({ color: 0x0b0f1d });

  // Parts are sized in head radii so the silhouette keeps human proportions.
  const R = 0.16;

  const head = new THREE.Mesh(new THREE.SphereGeometry(R, 26, 18), bodyMaterial);
  head.scale.set(0.92, 1.0, 0.95);
  figure.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(R * 1.03, 20, 14), hairMaterial);
  hair.scale.set(0.95, 0.86, 1);
  hair.position.set(0, R * 0.2, R * 0.06);
  figure.add(hair);

  // Torso rises from below the frame and meets the head, reading as a seated back.
  const torso = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 20), bodyMaterial);
  torso.scale.set(1.55, 2.2, 1.05);
  torso.position.set(0, -R * 2.6, -R * 0.15);
  figure.add(torso);

  const figureRim = new THREE.PointLight(0x4f8fd6, 4.2, 2.2, 2);
  figureRim.position.set(R * 1.6, R * 2.2, R * 3);
  figure.add(figureRim);

  const figureRim2 = new THREE.PointLight(0xffc978, 3, 2, 2);
  figureRim2.position.set(-R * 2, R * 1.9, R * 2.6);
  figure.add(figureRim2);

  const count = 150;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = Math.random() * 11 - 3;
    positions[i * 3 + 1] = Math.random() * 4.5;
    positions[i * 3 + 2] = Math.random() * 6 - 2.5;
  }

  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const dustMaterial = new THREE.PointsMaterial({
    color: 0xffe1b0,
    size: 0.035,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const dust = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(dust);

  let width = 0;
  let height = 0;

  // Places the head at a screen percentage and a fixed depth, exactly.
  const headWorldPoint = new THREE.Vector3();

  function placeFigure() {
    const ndc = new THREE.Vector3(FIGURE.x, FIGURE.y, 0.5)
      .unproject(camera)
      .sub(camera.position)
      .normalize();
    const t = (FIGURE.z - camera.position.z) / ndc.z;
    headWorldPoint.copy(camera.position).addScaledVector(ndc, t);

    figure.position.set(
      headWorldPoint.x - set.position.x - head.position.x * figure.scale.x,
      headWorldPoint.y - head.position.y * figure.scale.y,
      headWorldPoint.z - head.position.z * figure.scale.z
    );
  }

  placeFigure();


  const targetDistance = cameraHome.distanceTo(cameraTarget);
  const halfFovTan = Math.tan((camera.fov * Math.PI) / 360);

  function resize() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    // Below the breakpoint the CSS hero mock takes over, so stop drawing entirely.
    if (window.innerWidth < 768) {
      stop();
      hero.classList.remove('is-3d');
      renderer.setSize(0, 0, false);
      return;
    }

    hero.classList.add('is-3d');
    renderer.setSize(width, height, false);

    const visibleHalfWidth = targetDistance * halfFovTan * camera.aspect;
    set.position.x = Math.min(visibleHalfWidth * 0.42, 1.15);
    camera.position.x = cameraHome.x;
    camera.lookAt(cameraTarget.x, cameraTarget.y, cameraTarget.z);
    placeFigure();
    sync();
  }

  let resizeTimer = 0;
  const resizeObserver = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });
  resizeObserver.observe(hero);

  let pointerX = 0;
  let pointerY = 0;

  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointerY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
  }, { passive: true });

  hero.addEventListener('pointerleave', () => {
    pointerX = 0;
    pointerY = 0;
  });

  const headBaseY = head.position.y;
  const dustPosition = dustGeometry.getAttribute('position');

  let frameId = 0;
  let running = false;
  let heroVisible = true;
  let documentVisible = !document.hidden;
  let textureTimer = 0;
  let elapsed = 0;
  let yaw = 0;
  let previousTime = 0;

  function frame() {
    if (!running) return;

    const now = performance.now();
    const delta = previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 0;
    previousTime = now;
    elapsed += delta;

    textureTimer += delta;
    if (textureTimer >= 0.08) {
      const redraw = editor.tick(textureTimer);
      if (redraw || editor.isAnimating()) {
        editor.render();
        texture.needsUpdate = true;
      }
      textureTimer = 0;
    }

    yaw += (pointerX * 0.03 - yaw) * 0.05;
    camera.position.x = cameraHome.x + yaw * 1.6 + Math.sin(elapsed * 0.22) * 0.05;
    camera.position.y = cameraHome.y + Math.sin(elapsed * 0.4) * 0.035;
    camera.lookAt(
      cameraTarget.x + pointerX * 0.14,
      cameraTarget.y - pointerY * 0.07,
      cameraTarget.z
    );

    head.position.y = headBaseY + Math.sin(elapsed * 0.9) * 0.008;
    head.rotation.y = Math.sin(elapsed * 0.31) * 0.05;
    hair.position.y = head.position.y + 0.025;
    hair.rotation.y = head.rotation.y;

    animatedKeys.forEach((entry) => {
      entry.timer += delta;
      const press = Math.sin(entry.timer / entry.period) > 0.86;
      entry.mesh.position.y = press ? entry.baseY - 0.03 : entry.baseY;
    });

    const array = dustPosition.array;
    for (let i = 0; i < count; i += 1) {
      const index = i * 3 + 1;
      array[index] += delta * 0.09;
      if (array[index] > 4) array[index] = 0;
    }
    dustPosition.needsUpdate = true;

    renderer.render(scene, camera);
    frameId = requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    previousTime = 0;
    frameId = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(frameId);
  }

  function sync() {
    if (heroVisible && documentVisible && !reducedMotion.matches) {
      start();
      return;
    }
    stop();
    // Paint one frame so the hero is never left blank while paused.
    renderer.render(scene, camera);
  }

  const intersectionObserver = new IntersectionObserver((entries) => {
    heroVisible = entries[0]?.isIntersecting ?? true;
    sync();
  }, { threshold: 0.01 });
  intersectionObserver.observe(hero);

  document.addEventListener('visibilitychange', () => {
    documentVisible = !document.hidden;
    sync();
  });

  reducedMotion.addEventListener('change', sync);

  resize();
  sync();

}

function schedule() {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(init, { timeout: 2000 });
  } else {
    setTimeout(init, 200);
  }
}

if (document.readyState === 'complete') schedule();
else window.addEventListener('load', schedule, { once: true });
