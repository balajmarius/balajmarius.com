import {
  Box3,
  DirectionalLight,
  HemisphereLight,
  MathUtils,
  Mesh,
  NeutralToneMapping,
  ObjectLoader,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import type { Material, Object3D } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const fullTurn = 2 * Math.PI;
const referenceAspect = 426 / 420;
const worldUp = new Vector3(0, 1, 0);

type Drag = {
  id: number;
  x: number;
  y: number;
  yaw: number;
  pitch: number;
  active: boolean;
};

function batchBookMaterials(mesh: Mesh) {
  const { geometry, material } = mesh;
  const index = geometry.getIndex();
  if (
    !index ||
    !Array.isArray(material) ||
    material.some((item) => item.transparent)
  ) {
    return;
  }

  // ABOUTME: The exported mesh alternates materials across faces. Batch the opaque faces into one draw per material.
  const batches = new Map<number, typeof geometry.groups>();
  for (const group of geometry.groups) {
    const slot = material.indexOf(material[group.materialIndex ?? 0]);
    const batch = batches.get(slot);
    if (batch) {
      batch.push(group);
    } else {
      batches.set(slot, [group]);
    }
  }

  const original = index.array.slice();
  geometry.clearGroups();
  let start = 0;
  for (const [slot, groups] of batches) {
    let count = 0;
    for (const group of groups) {
      index.array.set(
        original.subarray(group.start, group.start + group.count),
        start + count
      );
      count += group.count;
    }
    geometry.addGroup(start, count, slot);
    start += count;
  }
}

function disposeBook(book: Object3D) {
  const materials = new Set<Material>();
  const textures = new Set<Texture>();

  book.traverse((object) => {
    if (object instanceof Mesh) {
      object.geometry.dispose();
      for (const material of [object.material].flat()) {
        materials.add(material);
      }
    }
  });

  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof Texture) {
        textures.add(value);
      }
    }
    material.dispose();
  }

  for (const texture of textures) {
    texture.dispose();
  }
}

