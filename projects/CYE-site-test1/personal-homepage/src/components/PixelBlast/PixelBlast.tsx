import { Effect, EffectComposer, EffectPass, RenderPass } from 'postprocessing'
import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import * as THREE from 'three'
import './PixelBlast.css'

type PixelBlastVariant = 'square' | 'circle' | 'triangle' | 'diamond'

type PixelBlastProps = {
  variant?: PixelBlastVariant
  pixelSize?: number
  color?: string
  className?: string
  style?: CSSProperties
  antialias?: boolean
  patternScale?: number
  patternDensity?: number
  liquid?: boolean
  liquidStrength?: number
  liquidRadius?: number
  liquidWobbleSpeed?: number
  pixelSizeJitter?: number
  enableRipples?: boolean
  rippleIntensityScale?: number
  rippleThickness?: number
  rippleSpeed?: number
  autoPauseOffscreen?: boolean
  speed?: number
  transparent?: boolean
  edgeFade?: number
  noiseAmount?: number
  hoverRevealRadius?: number
  hoverRevealSoftness?: number
}

type TouchPoint = {
  x: number
  y: number
  age: number
  force: number
  vx: number
  vy: number
}

type TouchTexture = ReturnType<typeof createTouchTexture>

type RuntimeState = {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.OrthographicCamera
  material: THREE.ShaderMaterial
  resizeObserver: ResizeObserver
  intersectionObserver?: IntersectionObserver
  raf: number
  quad: THREE.Mesh
  startTime: number
  uniforms: {
    uResolution: { value: THREE.Vector2 }
    uTime: { value: number }
    uColor: { value: THREE.Color }
    uClickPos: { value: THREE.Vector2[] }
    uClickTimes: { value: Float32Array }
    uShapeType: { value: number }
    uPixelSize: { value: number }
    uScale: { value: number }
    uDensity: { value: number }
    uPixelJitter: { value: number }
    uEnableRipples: { value: number }
    uRippleSpeed: { value: number }
    uRippleThickness: { value: number }
    uRippleIntensity: { value: number }
    uEdgeFade: { value: number }
    uPointerPos: { value: THREE.Vector2 }
    uPointerActive: { value: number }
    uPointerRadius: { value: number }
    uPointerSoftness: { value: number }
  }
  composer?: EffectComposer
  touch?: TouchTexture
  liquidEffect?: Effect
  clickIx: number
  handleWindowPointerDown: (event: PointerEvent | MouseEvent) => void
  handleWindowPointerMove: (event: PointerEvent | MouseEvent) => void
  handleWindowLeave: () => void
}

const SHAPE_MAP: Record<PixelBlastVariant, number> = {
  square: 0,
  circle: 1,
  triangle: 2,
  diamond: 3,
}

const MAX_CLICKS = 10

const VERTEX_SRC = `
void main() {
  gl_Position = vec4(position, 1.0);
}
`

