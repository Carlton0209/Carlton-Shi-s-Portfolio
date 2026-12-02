import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
// Bundled from src/shaders/projector-haze.source.glsl with the shader-art-coding skill:
//   python scripts/glsl_tools.py bundle projector-haze.source.glsl -o projector-haze.glsl
import fragmentBody from '../shaders/projector-haze.glsl?raw'

const VERTEX_SOURCE = `#version 300 es
in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
`

// Shadertoy-compatible host: the shader only reads iResolution, iTime, iFrame and iMouse.
const FRAGMENT_PRELUDE = `#version 300 es
precision highp float;
precision highp int;
uniform vec3 iResolution;
uniform float iTime;
uniform int iFrame;
uniform vec4 iMouse;
out vec4 st_FragColor;
`
const FRAGMENT_MAIN = `
void main() { mainImage(st_FragColor, gl_FragCoord.xy); st_FragColor.a = 1.0; }
`

/** The haze is soft, so render at half the CSS resolution and let the browser upscale it. */
const RESOLUTION_SCALE = 0.5
/** Upper bound on rendered pixels, for very large or ultra-wide displays. */
const MAX_PIXELS = 900_000
/** Skip frames that arrive sooner than this, so 120 Hz displays render at 60 fps. */
const MIN_FRAME_SECONDS = 0.0155
/** Time used for the single still frame shown when the visitor prefers reduced motion. */
const STILL_TIME = 24

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    if (import.meta.env.DEV) console.warn('[ShaderBackdrop] compile failed:', gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createProgram(gl: WebGL2RenderingContext) {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SOURCE)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_PRELUDE + fragmentBody + FRAGMENT_MAIN)
  if (!vertex || !fragment) return null

  const program = gl.createProgram()
  if (!program) return null
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (import.meta.env.DEV) console.warn('[ShaderBackdrop] link failed:', gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }
  return program
}

type ShaderBackdropProps = {
  className?: string
}

/**
 * Full-bleed WebGL2 "projector haze" behind the home page. The beam follows the pointer on fine-pointer
 * devices, drifts on its own elsewhere, and becomes a single still frame for reduced-motion visitors.
 * Without WebGL2 the canvas stays transparent and the page background shows through.
 */
export function ShaderBackdrop({ className = '' }: ShaderBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    })
    if (!gl) return undefined

    const program = createProgram(gl)
    if (!program) return undefined

    const buffer = gl.createBuffer()
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    // One oversized triangle covers the viewport without a diagonal seam.
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const positionLocation = gl.getAttribLocation(program, 'aPosition')
    gl.enableVertexAttribArray(positionLocation)
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0)

    gl.useProgram(program)
    const uResolution = gl.getUniformLocation(program, 'iResolution')
    const uTime = gl.getUniformLocation(program, 'iTime')
    const uFrame = gl.getUniformLocation(program, 'iFrame')
    const uMouse = gl.getUniformLocation(program, 'iMouse')

    // Beam target in normalized canvas coordinates (0..1, origin bottom-left). Starts lower-left of centre.
    const aim = { x: 0.32, y: 0.22 }
    const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')

    let frame = 0
    let lastRender = -1
    let running = false
    let destroyed = false
    let revealed = false

    const resize = () => {
      const { clientWidth, clientHeight } = canvas
      let width = Math.max(1, Math.round(clientWidth * RESOLUTION_SCALE))
      let height = Math.max(1, Math.round(clientHeight * RESOLUTION_SCALE))
      const pixels = width * height
      if (pixels > MAX_PIXELS) {
        const shrink = Math.sqrt(MAX_PIXELS / pixels)
        width = Math.round(width * shrink)
        height = Math.round(height * shrink)
      }
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      gl.viewport(0, 0, width, height)
    }

    const draw = (time: number) => {
      gl.uniform3f(uResolution, canvas.width, canvas.height, 1)
      gl.uniform1f(uTime, time)
      gl.uniform1i(uFrame, frame)
      gl.uniform4f(uMouse, aim.x * canvas.width, aim.y * canvas.height, 0, 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      frame += 1

      if (!revealed) {
        revealed = true
        if (reduceMotionQuery.matches) gsap.set(canvas, { opacity: 1 })
        else gsap.to(canvas, { opacity: 1, duration: 1.8, ease: 'power2.out' })
      }
    }

    const tick = (time: number) => {
      if (lastRender >= 0 && time - lastRender < MIN_FRAME_SECONDS) return
      lastRender = time
      draw(time)
    }

    // quickTo reuses one tween per axis, which suits a value that changes on every pointer move.
    const aimX = gsap.quickTo(aim, 'x', { duration: 1.6, ease: 'power3.out' })
    const aimY = gsap.quickTo(aim, 'y', { duration: 1.6, ease: 'power3.out' })
    const handlePointerMove = (event: PointerEvent) => {
      aimX(event.clientX / window.innerWidth)
      aimY(1 - event.clientY / window.innerHeight)
    }

    const start = () => {
      if (running || destroyed) return
      running = true
      gsap.ticker.add(tick)
      if (finePointerQuery.matches) window.addEventListener('pointermove', handlePointerMove, { passive: true })
    }

    const stop = () => {
      if (!running) return
      running = false
      gsap.ticker.remove(tick)
      window.removeEventListener('pointermove', handlePointerMove)
    }

    const applyMotionPreference = () => {
      if (reduceMotionQuery.matches) {
        stop()
        draw(STILL_TIME)
      } else {
        start()
      }
    }

    const handleVisibility = () => {
      if (document.hidden) stop()
      else applyMotionPreference()
    }

    const resizeObserver = new ResizeObserver(() => {
      resize()
      if (!running) draw(STILL_TIME)
    })

    const handleContextLost = (event: Event) => {
      event.preventDefault()
      stop()
      gsap.set(canvas, { opacity: 0 })
    }

    resize()
    applyMotionPreference()
    resizeObserver.observe(canvas)
    reduceMotionQuery.addEventListener('change', applyMotionPreference)
    document.addEventListener('visibilitychange', handleVisibility)
    canvas.addEventListener('webglcontextlost', handleContextLost)

    return () => {
      destroyed = true
      stop()
      resizeObserver.disconnect()
      reduceMotionQuery.removeEventListener('change', applyMotionPreference)
      document.removeEventListener('visibilitychange', handleVisibility)
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      gsap.killTweensOf(aim)
      gsap.killTweensOf(canvas)
      gl.deleteBuffer(buffer)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(program)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block ${className}`}
      style={{ opacity: 0 }}
    />
  )
}
