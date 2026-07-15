/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from "ogl";
import { useEffect, useMemo, useRef } from "react";

import type { WorkItem } from "@/types/site";

interface CircularGalleryProps {
  items: WorkItem[];
  onSelect: (item: WorkItem) => void;
}

interface GalleryItem {
  image: string;
  text: string;
  work: WorkItem;
}

function debounce<T extends (...args: any[]) => void>(func: T, wait: number) {
  let timeout: ReturnType<typeof setTimeout>;
  return function debounced(this: unknown, ...args: Parameters<T>) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

function lerp(p1: number, p2: number, t: number) {
  return p1 + (p2 - p1) * t;
}

function autoBind(instance: any) {
  const proto = Object.getPrototypeOf(instance);
  Object.getOwnPropertyNames(proto).forEach((key) => {
    if (key !== "constructor" && typeof instance[key] === "function") {
      instance[key] = instance[key].bind(instance);
    }
  });
}

const DEFAULT_FONT = "bold 30px Noto Serif SC";
const DEFAULT_TITLE_COLOR = "#2d4254";

function getBrandCanvasFont() {
  if (typeof window === "undefined") {
    return "700 30px serif";
  }

  const brandFamily = getComputedStyle(document.documentElement).getPropertyValue("--font-brand").trim();
  const resolvedFamily = brandFamily ? `${brandFamily}, serif` : "serif";

  return `700 30px ${resolvedFamily}`;
}

function getFontSize(font: string) {
  const match = font.match(/(\d+)px/);
  return match ? parseInt(match[1], 10) : 30;
}

function createTextTexture(
  gl: any,
  text: string,
  font = DEFAULT_FONT,
  color = "black",
) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("CircularGallery: canvas 2D context unavailable.");
  }

  context.font = font;
  const metrics = context.measureText(text);
  const textWidth = Math.ceil(metrics.width);
  const textHeight = Math.ceil(getFontSize(font) * 1.2);
  canvas.width = textWidth + 20;
  canvas.height = textHeight + 20;
  context.font = font;
  context.fillStyle = color;
  context.textBaseline = "middle";
  context.textAlign = "center";
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new Texture(gl, { generateMipmaps: false });
  texture.image = canvas;
  return { texture, width: canvas.width, height: canvas.height };
}

class Title {
  gl: any;
  plane: any;
  text: string;
  textColor: string;
  font: string;
  mesh?: Mesh;

  constructor({ gl, plane, text, textColor = "#f7f3e8", font = DEFAULT_FONT }: any) {
    autoBind(this);
    this.gl = gl;
    this.plane = plane;
    this.text = text;
    this.textColor = textColor;
    this.font = font;
    this.createMesh();
  }