const FRAGMENT_SRC = `
precision highp float;

uniform vec3  uColor;
uniform vec2  uResolution;
uniform float uTime;
uniform float uPixelSize;
uniform float uScale;
uniform float uDensity;
uniform float uPixelJitter;
uniform int   uEnableRipples;
uniform float uRippleSpeed;
uniform float uRippleThickness;
uniform float uRippleIntensity;
uniform float uEdgeFade;
uniform vec2  uPointerPos;
uniform float uPointerActive;
uniform float uPointerRadius;
uniform float uPointerSoftness;

uniform int   uShapeType;
const int SHAPE_SQUARE   = 0;
const int SHAPE_CIRCLE   = 1;
const int SHAPE_TRIANGLE = 2;
const int SHAPE_DIAMOND  = 3;

const int   MAX_CLICKS = 10;

uniform vec2  uClickPos  [MAX_CLICKS];
uniform float uClickTimes[MAX_CLICKS];

out vec4 fragColor;

float Bayer2(vec2 a) {
  a = floor(a);
  return fract(a.x / 2. + a.y * a.y * .75);
}
#define Bayer4(a) (Bayer2(.5*(a))*0.25 + Bayer2(a))
#define Bayer8(a) (Bayer4(.5*(a))*0.25 + Bayer2(a))

#define FBM_OCTAVES     5
#define FBM_LACUNARITY  1.25
#define FBM_GAIN        1.0

float hash11(float n){ return fract(sin(n)*43758.5453); }

float vnoise(vec3 p){
  vec3 ip = floor(p);
  vec3 fp = fract(p);
  float n000 = hash11(dot(ip + vec3(0.0,0.0,0.0), vec3(1.0,57.0,113.0)));
  float n100 = hash11(dot(ip + vec3(1.0,0.0,0.0), vec3(1.0,57.0,113.0)));
  float n010 = hash11(dot(ip + vec3(0.0,1.0,0.0), vec3(1.0,57.0,113.0)));
  float n110 = hash11(dot(ip + vec3(1.0,1.0,0.0), vec3(1.0,57.0,113.0)));
  float n001 = hash11(dot(ip + vec3(0.0,0.0,1.0), vec3(1.0,57.0,113.0)));
  float n101 = hash11(dot(ip + vec3(1.0,0.0,1.0), vec3(1.0,57.0,113.0)));
  float n011 = hash11(dot(ip + vec3(0.0,1.0,1.0), vec3(1.0,57.0,113.0)));
  float n111 = hash11(dot(ip + vec3(1.0,1.0,1.0), vec3(1.0,57.0,113.0)));
  vec3 w = fp*fp*fp*(fp*(fp*6.0-15.0)+10.0);
  float x00 = mix(n000, n100, w.x);
  float x10 = mix(n010, n110, w.x);
  float x01 = mix(n001, n101, w.x);
  float x11 = mix(n011, n111, w.x);
  float y0  = mix(x00, x10, w.y);
  float y1  = mix(x01, x11, w.y);
  return mix(y0, y1, w.z) * 2.0 - 1.0;
}

float fbm2(vec2 uv, float t){
  vec3 p = vec3(uv * uScale, t);
  float amp = 1.0;
  float freq = 1.0;
  float sum = 1.0;
  for (int i = 0; i < FBM_OCTAVES; ++i){
    sum  += amp * vnoise(p * freq);
    freq *= FBM_LACUNARITY;
    amp  *= FBM_GAIN;
  }
  return sum * 0.5 + 0.5;
}

float maskCircle(vec2 p, float cov){
  float r = sqrt(cov) * .25;
  float d = length(p - 0.5) - r;
  float aa = 0.5 * fwidth(d);
  return cov * (1.0 - smoothstep(-aa, aa, d * 2.0));
}

float maskTriangle(vec2 p, vec2 id, float cov){
  bool flip = mod(id.x + id.y, 2.0) > 0.5;
  if (flip) p.x = 1.0 - p.x;
  float r = sqrt(cov);
  float d  = p.y - r*(1.0 - p.x);
  float aa = fwidth(d);
  return cov * clamp(0.5 - d/aa, 0.0, 1.0);
}

float maskDiamond(vec2 p, float cov){
  float r = sqrt(cov) * 0.564;
  return step(abs(p.x - 0.49) + abs(p.y - 0.49), r);
}

void main(){
  float pixelSize = uPixelSize;
  vec2 fragCoord = gl_FragCoord.xy - uResolution * .5;
  float aspectRatio = uResolution.x / uResolution.y;

  vec2 pixelId = floor(fragCoord / pixelSize);
  vec2 pixelUV = fract(fragCoord / pixelSize);

  float cellPixelSize = 8.0 * pixelSize;
  vec2 cellId = floor(fragCoord / cellPixelSize);
  vec2 cellCoord = cellId * cellPixelSize;
  vec2 uv = cellCoord / uResolution * vec2(aspectRatio, 1.0);

  float base = fbm2(uv, uTime * 0.05);
  base = base * 0.5 - 0.65;
  float feed = base + (uDensity - 0.5) * 0.3;
  float reveal = 0.0;

  if (uPointerActive > 0.0 && uPointerPos.x >= 0.0) {
    vec2 pointerUv = (((uPointerPos - uResolution * .5 - cellPixelSize * .5) / uResolution)) * vec2(aspectRatio, 1.0);
    float pointerDistance = distance(uv, pointerUv);
    float innerRadius = max(uPointerRadius - uPointerSoftness, 0.0);
    reveal = 1.0 - smoothstep(innerRadius, uPointerRadius, pointerDistance);
    reveal *= uPointerActive;
  }

  feed *= reveal;

  float speed     = uRippleSpeed;
  float thickness = uRippleThickness;
  const float dampT = 1.0;
  const float dampR = 10.0;

  if (uEnableRipples == 1) {
    for (int i = 0; i < MAX_CLICKS; ++i){
      vec2 pos = uClickPos[i];
      if (pos.x < 0.0) continue;
      vec2 cuv = (((pos - uResolution * .5 - cellPixelSize * .5) / (uResolution))) * vec2(aspectRatio, 1.0);
      float t = max(uTime - uClickTimes[i], 0.0);
      float r = distance(uv, cuv);
      float waveR = speed * t;
      float ring  = exp(-pow((r - waveR) / thickness, 2.0));
      float atten = exp(-dampT * t) * exp(-dampR * r);
      feed = max(feed, ring * atten * uRippleIntensity);
    }
  }

  float bayer = Bayer8(fragCoord / uPixelSize) - 0.5;
  float bw = step(0.5, feed + bayer);

  float h = fract(sin(dot(floor(fragCoord / uPixelSize), vec2(127.1, 311.7))) * 43758.5453);
  float jitterScale = 1.0 + (h - 0.5) * uPixelJitter;
  float coverage = bw * jitterScale;
  float M;
  if      (uShapeType == SHAPE_CIRCLE)   M = maskCircle (pixelUV, coverage);
  else if (uShapeType == SHAPE_TRIANGLE) M = maskTriangle(pixelUV, pixelId, coverage);
  else if (uShapeType == SHAPE_DIAMOND)  M = maskDiamond(pixelUV, coverage);
  else                                   M = coverage;

  if (uEdgeFade > 0.0) {
    vec2 norm = gl_FragCoord.xy / uResolution;
    float edge = min(min(norm.x, norm.y), min(1.0 - norm.x, 1.0 - norm.y));
    float fade = smoothstep(0.0, uEdgeFade, edge);
    M *= fade;
  }

  vec3 color = uColor;
  vec3 srgbColor = mix(
    color * 12.92,
    1.055 * pow(color, vec3(1.0 / 2.4)) - 0.055,
    step(0.0031308, color)
  );
  fragColor = vec4(srgbColor, M);
}
`