export async function mountBook(
  stage: HTMLDivElement,
  assets: string,
  signal: AbortSignal,
  setReady: (ready: boolean) => void
) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
  });

  if (!context) {
    return;
  }

  const releaseContext = () => {
    signal.removeEventListener("abort", releaseContext);
    if (!context.isContextLost()) {
      context.getExtension("WEBGL_lose_context")?.loseContext();
    }
  };
  signal.addEventListener("abort", releaseContext, { once: true });

  let book: Object3D;
  try {
    const response = await fetch(assets + "/model.json", { signal });
    if (!response.ok) {
      releaseContext();
      return;
    }

    book = await new ObjectLoader()
      .setResourcePath(assets + "/")
      .parseAsync(await response.json());
  } catch (error) {
    releaseContext();
    throw error;
  }

  if (signal.aborted) {
    disposeBook(book);
    return;
  }

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.toneMapping = NeutralToneMapping;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  canvas.setAttribute("aria-hidden", "true");
  stage.append(canvas);

  const scene = new Scene();
  scene.environmentIntensity = 0.66;

  function createEnvironmentMap() {
    const environment = new RoomEnvironment();
    const pmrem = new PMREMGenerator(renderer);
    const map = pmrem.fromScene(environment, 0.05);
    environment.dispose();
    pmrem.dispose();
    scene.environment = map.texture;
    return map;
  }

  let environmentMap = createEnvironmentMap();

  const key = new DirectionalLight(0xfffdf9, 2);
  const keyRadius = Math.hypot(3.5, 6, 2.7);
  const keyAzimuth = Math.atan2(-3.5, -2.7);
  const keyElevation = MathUtils.degToRad(3.8);
  const keyFloorRadius = keyRadius * Math.cos(keyElevation);
  key.position.set(
    keyFloorRadius * Math.sin(keyAzimuth),
    keyRadius * Math.sin(keyElevation),
    keyFloorRadius * Math.cos(keyAzimuth)
  );

  const fill = new DirectionalLight(0xf2f6ff, 0.5);
  fill.position.set(3.5, 3, 1.5);
  const rim = new DirectionalLight(0xffffff, 0.48);
  rim.position.set(1.2, 2.5, -4);
  const ambient = new HemisphereLight(0xffffff, 0x85858a, 0.75);
  scene.add(key, fill, rim, ambient, book);

  const camera = new PerspectiveCamera(25, 1, 0.1, 55);
  const targetY = 0.12;
  const distance = 7.15;
  const floorRadius = distance * Math.cos(1.15);
  camera.position.set(
    floorRadius * Math.sin(0.31),
    targetY + distance * Math.sin(1.15),
    floorRadius * Math.cos(0.31)
  );
  camera.lookAt(0, targetY, 0);
  camera.rotateZ(-0.25);
  camera.updateMatrixWorld();

  const initialRotation = book.quaternion.clone();
  const screenRight = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  const screenForward = new Vector3(0, 0, 1).applyQuaternion(camera.quaternion);
  const yawRotation = new Quaternion();
  const pitchRotation = new Quaternion();
  const rollRotation = new Quaternion().setFromAxisAngle(
    screenForward,
    MathUtils.degToRad(0.4)
  );

  // ABOUTME: Local bounds let the compact viewport keep the book in frame as it turns.
  const bookBounds = new Box3();
  const meshBounds = new Box3();
  for (const mesh of book.children) {
    if (mesh instanceof Mesh) {
      batchBookMaterials(mesh);
      mesh.geometry.computeBoundingBox();
      mesh.updateMatrix();
      bookBounds.union(
        meshBounds.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrix)
      );
    }
  }
  const bookCorners: Vector3[] = [];
  for (const x of [bookBounds.min.x, bookBounds.max.x]) {
    for (const y of [bookBounds.min.y, bookBounds.max.y]) {
      for (const z of [bookBounds.min.z, bookBounds.max.z]) {
        bookCorners.push(new Vector3(x, y, z));
      }
    }
  }

  const projected = new Vector3();
  let width = 1;
  let height = 1;
  let yaw = 0;
  let pitch = 0;
  let frame = 0;
  let drag: Drag | undefined;

  function frameBook() {
    const fullHeight = Math.max(height, width / referenceAspect);
    const cropTop = (fullHeight - height) / 2;
    camera.zoom = 1;
    camera.setViewOffset(width, fullHeight, 0, cropTop, width, height);

    let left = Infinity;
    let right = -Infinity;
    let bottom = Infinity;
    let top = -Infinity;
    for (const corner of bookCorners) {
      projected
        .copy(corner)
        .applyQuaternion(book.quaternion)
        .add(book.position)
        .project(camera);
      left = Math.min(left, projected.x);
      right = Math.max(right, projected.x);
      bottom = Math.min(bottom, projected.y);
      top = Math.max(top, projected.y);
    }

    const limit = 1 - 10 / Math.min(width, height);
    const halfSpan = Math.max((right - left) / 2, (top - bottom) / 2);
    const knee = 0.045;
    const start = limit - knee;
    const excess = Math.max(0, halfSpan - start);
    const zoom =
      excess > 0 ? (start + excess / (1 + excess / knee)) / halfSpan : 1;
    const centerX =
      right * zoom > limit
        ? right * zoom - limit
        : Math.min(0, left * zoom + limit);
    const centerY =
      top * zoom > limit
        ? top * zoom - limit
        : Math.min(0, bottom * zoom + limit);

    if (zoom !== 1 || centerX !== 0 || centerY !== 0) {
      camera.zoom = zoom;
      camera.setViewOffset(
        width,
        fullHeight,
        (centerX * width) / 2,
        cropTop - (centerY * height) / 2,
        width,
        height
      );
    }
  }

  function draw() {
    frame = 0;
    yawRotation.setFromAxisAngle(worldUp, MathUtils.degToRad(-12.6) + yaw);
    pitchRotation.setFromAxisAngle(
      screenRight,
      MathUtils.degToRad(-3.6) + pitch
    );
    book.quaternion
      .copy(pitchRotation)
      .multiply(rollRotation)
      .multiply(initialRotation)
      .multiply(yawRotation);
    frameBook();
    renderer.render(scene, camera);
  }

  function schedule() {
    if (!frame) {
      frame = requestAnimationFrame(draw);
    }
  }

  function resize() {
    if (stage.clientWidth && stage.clientHeight) {
      width = stage.clientWidth;
      height = stage.clientHeight;
      renderer.setSize(width, height, false);
    }
  }

  function finishDrag(event?: PointerEvent) {
    if (drag && (!event || drag.id === event.pointerId)) {
      drag = undefined;
      delete stage.dataset.dragging;
      yaw %= fullTurn;
      pitch %= fullTurn;
    }
  }

  stage.addEventListener(
    "pointerdown",
    (event) => {
      if (
        !drag &&
        event.isPrimary &&
        event.button === 0 &&
        !context.isContextLost()
      ) {
        drag = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          yaw,
          pitch,
          active: false,
        };
      }
    },
    { signal }
  );

  stage.addEventListener(
    "pointermove",
    (event) => {
      if (drag?.id !== event.pointerId) {
        return;
      }
      if (event.pointerType === "mouse" && !(event.buttons & 1)) {
        finishDrag(event);
        return;
      }

      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.active) {
        const startsDrag =
          event.pointerType === "touch"
            ? Math.abs(dx) >= 5 && Math.abs(dx) > Math.abs(dy)
            : Math.hypot(dx, dy) >= 5;
        if (!startsDrag) {
          return;
        }
        stage.setPointerCapture(event.pointerId);
        drag.active = true;
        stage.dataset.dragging = "true";
      }
      yaw = drag.yaw + MathUtils.degToRad(dx * 0.82);
      pitch = drag.pitch + MathUtils.degToRad(dy * 0.57);
      schedule();
    },
    { signal }
  );

  stage.addEventListener(
    "pointerleave",
    (event) => {
      if (!drag?.active) {
        finishDrag(event);
      }
    },
    { signal }
  );
  stage.addEventListener("pointercancel", finishDrag, { signal });
  stage.addEventListener(
    "lostpointercapture",
    (event) => {
      // ABOUTME: Touch starts with implicit capture on the canvas, which yields it to the stage on drag.
      if (event.target === stage) {
        finishDrag(event);
      }
    },
    { signal }
  );
  window.addEventListener("pointerup", finishDrag, { signal });
  window.addEventListener("blur", () => finishDrag(), { signal });

  stage.addEventListener(
    "keydown",
    (event) => {
      switch (event.key) {
        case "Home":
          yaw = 0;
          pitch = 0;
          break;
        case "ArrowLeft":
          yaw -= 0.15;
          break;
        case "ArrowRight":
          yaw += 0.15;
          break;
        case "ArrowUp":
          pitch -= 0.15;
          break;
        case "ArrowDown":
          pitch += 0.15;
          break;
        default:
          return;
      }
      event.preventDefault();
      schedule();
    },
    { signal }
  );

  const observer = new ResizeObserver(() => {
    resize();
    schedule();
  });
  observer.observe(stage);
  signal.removeEventListener("abort", releaseContext);
  signal.addEventListener(
    "abort",
    () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      finishDrag();
      disposeBook(book);
      environmentMap.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
    { once: true }
  );

  canvas.addEventListener(
    "webglcontextlost",
    () => {
      cancelAnimationFrame(frame);
      frame = 0;
      finishDrag();
      setReady(false);
    },
    { signal }
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      environmentMap.dispose();
      environmentMap = createEnvironmentMap();
      draw();
      setReady(true);
    },
    { signal }
  );

  resize();
  draw();
  setReady(true);
}
