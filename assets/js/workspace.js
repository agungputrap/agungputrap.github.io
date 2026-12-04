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
  const cameraHome = new THREE.Vector3(0.3, 2.6, 8.6);
  const cameraTarget = new THREE.Vector3(0.85, 2.0, 0.9);
  camera.position.copy(cameraHome);
  camera.lookAt(cameraTarget);

  scene.add(new THREE.AmbientLight(0x7f88b0, 0.55));

  const set = new THREE.Group();
  scene.add(set);

  const desk = box(THREE, 22, 0.4, 9, 0x232839);
  desk.position.set(0.6, -0.2, 1.8);
  set.add(desk);

  const deskEdge = box(THREE, 22.1, 0.07, 9.05, 0x323a52);
  deskEdge.position.set(0.6, 0.02, 1.8);
  set.add(deskEdge);

  const backWall = box(THREE, 20, 8, 0.2, 0x161a26);
  backWall.position.set(0.6, 3.4, -2.2);
  set.add(backWall);

  const keyboard = box(THREE, 2.9, 0.09, 0.9, 0x2b3247);
  keyboard.position.set(1.5, 0.06, 2.0);
  set.add(keyboard);

  const keycapGeometry = new THREE.BoxGeometry(0.17, 0.06, 0.17);
  const keycapMaterial = makeMaterial(THREE, 0x39415c);
  const activeKeyMaterial = makeMaterial(THREE, 0x5a83c4);
  const animatedKeys = [];

  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 10; col += 1) {
      const isAnimated = row === 1 && (col === 3 || col === 5 || col === 6);
      const key = new THREE.Mesh(keycapGeometry, isAnimated ? activeKeyMaterial : keycapMaterial);
      key.position.set(0.42 + col * 0.24, 0.11, 1.9 + row * 0.22);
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
  mugBody.position.set(0.15, 0.24, 2.05);
  set.add(mugBody);

  const notebook = box(THREE, 1.05, 0.07, 0.68, 0x39415c);
  notebook.position.set(0.6, 0.04, 2.65);
  notebook.rotation.y = 0.12;
  set.add(notebook);

  const lampLight = new THREE.PointLight(0xffc978, 30, 20, 2);
  lampLight.position.set(-1.4, 2.8, 2.4);
  set.add(lampLight);

  const fillLight = new THREE.PointLight(0x4f8fd6, 16, 16, 2);
  fillLight.position.set(2.2, 2.0, 2.2);
  set.add(fillLight);

  const FIGURE = { x: 0.56, y: -0.86, z: 2.6, scale: 2.15 };
  const figure = new THREE.Group();
  figure.scale.setScalar(FIGURE.scale);
  set.add(figure);

  const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x232a42 });
  const hairMaterial = new THREE.MeshLambertMaterial({ color: 0x10131f });

  // Parts are sized in head radii so the silhouette keeps human proportions.
  const R = 0.16;

  const head = new THREE.Mesh(new THREE.SphereGeometry(R, 26, 18), bodyMaterial);
  head.scale.set(0.92, 1, 0.95);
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

  const figureRim = new THREE.PointLight(0x6ea8fe, 5, 2.4, 2);
  figureRim.position.set(R * 1.7, R * 2.2, R * 3);
  figure.add(figureRim);

  const count = 150;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = Math.random() * 12 - 4;
    positions[i * 3 + 1] = Math.random() * 4.5;
    positions[i * 3 + 2] = Math.random() * 6 - 2.4;
  }

  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const dustMaterial = new THREE.PointsMaterial({
    color: 0xffe1b0,
    size: 0.035,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const dust = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(dust);

  let width = 0;
  let height = 0;

  // Places the head at a screen position and a fixed depth.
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

  const targetDistance = cameraHome.distanceTo(cameraTarget);
  const halfFovTan = Math.tan((camera.fov * Math.PI) / 360);

  function resize() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    // Below the breakpoint the scene is not drawn at all.
    if (window.innerWidth < 768) {
      stop();
      hero.classList.remove('is-3d');
      renderer.setSize(0, 0, false);
      return;
    }

    hero.classList.add('is-3d');
    renderer.setSize(width, height, false);

    const visibleHalfWidth = targetDistance * halfFovTan * camera.aspect;
    set.position.x = Math.min(visibleHalfWidth * 0.34, 1.1);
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
  let elapsed = 0;
  let yaw = 0;
  let previousTime = 0;

  function frame() {
    if (!running) return;

    const now = performance.now();
    const delta = previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 0;
    previousTime = now;
    elapsed += delta;

    yaw += (pointerX * 0.03 - yaw) * 0.05;
    camera.position.x = cameraHome.x + yaw * 1.5 + Math.sin(elapsed * 0.22) * 0.05;
    camera.position.y = cameraHome.y + Math.sin(elapsed * 0.4) * 0.035;
    camera.lookAt(
      cameraTarget.x + pointerX * 0.13,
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