  createMesh() {
    const { texture, width, height } = createTextTexture(
      this.gl,
      this.text,
      this.font,
      this.textColor,
    );
    const geometry = new Plane(this.gl);
    const program = new Program(this.gl, {
      vertex: `
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragment: `
        precision highp float;
        uniform sampler2D tMap;
        varying vec2 vUv;
        void main() {
          vec4 color = texture2D(tMap, vUv);
          if (color.a < 0.1) discard;
          gl_FragColor = color;
        }
      `,
      uniforms: { tMap: { value: texture } },
      transparent: true,
    });
    this.mesh = new Mesh(this.gl, { geometry, program });
    const aspect = width / height;
    const textHeight = this.plane.scale.y * 0.15;
    const textWidth = textHeight * aspect;
    this.mesh.scale.set(textWidth, textHeight, 1);
    this.mesh.position.y = -this.plane.scale.y * 0.5 - textHeight * 0.5 - 0.05;
    this.mesh.setParent(this.plane);
  }
}

class Media {
  extra = 0;
  geometry: Plane;
  gl: any;
  image: string;
  index: number;
  length: number;
  scene: Transform;
  screen: any;
  text: string;
  viewport: any;
  bend: number;
  textColor: string;
  borderRadius: number;
  font: string;
  program!: Program;
  plane!: Mesh;
  title?: Title;
  scale = 1;
  padding = 2;
  width = 0;
  widthTotal = 0;
  x = 0;
  speed = 0;
  isBefore = false;
  isAfter = false;

  constructor({
    geometry,
    gl,
    image,
    index,
    length,
    scene,
    screen,
    text,
    viewport,
    bend,
    textColor,
    borderRadius = 0,
    font,
  }: any) {
    this.geometry = geometry;
    this.gl = gl;
    this.image = image;
    this.index = index;
    this.length = length;
    this.scene = scene;
    this.screen = screen;
    this.text = text;
    this.viewport = viewport;
    this.bend = bend;
    this.textColor = textColor;
    this.borderRadius = borderRadius;
    this.font = font;
    this.createShader();
    this.createMesh();
    this.createTitle();
    this.onResize();
  }

  createShader() {
    const texture = new Texture(this.gl, {
      generateMipmaps: true,
    });

    this.program = new Program(this.gl, {
      depthTest: false,
      depthWrite: false,
      vertex: `
        precision highp float;
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        uniform float uTime;
        uniform float uSpeed;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z = (sin(p.x * 4.0 + uTime) * 1.5 + cos(p.y * 2.0 + uTime) * 1.5) * (0.1 + uSpeed * 0.5);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragment: `
        precision highp float;
        uniform vec2 uImageSizes;
        uniform vec2 uPlaneSizes;
        uniform sampler2D tMap;
        uniform float uBorderRadius;
        varying vec2 vUv;

        float roundedBoxSDF(vec2 p, vec2 b, float r) {
          vec2 d = abs(p) - b;
          return length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0) - r;
        }

        void main() {
          vec2 ratio = vec2(
            min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
            min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0)
          );
          vec2 uv = vec2(
            vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
            vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
          );
          vec4 color = texture2D(tMap, uv);
          float d = roundedBoxSDF(vUv - 0.5, vec2(0.5 - uBorderRadius), uBorderRadius);
          float alpha = 1.0 - smoothstep(-0.002, 0.002, d);
          gl_FragColor = vec4(color.rgb, alpha);
        }
      `,
      uniforms: {
        tMap: { value: texture },
        uPlaneSizes: { value: [0, 0] },
        uImageSizes: { value: [1, 1] },
        uSpeed: { value: 0 },
        uTime: { value: 100 * Math.random() },
        uBorderRadius: { value: this.borderRadius },
      },
      transparent: true,
    });

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = this.image;
    img.onload = () => {
      texture.image = img;
      this.program.uniforms.uImageSizes.value = [img.naturalWidth, img.naturalHeight];
    };
  }

  createMesh() {
    this.plane = new Mesh(this.gl, {
      geometry: this.geometry,
      program: this.program,
    });
    this.plane.setParent(this.scene);
  }

  createTitle() {
    this.title = new Title({
      gl: this.gl,
      plane: this.plane,
      text: this.text,
      textColor: this.textColor,
      font: this.font,
    });
  }

  update(scroll: any, direction: "left" | "right") {
    this.plane.position.x = this.x - scroll.current - this.extra;

    const x = this.plane.position.x;
    const H = this.viewport.width / 2;

    if (this.bend === 0) {
      this.plane.position.y = 0;
      this.plane.rotation.z = 0;
    } else {
      const B_abs = Math.abs(this.bend);
      const R = (H * H + B_abs * B_abs) / (2 * B_abs);
      const effectiveX = Math.min(Math.abs(x), H);
      const arc = R - Math.sqrt(R * R - effectiveX * effectiveX);

      if (this.bend > 0) {
        this.plane.position.y = -arc;
        this.plane.rotation.z = -Math.sign(x) * Math.asin(effectiveX / R);
      } else {
        this.plane.position.y = arc;
        this.plane.rotation.z = Math.sign(x) * Math.asin(effectiveX / R);
      }
    }

    this.speed = scroll.current - scroll.last;
    this.program.uniforms.uTime.value += 0.04;
    this.program.uniforms.uSpeed.value = this.speed;

    const planeOffset = this.plane.scale.x / 2;
    const viewportOffset = this.viewport.width / 2;
    this.isBefore = this.plane.position.x + planeOffset < -viewportOffset;
    this.isAfter = this.plane.position.x - planeOffset > viewportOffset;

    if (direction === "right" && this.isBefore) {
      this.extra -= this.widthTotal;
      this.isBefore = this.isAfter = false;
    }

    if (direction === "left" && this.isAfter) {
      this.extra += this.widthTotal;
      this.isBefore = this.isAfter = false;
    }
  }

