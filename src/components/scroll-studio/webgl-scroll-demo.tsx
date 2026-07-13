"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from "ogl";

export interface WebglScrollDemoProps {
  progress: number;
  cover: string;
  title: string;
}

type ScrollEngine = {
  gl: WebGLRenderingContext | WebGL2RenderingContext;
  program: Program;
  texture: Texture;
  requestRender: () => void;
};

const PAPER_WIDTH = 5;
const PAPER_HEIGHT = 2.62;

const vertexShader = /* glsl */ `
  precision highp float;

  attribute vec3 position;
  attribute vec2 uv;

  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uProgress;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vCurl;
  varying float vVisible;

  const float PI = 3.141592653589793;
  const float PAPER_WIDTH = 5.0;

  void main() {
    float progress = clamp(uProgress, 0.0, 1.0);
    float visibleLength = progress * PAPER_WIDTH;
    float paperX = uv.x * PAPER_WIDTH;
    float radius = mix(0.16, 0.30, smoothstep(0.0, 0.55, progress));
    float maxAngle = mix(0.72 * PI, 1.05 * PI, smoothstep(0.08, 0.82, progress));
    float arcLength = radius * maxAngle;
    float curlStart = max(0.0, visibleLength - arcLength);
    float distanceAlongCurl = max(0.0, paperX - curlStart);
    float theta = min(distanceAlongCurl / radius, maxAngle);
    float isCurled = step(curlStart, paperX);

    vec3 displaced = position;
    float flatX = paperX - PAPER_WIDTH * 0.5;
    float curledX = curlStart + radius * sin(theta) - PAPER_WIDTH * 0.5;
    displaced.x = mix(flatX, curledX, isCurled);
    displaced.z = mix(0.0, radius * (1.0 - cos(theta)), isCurled);

    // The tangent of the cylindrical arc gives an analytic paper normal.
    vec3 curledNormal = normalize(vec3(-sin(theta), 0.0, cos(theta)));
    vNormal = normalize(mix(vec3(0.0, 0.0, 1.0), curledNormal, isCurled));
    vCurl = isCurled * smoothstep(0.0, arcLength, distanceAlongCurl);
    vVisible = progress - uv.x;
    vUv = uv;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform sampler2D tMap;
  uniform float uTextureReady;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vCurl;
  varying float vVisible;

  void main() {
    if (vVisible < 0.0) discard;

    vec4 cover = texture2D(tMap, vUv);
    vec3 paper = vec3(0.90, 0.865, 0.76);
    vec3 textureColor = mix(paper, cover.rgb, uTextureReady * 0.88);
    vec3 lightDirection = normalize(vec3(-0.38, 0.48, 0.79));
    float diffuse = dot(normalize(vNormal), lightDirection) * 0.5 + 0.5;
    float cylinderShade = mix(0.66, 1.13, diffuse);
    float edgeShade = 1.0 - 0.20 * smoothstep(0.68, 1.0, vCurl);
    float fibre = 0.985 + 0.015 * sin(vUv.y * 920.0 + vUv.x * 37.0);
    float border = smoothstep(0.0, 0.025, vUv.y) * smoothstep(0.0, 0.025, 1.0 - vUv.y);
    vec3 color = textureColor * cylinderShade * edgeShade * fibre;
    color *= mix(0.78, 1.0, border);

    gl_FragColor = vec4(color, cover.a * 0.985);
  }
`;

function clampProgress(progress: number) {
  return Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
}

function createPaperPixel() {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#e6dcc2";
    context.fillRect(0, 0, 1, 1);
  }
  return canvas;
}