function createTouchTexture() {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D context not available')

  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const texture = new THREE.Texture(canvas)
  texture.minFilter = THREE.LinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.generateMipmaps = false

  const trail: TouchPoint[] = []
  let last: { x: number; y: number } | null = null
  const maxAge = 64
  let radius = 0.1 * size
  const speed = 1 / maxAge

  const clear = () => {
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  const drawPoint = (point: TouchPoint) => {
    const pos = { x: point.x * size, y: (1 - point.y) * size }
    let intensity = 1
    const easeOutSine = (value: number) => Math.sin((value * Math.PI) / 2)
    const easeOutQuad = (value: number) => -value * (value - 2)

    if (point.age < maxAge * 0.3) intensity = easeOutSine(point.age / (maxAge * 0.3))
    else intensity = easeOutQuad(1 - (point.age - maxAge * 0.3) / (maxAge * 0.7)) || 0

    intensity *= point.force
    const color = `${((point.vx + 1) / 2) * 255}, ${((point.vy + 1) / 2) * 255}, ${intensity * 255}`
    const offset = size * 5
    ctx.shadowOffsetX = offset
    ctx.shadowOffsetY = offset
    ctx.shadowBlur = radius
    ctx.shadowColor = `rgba(${color},${0.22 * intensity})`
    ctx.beginPath()
    ctx.fillStyle = 'rgba(255, 0, 0, 1)'
    ctx.arc(pos.x - offset, pos.y - offset, radius, 0, Math.PI * 2)
    ctx.fill()
  }

  const addTouch = (norm: { x: number; y: number }) => {
    let force = 0
    let vx = 0
    let vy = 0

    if (last) {
      const dx = norm.x - last.x
      const dy = norm.y - last.y
      if (dx === 0 && dy === 0) return
      const dd = dx * dx + dy * dy
      const distance = Math.sqrt(dd)
      vx = dx / (distance || 1)
      vy = dy / (distance || 1)
      force = Math.min(dd * 10000, 1)
    }

    last = { x: norm.x, y: norm.y }
    trail.push({ x: norm.x, y: norm.y, age: 0, force, vx, vy })
  }

  const update = () => {
    clear()

    for (let index = trail.length - 1; index >= 0; index -= 1) {
      const point = trail[index]
      const factor = point.force * speed * (1 - point.age / maxAge)
      point.x += point.vx * factor
      point.y += point.vy * factor
      point.age += 1
      if (point.age > maxAge) trail.splice(index, 1)
    }

    for (const point of trail) drawPoint(point)
    texture.needsUpdate = true
  }

  return {
    canvas,
    texture,
    addTouch,
    update,
    set radiusScale(value: number) {
      radius = 0.1 * size * value
    },
    get radiusScale() {
      return radius / (0.1 * size)
    },
  }
}

function createLiquidEffect(texture: THREE.Texture, opts?: { strength?: number; freq?: number }) {
  const fragment = `
    uniform sampler2D uTexture;
    uniform float uStrength;
    uniform float uTime;
    uniform float uFreq;

    void mainUv(inout vec2 uv) {
      vec4 tex = texture2D(uTexture, uv);
      float vx = tex.r * 2.0 - 1.0;
      float vy = tex.g * 2.0 - 1.0;
      float intensity = tex.b;
      float wave = 0.5 + 0.5 * sin(uTime * uFreq + intensity * 6.2831853);
      float amt = uStrength * intensity * wave;
      uv += vec2(vx, vy) * amt;
    }
  `

  return new Effect('LiquidEffect', fragment, {
    uniforms: new Map<string, THREE.Uniform<any>>([
      ['uTexture', new THREE.Uniform(texture)],
      ['uStrength', new THREE.Uniform(opts?.strength ?? 0.025)],
      ['uTime', new THREE.Uniform(0)],
      ['uFreq', new THREE.Uniform(opts?.freq ?? 4.5)],
    ]),
  })
}

export function PixelBlast({
  variant = 'square',
  pixelSize = 4,
  color = '#B497CF',
  className,
  style,
  antialias = true,
  patternScale = 2.2,
  patternDensity = 1,
  liquid = true,
  liquidStrength = 0.14,
  liquidRadius = 1.35,
  liquidWobbleSpeed = 5.2,
  pixelSizeJitter = 0.42,
  enableRipples = true,
  rippleIntensityScale = 2.2,
  rippleThickness = 0.16,
  rippleSpeed = 0.48,
  autoPauseOffscreen = true,
  speed = 0.72,
  transparent = true,
  edgeFade = 0.18,
  noiseAmount = 0.045,
  hoverRevealRadius = 0.28,
  hoverRevealSoftness = 0.2,
}: PixelBlastProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const threeRef = useRef<RuntimeState | null>(null)
  const visibilityRef = useRef({ visible: true })
  const prevConfigRef = useRef<Record<string, unknown> | null>(null)
  const speedRef = useRef(speed)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    speedRef.current = speed

    const reinitConfig = { antialias, liquid, noiseAmount }
    const reinitKeys: Array<keyof typeof reinitConfig> = ['antialias', 'liquid', 'noiseAmount']
    const needsReinit =
      !threeRef.current ||
      !prevConfigRef.current ||
      reinitKeys.some((key) => prevConfigRef.current?.[key] !== reinitConfig[key])

    const mapEventToPixels = (event: PointerEvent | MouseEvent) => {
      const runtime = threeRef.current
      if (!runtime) return null
      const rect = container.getBoundingClientRect()
      const insideX = event.clientX >= rect.left && event.clientX <= rect.right
      const insideY = event.clientY >= rect.top && event.clientY <= rect.bottom
      if (!insideX || !insideY) return null

      const scaleX = runtime.renderer.domElement.width / rect.width
      const scaleY = runtime.renderer.domElement.height / rect.height
      const fx = (event.clientX - rect.left) * scaleX
      const fy = (rect.height - (event.clientY - rect.top)) * scaleY
      return { fx, fy, w: runtime.renderer.domElement.width, h: runtime.renderer.domElement.height }
    }

    if (needsReinit && threeRef.current) {
      teardownRuntime(threeRef.current, container)
      threeRef.current = null
    }

    if (!threeRef.current) {
      const canvas = document.createElement('canvas')
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias,
        alpha: true,
        powerPreference: 'high-performance',
      })
      renderer.domElement.style.width = '100%'
      renderer.domElement.style.height = '100%'
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      container.appendChild(renderer.domElement)
      if (transparent) renderer.setClearAlpha(0)
      else renderer.setClearColor(0x000000, 1)

      const uniforms = {
        uResolution: { value: new THREE.Vector2(0, 0) },
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(color) },
        uClickPos: { value: Array.from({ length: MAX_CLICKS }, () => new THREE.Vector2(-1, -1)) },
        uClickTimes: { value: new Float32Array(MAX_CLICKS) },
        uShapeType: { value: SHAPE_MAP[variant] ?? 0 },
        uPixelSize: { value: pixelSize * renderer.getPixelRatio() },
        uScale: { value: patternScale },
        uDensity: { value: patternDensity },
        uPixelJitter: { value: pixelSizeJitter },
        uEnableRipples: { value: enableRipples ? 1 : 0 },
        uRippleSpeed: { value: rippleSpeed },
        uRippleThickness: { value: rippleThickness },
        uRippleIntensity: { value: rippleIntensityScale },
        uEdgeFade: { value: edgeFade },
        uPointerPos: { value: new THREE.Vector2(-1, -1) },
        uPointerActive: { value: 0 },
        uPointerRadius: { value: hoverRevealRadius },
        uPointerSoftness: { value: hoverRevealSoftness },
      }

      const scene = new THREE.Scene()
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SRC,
        fragmentShader: FRAGMENT_SRC,
        uniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        glslVersion: THREE.GLSL3,
      })
      const quadGeometry = new THREE.PlaneGeometry(2, 2)
      const quad = new THREE.Mesh(quadGeometry, material)
      scene.add(quad)

      const setSize = () => {
        const width = container.clientWidth || 1
        const height = container.clientHeight || 1
        renderer.setSize(width, height, false)
        uniforms.uResolution.value.set(renderer.domElement.width, renderer.domElement.height)
        runtime.composer?.setSize(renderer.domElement.width, renderer.domElement.height)
        uniforms.uPixelSize.value = pixelSize * renderer.getPixelRatio()
      }

      const resizeObserver = new ResizeObserver(setSize)
      resizeObserver.observe(container)

      const intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          visibilityRef.current.visible = entry?.isIntersecting ?? true
        },
        { threshold: 0.08 },
      )
      intersectionObserver.observe(container)

      const randomFloat = () => {
        if (window.crypto?.getRandomValues) {
          const values = new Uint32Array(1)
          window.crypto.getRandomValues(values)
          return values[0] / 0xffffffff
        }
        return Math.random()
      }

      const timeOffset = randomFloat() * 1000
      let composer: EffectComposer | undefined
      let touch: TouchTexture | undefined
      let liquidEffect: Effect | undefined

      if (liquid) {
        touch = createTouchTexture()
        touch.radiusScale = liquidRadius
        composer = new EffectComposer(renderer)
        const renderPass = new RenderPass(scene, camera)
        liquidEffect = createLiquidEffect(touch.texture, {
          strength: liquidStrength,
          freq: liquidWobbleSpeed,
        })
        const effectPass = new EffectPass(camera, liquidEffect)
        effectPass.renderToScreen = true
        composer.addPass(renderPass)
        composer.addPass(effectPass)
      }

      if (noiseAmount > 0) {
        if (!composer) {
          composer = new EffectComposer(renderer)
          composer.addPass(new RenderPass(scene, camera))
        }

        const noiseEffect = new Effect(
          'NoiseEffect',
          `uniform float uTime; uniform float uAmount; float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453);} void mainUv(inout vec2 uv){} void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){ float n=hash(floor(uv*vec2(1920.0,1080.0))+floor(uTime*60.0)); float g=(n-0.5)*uAmount; outputColor=inputColor+vec4(vec3(g),0.0);} `,
          {
            uniforms: new Map<string, THREE.Uniform<any>>([
              ['uTime', new THREE.Uniform(0)],
              ['uAmount', new THREE.Uniform(noiseAmount)],
            ]),
          },
        )
        const noisePass = new EffectPass(camera, noiseEffect)
        noisePass.renderToScreen = true
        composer.passes.forEach((pass) => {
          pass.renderToScreen = false
        })
        composer.addPass(noisePass)
      }

      const handleWindowPointerDown = (event: PointerEvent | MouseEvent) => {
        const mapped = mapEventToPixels(event)
        const runtime = threeRef.current
        if (!mapped || !runtime) return
        const index = runtime.clickIx
        runtime.uniforms.uClickPos.value[index].set(mapped.fx, mapped.fy)
        runtime.uniforms.uClickTimes.value[index] = runtime.uniforms.uTime.value
        runtime.clickIx = (index + 1) % MAX_CLICKS
      }

      const handleWindowPointerMove = (event: PointerEvent | MouseEvent) => {
        const mapped = mapEventToPixels(event)
        const runtime = threeRef.current
        if (!runtime) return

        if (!mapped) {
          runtime.uniforms.uPointerActive.value = 0
          runtime.uniforms.uPointerPos.value.set(-1, -1)
          return
        }

        runtime.uniforms.uPointerActive.value = 1
        runtime.uniforms.uPointerPos.value.set(mapped.fx, mapped.fy)
        touch?.addTouch({ x: mapped.fx / mapped.w, y: mapped.fy / mapped.h })
      }

      const handleWindowLeave = () => {
        const runtime = threeRef.current
        visibilityRef.current.visible = true
        if (!runtime) return
        runtime.uniforms.uPointerActive.value = 0
        runtime.uniforms.uPointerPos.value.set(-1, -1)
      }

      window.addEventListener('pointerdown', handleWindowPointerDown, { passive: true })
      window.addEventListener('mousedown', handleWindowPointerDown, { passive: true })
      window.addEventListener('pointermove', handleWindowPointerMove, { passive: true })
      window.addEventListener('mousemove', handleWindowPointerMove, { passive: true })
      window.addEventListener('pointerleave', handleWindowLeave)
      window.addEventListener('mouseleave', handleWindowLeave)

      const animate = () => {
        const runtime = threeRef.current
        if (!runtime) return

        if (autoPauseOffscreen && !visibilityRef.current.visible) {
          runtime.raf = window.requestAnimationFrame(animate)
          return
        }

        runtime.uniforms.uTime.value =
          timeOffset + ((performance.now() - runtime.startTime) / 1000) * speedRef.current
        if (liquidEffect) {
          const liquidTime = liquidEffect.uniforms.get('uTime')
          if (liquidTime) liquidTime.value = runtime.uniforms.uTime.value
        }

        if (runtime.composer) {
          runtime.touch?.update()
          runtime.composer.passes.forEach((pass: any) => {
            const effects = pass.effects as Array<{ uniforms?: Map<string, THREE.Uniform> }> | undefined
            effects?.forEach((effect) => {
              const uniform = effect.uniforms?.get('uTime')
              if (uniform) uniform.value = runtime.uniforms.uTime.value
            })
          })
          runtime.composer.render()
        } else {
          runtime.renderer.render(runtime.scene, runtime.camera)
        }

        runtime.raf = window.requestAnimationFrame(animate)
      }

      const runtime: RuntimeState = {
        renderer,
        scene,
        camera,
        material,
        resizeObserver,
        intersectionObserver,
        raf: 0,
        quad,
        startTime: performance.now(),
        uniforms,
        composer,
        touch,
        liquidEffect,
        clickIx: 0,
        handleWindowPointerDown,
        handleWindowPointerMove,
        handleWindowLeave,
      }

      if (composer) composer.setSize(renderer.domElement.width, renderer.domElement.height)
      threeRef.current = runtime
      setSize()
      runtime.raf = window.requestAnimationFrame(animate)
    } else {
      const runtime = threeRef.current
      runtime.uniforms.uShapeType.value = SHAPE_MAP[variant] ?? 0
      runtime.uniforms.uPixelSize.value = pixelSize * runtime.renderer.getPixelRatio()
      runtime.uniforms.uColor.value.set(color)
      runtime.uniforms.uScale.value = patternScale
      runtime.uniforms.uDensity.value = patternDensity
      runtime.uniforms.uPixelJitter.value = pixelSizeJitter
      runtime.uniforms.uEnableRipples.value = enableRipples ? 1 : 0
      runtime.uniforms.uRippleSpeed.value = rippleSpeed
      runtime.uniforms.uRippleThickness.value = rippleThickness
      runtime.uniforms.uRippleIntensity.value = rippleIntensityScale
      runtime.uniforms.uEdgeFade.value = edgeFade
      runtime.uniforms.uPointerRadius.value = hoverRevealRadius
      runtime.uniforms.uPointerSoftness.value = hoverRevealSoftness
      if (transparent) runtime.renderer.setClearAlpha(0)
      else runtime.renderer.setClearColor(0x000000, 1)

      if (runtime.liquidEffect) {
        const strengthUniform = runtime.liquidEffect.uniforms.get('uStrength')
        if (strengthUniform) strengthUniform.value = liquidStrength
        const freqUniform = runtime.liquidEffect.uniforms.get('uFreq')
        if (freqUniform) freqUniform.value = liquidWobbleSpeed
      }

      if (runtime.touch) runtime.touch.radiusScale = liquidRadius
    }

    prevConfigRef.current = reinitConfig

    return () => {
      if (!threeRef.current) return
      teardownRuntime(threeRef.current, container)
      threeRef.current = null
    }
  }, [
    antialias,
    autoPauseOffscreen,
    color,
    edgeFade,
    enableRipples,
    liquid,
    liquidRadius,
    liquidStrength,
    liquidWobbleSpeed,
    noiseAmount,
    hoverRevealRadius,
    hoverRevealSoftness,
    patternDensity,
    patternScale,
    pixelSize,
    pixelSizeJitter,
    rippleIntensityScale,
    rippleSpeed,
    rippleThickness,
    speed,
    transparent,
    variant,
  ])

  return (
    <div
      ref={containerRef}
      className={`pixel-blast-container ${className ?? ''}`.trim()}
      style={style}
      aria-hidden="true"
    />
  )
}

function teardownRuntime(runtime: RuntimeState, container: HTMLDivElement) {
  runtime.resizeObserver.disconnect()
  runtime.intersectionObserver?.disconnect()
  window.cancelAnimationFrame(runtime.raf)
  window.removeEventListener('pointerdown', runtime.handleWindowPointerDown)
  window.removeEventListener('mousedown', runtime.handleWindowPointerDown)
  window.removeEventListener('pointermove', runtime.handleWindowPointerMove)
  window.removeEventListener('mousemove', runtime.handleWindowPointerMove)
  window.removeEventListener('pointerleave', runtime.handleWindowLeave)
  window.removeEventListener('mouseleave', runtime.handleWindowLeave)
  runtime.quad.geometry.dispose()
  runtime.material.dispose()
  runtime.composer?.dispose()
  runtime.renderer.dispose()
  runtime.renderer.forceContextLoss()

  if (runtime.renderer.domElement.parentElement === container) {
    container.removeChild(runtime.renderer.domElement)
  }
}