  onResize({ screen, viewport }: any = {}) {
    if (screen) this.screen = screen;
    if (viewport) this.viewport = viewport;

    this.scale = this.screen.height / 1500;
    this.plane.scale.y = (this.viewport.height * (900 * this.scale)) / this.screen.height;
    this.plane.scale.x = (this.viewport.width * (700 * this.scale)) / this.screen.width;
    this.plane.program.uniforms.uPlaneSizes.value = [this.plane.scale.x, this.plane.scale.y];
    this.padding = 2;
    this.width = this.plane.scale.x + this.padding;
    this.widthTotal = this.width * this.length;
    this.x = this.width * this.index;
  }
}

class GalleryApp {
  container: HTMLDivElement;
  items: GalleryItem[];
  onSelect: (item: WorkItem) => void;
  scrollSpeed: number;
  scroll: any;
  renderer!: Renderer;
  gl!: any;
  camera!: Camera;
  scene!: Transform;
  screen!: { width: number; height: number };
  viewport!: { width: number; height: number };
  planeGeometry!: Plane;
  medias?: Media[];
  mediasImages?: GalleryItem[];
  raf = 0;
  isDown = false;
  start = 0;
  moved = false;
  pressPoint = { x: 0, y: 0 };
  onCheckDebounce: () => void;
  boundOnResize!: () => void;
  boundOnWheel!: (event: WheelEvent) => void;
  boundOnTouchDown!: (event: MouseEvent | TouchEvent) => void;
  boundOnTouchMove!: (event: MouseEvent | TouchEvent) => void;
  boundOnTouchUp!: () => void;
  boundOnKeyDown!: (event: KeyboardEvent) => void;

  constructor(
    container: HTMLDivElement,
    {
      items,
      bend,
      textColor = "#ffffff",
      borderRadius = 0,
      font = DEFAULT_FONT,
      scrollSpeed = 2,
      scrollEase = 0.05,
      onSelect,
    }: any = {},
  ) {
    this.container = container;
    this.items = items;
    this.onSelect = onSelect;
    this.scrollSpeed = scrollSpeed;
    this.scroll = { ease: scrollEase, current: 0, target: 0, last: 0 };
    this.onCheckDebounce = debounce(this.onCheck, 200);
    autoBind(this);
    this.createRenderer();
    this.createCamera();
    this.createScene();
    this.onResize();
    this.createGeometry();
    this.createMedias(items, bend, textColor, borderRadius, font);
    this.update();
    this.addEventListeners();
  }

  createRenderer() {
    this.renderer = new Renderer({
      alpha: true,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
    });
    this.gl = this.renderer.gl;
    this.gl.clearColor(0, 0, 0, 0);
    this.container.appendChild(this.gl.canvas);
  }

  createCamera() {
    this.camera = new Camera(this.gl);
    this.camera.fov = 45;
    this.camera.position.z = 20;
  }

  createScene() {
    this.scene = new Transform();
  }

  createGeometry() {
    this.planeGeometry = new Plane(this.gl, {
      heightSegments: 50,
      widthSegments: 100,
    });
  }

  createMedias(items: GalleryItem[], bend = 1, textColor: string, borderRadius: number, font: string) {
    this.mediasImages = items.concat(items);
    this.medias = this.mediasImages.map((data, index) => {
      return new Media({
        geometry: this.planeGeometry,
        gl: this.gl,
        image: data.image,
        index,
        length: this.mediasImages?.length ?? 0,
        scene: this.scene,
        screen: this.screen,
        text: data.text,
        viewport: this.viewport,
        bend,
        textColor,
        borderRadius,
        font,
      });
    });
  }

  selectCurrent() {
    if (!this.medias?.length || !this.items.length) return;

    const currentMedia = this.medias.reduce((closest, media) => {
      return Math.abs(media.plane.position.x) < Math.abs(closest.plane.position.x) ? media : closest;
    }, this.medias[0]);

    const index = currentMedia.index % this.items.length;
    this.onSelect(this.items[index].work);
  }