export function WebglScrollDemo({ progress, cover, title }: WebglScrollDemoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ScrollEngine | null>(null);
  const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null);
  const safeProgress = clampProgress(progress);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: Renderer;
    let frame = 0;
    let availabilityFrame = 0;
    let disposed = false;
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full drop-shadow-[0_24px_22px_rgba(25,35,39,0.22)]";
    canvas.setAttribute("aria-hidden", "true");

    try {
      renderer = new Renderer({
        canvas,
        alpha: true,
        antialias: true,
        depth: true,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,
      });
    } catch {
      availabilityFrame = window.requestAnimationFrame(() => setWebglAvailable(false));
      return () => window.cancelAnimationFrame(availabilityFrame);
    }

    const gl = renderer.gl;
    if (!gl) {
      availabilityFrame = window.requestAnimationFrame(() => setWebglAvailable(false));
      return () => window.cancelAnimationFrame(availabilityFrame);
    }

    container.appendChild(canvas);
    gl.clearColor(0, 0, 0, 0);

    const camera = new Camera(gl, { fov: 35, near: 0.1, far: 100 });
    camera.position.set(0, 0, 6);
    const scene = new Transform();
    const geometry = new Plane(gl, {
      width: PAPER_WIDTH,
      height: PAPER_HEIGHT,
      widthSegments: 180,
      heightSegments: 24,
    });
    const texture = new Texture(gl, {
      image: createPaperPixel(),
      generateMipmaps: false,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
    });
    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        tMap: { value: texture },
        uProgress: { value: 0 },
        uTextureReady: { value: 0 },
      },
      transparent: true,
      cullFace: null,
      depthTest: true,
      depthWrite: true,
    });
    const mesh = new Mesh(gl, { geometry, program, frustumCulled: false });
    mesh.rotation.x = -0.055;
    mesh.setParent(scene);

    const render = () => {
      frame = 0;
      if (!disposed) renderer.render({ scene, camera, sort: false });
    };
    const requestRender = () => {
      if (!disposed && frame === 0) frame = window.requestAnimationFrame(render);
    };
    const resize = () => {
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      renderer.dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setSize(width, height);
      camera.perspective({ aspect: width / height });

      const viewHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      const viewWidth = viewHeight * camera.aspect;
      const scale = Math.min(viewWidth / 5.8, viewHeight / 3.55);
      mesh.scale.set(scale, scale, scale);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(resize);
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (!disposed) setWebglAvailable(false);
    };

    canvas.addEventListener("webglcontextlost", handleContextLost);
    resizeObserver.observe(container);
    engineRef.current = { gl, program, texture, requestRender };
    availabilityFrame = window.requestAnimationFrame(() => setWebglAvailable(true));
    resize();

    return () => {
      disposed = true;
      engineRef.current = null;
      resizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      if (frame) window.cancelAnimationFrame(frame);
      if (availabilityFrame) window.cancelAnimationFrame(availabilityFrame);
      geometry.remove();
      program.remove();
      gl.deleteTexture(texture.texture);
      canvas.remove();
    };
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.program.uniforms.uProgress.value = safeProgress;
    engine.requestRender();
  }, [safeProgress]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    let cancelled = false;
    const image = new Image();
    image.decoding = "async";
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (cancelled) return;
      engine.texture.image = image;
      engine.texture.needsUpdate = true;
      engine.program.uniforms.uTextureReady.value = 1;
      engine.requestRender();
    };
    image.onerror = () => {
      if (cancelled) return;
      engine.program.uniforms.uTextureReady.value = 0;
      engine.requestRender();
    };
    image.src = cover;

    return () => {
      cancelled = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [cover]);

  const rollerPosition = `${7 + safeProgress * 86}%`;

  return (
    <div
      className="relative h-[22rem] overflow-hidden border-y border-[color:var(--line-strong)] bg-[rgba(220,226,223,0.5)] sm:h-[27rem]"
      role="img"
      aria-label={`WebGL 网格卷曲画卷演示：${title}，展开 ${Math.round(safeProgress * 100)}%`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(255,255,255,0.96),rgba(226,231,227,0.46)_55%,rgba(43,62,74,0.14))]" />
      <div ref={containerRef} className="absolute inset-0" />

      {webglAvailable === false && (
        <div className="absolute inset-8 flex items-center justify-center border border-[rgba(121,98,55,0.32)] bg-[#e8e0cf] px-8 text-center shadow-[0_22px_40px_rgba(32,42,46,0.18)]">
          <div>
            <p className="text-[0.58rem] tracking-[0.3em] text-[color:var(--gold-deep)] uppercase">WebGL unavailable</p>
            <p className="mt-4 font-heading text-2xl text-[color:var(--ink-950)] sm:text-4xl">{title}</p>
          </div>
        </div>
      )}

      {webglAvailable !== false && (
        <>
          <div className="pointer-events-none absolute top-1/2 left-[7%] h-[68%] w-7 -translate-x-1/2 -translate-y-1/2 sm:w-9" aria-hidden="true">
            <div className="absolute inset-x-1 -top-5 h-7 rounded-t-full bg-[linear-gradient(90deg,#59462d,#c5a66c_45%,#e0c98e_58%,#59462d)] shadow-md" />
            <div className="absolute inset-x-1 -bottom-5 h-7 rounded-b-full bg-[linear-gradient(90deg,#59462d,#c5a66c_45%,#e0c98e_58%,#59462d)] shadow-md" />
            <div className="absolute inset-0 rounded-sm bg-[linear-gradient(90deg,#473622,#967747_36%,#d1b576_55%,#544029)] shadow-[0_10px_22px_rgba(28,21,13,0.32)]" />
          </div>
          <div
            className="pointer-events-none absolute top-1/2 h-[68%] w-7 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-75 sm:w-9"
            style={{ left: rollerPosition }}
            aria-hidden="true"
          >
            <div className="absolute inset-x-1 -top-5 h-7 rounded-t-full bg-[linear-gradient(90deg,#59462d,#c5a66c_45%,#e0c98e_58%,#59462d)] shadow-md" />
            <div className="absolute inset-x-1 -bottom-5 h-7 rounded-b-full bg-[linear-gradient(90deg,#59462d,#c5a66c_45%,#e0c98e_58%,#59462d)] shadow-md" />
            <div className="absolute inset-0 rounded-sm bg-[linear-gradient(90deg,#473622,#967747_36%,#d1b576_55%,#544029)] shadow-[0_10px_22px_rgba(28,21,13,0.32)]" />
          </div>
          <div
            className="pointer-events-none absolute bottom-7 left-[11%] max-w-[58%] transition-opacity duration-150"
            style={{ opacity: Math.max(0, Math.min(1, (safeProgress - 0.2) / 0.25)) }}
          >
            <p className="text-[0.55rem] tracking-[0.28em] text-[color:var(--gold-deep)] uppercase">Subdivided paper mesh</p>
            <p className="mt-1 truncate font-heading text-lg text-[color:var(--ink-950)] sm:text-2xl">{title}</p>
          </div>
        </>
      )}

      <p className="absolute right-5 bottom-4 text-[0.58rem] tracking-[0.28em] text-[color:var(--ink-700)] uppercase">OGL / WebGL mesh</p>
    </div>
  );
}
