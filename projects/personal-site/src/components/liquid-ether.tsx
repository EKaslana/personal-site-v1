"use client";

import { useEffect, useRef } from "react";

interface LiquidEtherProps {
  mouseForce?: number;
  cursorSize?: number;
  isViscous?: boolean;
  viscous?: number;
  trailStrength?: number;
  trailLength?: number;
  ringIntensity?: number;
  inkDarkness?: number;
  inkOpacity?: number;
  colors?: string[];
  autoDemo?: boolean;
  autoSpeed?: number;
  autoIntensity?: number;
  isBounce?: boolean;
  resolution?: number;
}

function hexToRgb(hex: string) {
  const normalized = hex.replace("#", "");
  const value = parseInt(
    normalized.length === 3
      ? normalized
          .split("")
          .map((char) => char + char)
          .join("")
      : normalized,
    16,
  );

  return [
    ((value >> 16) & 255) / 255,
    ((value >> 8) & 255) / 255,
    (value & 255) / 255,
  ];
}

function createShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("LiquidEther: unable to create shader.");

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`LiquidEther shader error: ${message}`);
  }

  return shader;
}

function createProgram(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  if (!program) throw new Error("LiquidEther: unable to create program.");

  gl.attachShader(program, createShader(gl, gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, createShader(gl, gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`LiquidEther program error: ${message}`);
  }

  return program;
}

export function LiquidEther({
  mouseForce = 7,
  cursorSize = 80,
  isViscous = true,
  viscous = 20,
  trailStrength = 0.55,
  trailLength = 1,
  ringIntensity = 0.18,
  inkDarkness = 1,
  inkOpacity = 0.58,
  colors = ["#000000", "#000000", "#66967d"],
  autoDemo = false,
  autoSpeed = 0.5,
  autoIntensity = 1.7,
  isBounce = false,
  resolution = 0.75,
}: LiquidEtherProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({
    x: 0.5,
    y: 0.5,
    tx: 0.5,
    ty: 0.5,
    trailX: 0.5,
    trailY: 0.5,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", {
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: false,
    });

    if (!canvas || !gl) return;

    const vertex = `
      attribute vec2 aPosition;
      varying vec2 vUv;
      void main() {
        vUv = aPosition * 0.5 + 0.5;
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const fragment = `
      precision highp float;

      varying vec2 vUv;
      uniform vec2 uResolution;
      uniform vec2 uMouse;
      uniform vec2 uTrailMouse;
      uniform float uTime;
      uniform float uMouseForce;
      uniform float uCursorSize;
      uniform float uViscous;
      uniform float uIsViscous;
      uniform float uTrailStrength;
      uniform float uRingIntensity;
      uniform float uInkDarkness;
      uniform float uInkOpacity;
      uniform float uAutoIntensity;
      uniform float uIsBounce;
      uniform float uPointerActive;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uColorC;

      float segmentDistance(vec2 p, vec2 a, vec2 b) {
        vec2 pa = p - a;
        vec2 ba = b - a;
        float denom = max(dot(ba, ba), 0.0001);
        float h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
        return length(pa - ba * h);
      }

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float value = 0.0;
        float amplitude = 0.5;
        for (int i = 0; i < 5; i++) {
          value += amplitude * noise(p);
          p *= 2.03;
          amplitude *= 0.5;
        }
        return value;
      }

      void main() {
        vec2 uv = vUv;
        vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
        vec2 p = (uv - 0.5) * aspect;
        vec2 mouse = (uMouse - 0.5) * aspect;
        vec2 trailMouse = (uTrailMouse - 0.5) * aspect;
        float d = distance(p, mouse);
        float trailDistance = segmentDistance(p, trailMouse, mouse);

        float size = max(uCursorSize / min(uResolution.x, uResolution.y), 0.015);
        float core = exp(-d * d / (size * size));
        float mouseInk = core * uMouseForce * uPointerActive;
        float trailWidth = max(size * 0.72, 0.012);
        float trailCore = exp(-pow(trailDistance / trailWidth, 2.0));
        float trailMotion = clamp(distance(mouse, trailMouse) / max(size * 2.4, 0.001), 0.0, 1.0);
        float trailInk = trailCore * trailMotion * uTrailStrength * uPointerActive;
        float ring = exp(-pow((d - size * 1.45) / max(size * 0.48, 0.01), 2.0));
        float ripple = sin((d * 42.0) - uTime * 3.2) * exp(-d * 7.5) * uPointerActive;
        float viscousTrail = uIsViscous * fbm(p * (uViscous * 0.12) - vec2(uTime * 0.08, uTime * 0.05));
        float autoFlow = fbm(p * 2.8 + vec2(uTime * 0.12, -uTime * 0.08)) * uAutoIntensity;
        float bounce = uIsBounce * sin((uv.x + uv.y + uTime * 0.4) * 9.0) * 0.05;

        vec2 warp = vec2(
          fbm(p * 4.0 + uTime * 0.08),
          fbm(p * 4.0 - uTime * 0.06)
        ) - 0.5;

        float ink = fbm((p + warp * 0.22 + ripple * 0.018) * 3.8);
        ink += mouseInk * 0.12;
        ink += trailInk * 0.32;
        ink += ring * uRingIntensity * uPointerActive;
        ink += ripple * 0.19;
        ink += viscousTrail * 0.2;
        ink += autoFlow * 0.22;
        ink += bounce;
        ink *= uInkDarkness;

        vec3 color = mix(uColorA, uColorC, smoothstep(0.28, 1.15, ink));
        color = mix(color, uColorB, smoothstep(0.58, 1.3, ink + mouseInk * 0.08));
        color = mix(color, uColorB, clamp(trailInk * 0.24, 0.0, 0.22));

        float edgePresence = smoothstep(0.34, 0.9, ink + mouseInk * 0.04 + trailInk * 0.3);
        float alpha = smoothstep(0.3, 1.08, ink) * 0.42 + mouseInk * 0.02 + trailInk * 0.055;
        alpha = clamp(alpha * uInkOpacity * edgePresence, 0.0, max(uInkOpacity, 0.08));

        gl_FragColor = vec4(color, alpha);
      }
    `;

    const program = createProgram(gl, vertex, fragment);
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const aPosition = gl.getAttribLocation(program, "aPosition");
    const uniforms = {
      resolution: gl.getUniformLocation(program, "uResolution"),
      mouse: gl.getUniformLocation(program, "uMouse"),
      trailMouse: gl.getUniformLocation(program, "uTrailMouse"),
      time: gl.getUniformLocation(program, "uTime"),
      mouseForce: gl.getUniformLocation(program, "uMouseForce"),
      cursorSize: gl.getUniformLocation(program, "uCursorSize"),
      viscous: gl.getUniformLocation(program, "uViscous"),
      isViscous: gl.getUniformLocation(program, "uIsViscous"),
      trailStrength: gl.getUniformLocation(program, "uTrailStrength"),
      ringIntensity: gl.getUniformLocation(program, "uRingIntensity"),
      inkDarkness: gl.getUniformLocation(program, "uInkDarkness"),
      inkOpacity: gl.getUniformLocation(program, "uInkOpacity"),
      autoIntensity: gl.getUniformLocation(program, "uAutoIntensity"),
      isBounce: gl.getUniformLocation(program, "uIsBounce"),
      pointerActive: gl.getUniformLocation(program, "uPointerActive"),
      colorA: gl.getUniformLocation(program, "uColorA"),
      colorB: gl.getUniformLocation(program, "uColorB"),
      colorC: gl.getUniformLocation(program, "uColorC"),
    };

    let animationFrame = 0;
    const colorA = hexToRgb(colors[0] ?? "#000000");
    const colorB = hexToRgb(colors[1] ?? "#000000");
    const colorC = hexToRgb(colors[2] ?? "#66967d");

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const width = Math.max(1, rect?.width ?? window.innerWidth);
      const height = Math.max(1, rect?.height ?? window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2) * resolution;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const render = (time: number) => {
      const pointer = pointerRef.current;
      if (autoDemo && !pointer.active) {
        pointer.tx = 0.5 + Math.cos(time * 0.001 * autoSpeed) * 0.26;
        pointer.ty = 0.5 + Math.sin(time * 0.001 * autoSpeed * 0.8) * 0.18;
      }

      const ease = isViscous ? 1 / Math.max(viscous, 1) : 0.18;
      const trailEase = Math.min(0.18, Math.max(0.018, ease / Math.max(trailLength * 2.8, 0.4)));
      pointer.x += (pointer.tx - pointer.x) * ease;
      pointer.y += (pointer.ty - pointer.y) * ease;
      pointer.trailX += (pointer.x - pointer.trailX) * trailEase;
      pointer.trailY += (pointer.y - pointer.trailY) * trailEase;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.enableVertexAttribArray(aPosition);
      gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform2f(uniforms.mouse, pointer.x, 1 - pointer.y);
      gl.uniform2f(uniforms.trailMouse, pointer.trailX, 1 - pointer.trailY);
      gl.uniform1f(uniforms.time, time * 0.001);
      gl.uniform1f(uniforms.mouseForce, mouseForce);
      gl.uniform1f(uniforms.cursorSize, cursorSize);
      gl.uniform1f(uniforms.viscous, viscous);
      gl.uniform1f(uniforms.isViscous, isViscous ? 1 : 0);
      gl.uniform1f(uniforms.trailStrength, trailStrength);
      gl.uniform1f(uniforms.ringIntensity, ringIntensity);
      gl.uniform1f(uniforms.inkDarkness, inkDarkness);
      gl.uniform1f(uniforms.inkOpacity, inkOpacity);
      gl.uniform1f(uniforms.autoIntensity, autoIntensity);
      gl.uniform1f(uniforms.isBounce, isBounce ? 1 : 0);
      gl.uniform1f(uniforms.pointerActive, pointer.active ? 1 : 0);
      gl.uniform3f(uniforms.colorA, colorA[0], colorA[1], colorA[2]);
      gl.uniform3f(uniforms.colorB, colorB[0], colorB[1], colorB[2]);
      gl.uniform3f(uniforms.colorC, colorC[0], colorC[1], colorC[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      animationFrame = window.requestAnimationFrame(render);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.tx = (event.clientX - rect.left) / rect.width;
      pointerRef.current.ty = (event.clientY - rect.top) / rect.height;
      pointerRef.current.active = true;
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerleave", handlePointerLeave);
    animationFrame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      gl.deleteProgram(program);
      if (positionBuffer) gl.deleteBuffer(positionBuffer);
    };
  }, [
    autoDemo,
    autoIntensity,
    autoSpeed,
    colors,
    cursorSize,
    inkDarkness,
    inkOpacity,
    isBounce,
    isViscous,
    mouseForce,
    resolution,
    ringIntensity,
    trailLength,
    trailStrength,
    viscous,
  ]);

  return <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />;
}