  selectFromPoint(clientX: number, clientY: number) {
    if (!this.medias?.length || !this.items.length) return;

    const rect = this.container.getBoundingClientRect();
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;

    const hitMedia = this.medias
      .map((media) => {
        const screenX = ((media.plane.position.x + this.viewport.width / 2) / this.viewport.width) * this.screen.width;
        const screenY =
          ((this.viewport.height / 2 - media.plane.position.y) / this.viewport.height) * this.screen.height;
        const screenWidth = (media.plane.scale.x / this.viewport.width) * this.screen.width;
        const screenHeight = (media.plane.scale.y / this.viewport.height) * this.screen.height;
        const titleAllowance = screenHeight * 0.22;

        const left = screenX - screenWidth / 2;
        const right = screenX + screenWidth / 2;
        const top = screenY - screenHeight / 2;
        const bottom = screenY + screenHeight / 2 + titleAllowance;
        const isHit = localX >= left && localX <= right && localY >= top && localY <= bottom;

        return {
          media,
          isHit,
          distance: Math.hypot(localX - screenX, localY - screenY),
        };
      })
      .filter((candidate) => candidate.isHit)
      .sort((a, b) => a.distance - b.distance)[0];

    if (!hitMedia) {
      return;
    }

    const index = hitMedia.media.index % this.items.length;
    this.onSelect(this.items[index].work);
  }

  onTouchDown(event: MouseEvent | TouchEvent) {
    const point = "touches" in event ? event.touches[0] : event;
    this.isDown = true;
    this.moved = false;
    this.scroll.position = this.scroll.current;
    this.start = point.clientX;
    this.pressPoint = { x: point.clientX, y: point.clientY };
  }

  onTouchMove(event: MouseEvent | TouchEvent) {
    if (!this.isDown) return;
    const point = "touches" in event ? event.touches[0] : event;
    const delta = this.start - point.clientX;
    if (Math.abs(delta) > 6) this.moved = true;
    this.pressPoint = { x: point.clientX, y: point.clientY };
    this.scroll.target = this.scroll.position + delta * (this.scrollSpeed * 0.025);
  }

  onTouchUp() {
    if (!this.isDown) return;
    this.isDown = false;
    if (!this.moved) {
      this.selectFromPoint(this.pressPoint.x, this.pressPoint.y);
    }
    this.onCheck();
  }

  onWheel(event: WheelEvent) {
    const delta = event.deltaY;
    this.scroll.target += (delta > 0 ? this.scrollSpeed : -this.scrollSpeed) * 0.2;
    this.onCheckDebounce();
  }

  onKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        this.scroll.target += this.scrollSpeed * 5;
        this.onCheckDebounce();
        break;
      case "ArrowLeft":
        event.preventDefault();
        this.scroll.target -= this.scrollSpeed * 5;
        this.onCheckDebounce();
        break;
      case "Enter":
        event.preventDefault();
        this.selectCurrent();
        break;
      case "Home":
        event.preventDefault();
        this.scroll.target = 0;
        this.onCheckDebounce();
        break;
    }
  }

  onCheck() {
    if (!this.medias?.[0]) return;
    const width = this.medias[0].width;
    const itemIndex = Math.round(Math.abs(this.scroll.target) / width);
    const item = width * itemIndex;
    this.scroll.target = this.scroll.target < 0 ? -item : item;
  }

  onResize() {
    this.screen = {
      width: this.container.clientWidth,
      height: this.container.clientHeight,
    };
    this.renderer?.setSize(this.screen.width, this.screen.height);
    this.camera?.perspective({
      aspect: this.screen.width / this.screen.height,
    });
    const fov = (this.camera.fov * Math.PI) / 180;
    const height = 2 * Math.tan(fov / 2) * this.camera.position.z;
    const width = height * this.camera.aspect;
    this.viewport = { width, height };

    if (this.medias) {
      this.medias.forEach((media) => media.onResize({ screen: this.screen, viewport: this.viewport }));
    }
  }

  update() {
    this.scroll.current = lerp(this.scroll.current, this.scroll.target, this.scroll.ease);
    const direction = this.scroll.current > this.scroll.last ? "right" : "left";
    this.medias?.forEach((media) => media.update(this.scroll, direction));
    this.renderer.render({ scene: this.scene, camera: this.camera });
    this.scroll.last = this.scroll.current;
    this.raf = window.requestAnimationFrame(this.update);
  }

  addEventListeners() {
    this.boundOnResize = this.onResize;
    this.boundOnWheel = this.onWheel;
    this.boundOnTouchDown = this.onTouchDown;
    this.boundOnTouchMove = this.onTouchMove;
    this.boundOnTouchUp = this.onTouchUp;
    this.boundOnKeyDown = this.onKeyDown;

    window.addEventListener("resize", this.boundOnResize);
    this.container.addEventListener("wheel", this.boundOnWheel, { passive: true });
    this.container.addEventListener("mousedown", this.boundOnTouchDown);
    window.addEventListener("mousemove", this.boundOnTouchMove);
    window.addEventListener("mouseup", this.boundOnTouchUp);
    this.container.addEventListener("touchstart", this.boundOnTouchDown, { passive: true });
    window.addEventListener("touchmove", this.boundOnTouchMove, { passive: true });
    window.addEventListener("touchend", this.boundOnTouchUp);
    this.container.addEventListener("keydown", this.boundOnKeyDown);
  }

  destroy() {
    window.cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.boundOnResize);
    this.container.removeEventListener("wheel", this.boundOnWheel);
    this.container.removeEventListener("mousedown", this.boundOnTouchDown);
    window.removeEventListener("mousemove", this.boundOnTouchMove);
    window.removeEventListener("mouseup", this.boundOnTouchUp);
    this.container.removeEventListener("touchstart", this.boundOnTouchDown);
    window.removeEventListener("touchmove", this.boundOnTouchMove);
    window.removeEventListener("touchend", this.boundOnTouchUp);
    this.container.removeEventListener("keydown", this.boundOnKeyDown);

    const canvas = this.renderer?.gl?.canvas as HTMLCanvasElement | undefined;
    if (canvas?.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
  }
}

function ReactBitsCircularGallery({
  items,
  bend = 3,
  textColor = "#ffffff",
  borderRadius = 0.05,
  font = DEFAULT_FONT,
  scrollSpeed = 2,
  scrollEase = 0.05,
  onSelect,
}: any) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const app = new GalleryApp(containerRef.current, {
      items,
      bend,
      textColor,
      borderRadius,
      font,
      scrollSpeed,
      scrollEase,
      onSelect,
    });

    return () => app.destroy();
  }, [items, bend, textColor, borderRadius, font, scrollSpeed, scrollEase, onSelect]);

  return (
    <div
      className="circular-gallery"
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label="作品圆形画廊"
    />
  );
}

export function CircularGallery({ items, onSelect }: CircularGalleryProps) {
  const galleryItems = useMemo(
    () =>
      items.map((item) => ({
        image: item.cover,
        text: item.title,
        work: item,
      })),
    [items],
  );
  const galleryTitleFont = useMemo(() => getBrandCanvasFont(), []);

  return (
    <div className="relative">
      <div className="mb-8 flex flex-col gap-5 border-t border-[color:var(--line)] pt-7 md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <p className="text-xs tracking-[0.36em] text-[color:var(--ink-700)] uppercase">
          Circular Gallery / 01—04
          </p>
          <h3 className="font-heading text-[2.2rem] text-[color:var(--ink-900)]">
            以弧形轨道展开的作品卷册
          </h3>
        </div>
        <p className="max-w-md text-right text-sm leading-7 text-[color:var(--ink-800)]/78">
          滚轮、左右拖拽或方向键切换作品；按 Enter 或点击当前画面进入独立详情页。
        </p>
      </div>

      <div className="works-gallery-shell relative -mx-6 h-[440px] overflow-hidden border-y border-[color:var(--line)] sm:mx-0 md:h-[600px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_48%,rgba(20,34,43,0.16),transparent_34%),radial-gradient(circle_at_50%_88%,rgba(244,246,242,0.48),transparent_46%)]"
        />
        <ReactBitsCircularGallery
          items={galleryItems}
          bend={3}
          textColor={DEFAULT_TITLE_COLOR}
          borderRadius={0.05}
          scrollEase={0.02}
          scrollSpeed={2}
          font={galleryTitleFont}
          onSelect={onSelect}
        />
      </div>
    </div>
  );
}
