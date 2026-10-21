'use client'

import React, { useEffect, useRef } from 'react'

interface GradientWavesProps {
  horizonColor?: string
  waveColor?: string
  crestColor?: string
  speed?: number
  amplitude?: number
  waveScale?: number
  waveRatio?: number
  swell?: number
  turbulence?: number
  tilt?: number
  zoom?: number
  height?: number
  fogDepth?: number
  steps?: number
  brightness?: number
  opacity?: number
  mouseInteraction?: boolean
  parallaxStrength?: number
  grain?: boolean
  grainIntensity?: number
  className?: string
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) / 255
    const g = parseInt(clean[1] + clean[1], 16) / 255
    const b = parseInt(clean[2] + clean[2], 16) / 255
    return [r, g, b]
  }
  if (clean.length === 6) {
    const r = parseInt(clean.substring(0, 2), 16) / 255
    const g = parseInt(clean.substring(2, 4), 16) / 255
    const b = parseInt(clean.substring(4, 6), 16) / 255
    return [r, g, b]
  }
  return [1, 1, 1]
}

const VS_SOURCE = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const FS_SOURCE = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform float uSpeed;
uniform float uAmplitude;
uniform float uWaveScale;
uniform float uWaveRatio;
uniform float uSwell;
uniform float uTurbulence;
uniform float uTilt;
uniform float uZoom;
uniform float uHeight;
uniform float uFogDepth;
uniform float uSteps;
uniform float uBrightness;
uniform float uOpacity;
uniform float uGrain;
uniform float uGrainIntensity;
uniform vec2 uMouse;
uniform float uParallax;
uniform bool uEnableMouse;
uniform vec3 uHorizonColor;
uniform vec3 uWaveColor;
uniform vec3 uCrestColor;
out vec4 fragColor;

const float MAX_DIST = 20000.0;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float plasma(vec3 r, vec2 freq, vec4 tc) {
  float mx = r.x + tc.x;
  mx += uSwell * sin((r.y + mx) / 20.0 + tc.y);
  float my = r.y - tc.z;
  my += uTurbulence * cos(r.x / 23.0 + tc.w);
  return r.z - (sin(mx * freq.x) * uAmplitude + sin(my * freq.y) * uAmplitude + uHeight);
}

float raymarch(vec3 pos, vec3 dir, vec2 freq, vec4 tc) {
  float dist = 0.0;
  for (int i = 0; i < 128; i++) {
    if (float(i) >= uSteps) break;
    float dscene = plasma(pos + dist * dir, freq, tc);
    if (abs(dscene) < 0.1) break;
    dist += 0.9 * dscene;
    if (!(abs(dist) < MAX_DIST)) return MAX_DIST;
  }
  return dist;
}

void main() {
  float T = iTime * uSpeed;
  vec2 freq = vec2(uWaveScale / 7.0, (uWaveScale * uWaveRatio) / 3.0);
  vec4 tc = vec4(T / 0.130, T / 0.810, T / 0.200, T / 0.710);
  float c, s;
  float vfov = (3.14159 / 2.3) / max(uZoom, 0.05);
  vec3 cam = vec3(0.0, 0.0, 30.0);
  vec2 uv = (gl_FragCoord.xy / iResolution.xy) - 0.5;
  uv.x *= iResolution.x / iResolution.y;
  uv.y *= -1.0;

  vec3 dir = vec3(0.0, 0.0, -1.0);
  float ulen = length(uv);
  float xrot = vfov * ulen;
  c = cos(xrot); s = sin(xrot);
  dir = mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c) * dir;
  vec2 nuv = ulen > 1e-5 ? uv / ulen : vec2(1.0, 0.0);
  c = nuv.x; s = nuv.y;
  dir = mat3(c, -s, 0.0, s, c, 0.0, 0.0, 0.0, 1.0) * dir;
  c = cos(uTilt); s = sin(uTilt);
  dir = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c) * dir;

  if (uEnableMouse) {
    float yaw = (uMouse.x - 0.5) * uParallax * 0.4;
    float pitch = (uMouse.y - 0.5) * uParallax * 0.4;
    c = cos(yaw); s = sin(yaw);
    dir = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c) * dir;
    c = cos(pitch); s = sin(pitch);
    dir = mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c) * dir;
  }

  float dist = raymarch(cam, dir, freq, tc);
  vec3 pos = cam + dist * dir;

  float t = clamp(uFogDepth / max(dist, 0.001), 0.0, 1.0);
  vec3 body = mix(uWaveColor, uCrestColor, clamp(pos.z * 0.08 + 0.5, 0.0, 1.0));
  vec3 col = mix(uHorizonColor, body, t);
  col *= uBrightness;
  col = clamp(col, 0.0, 1.0);

  float alpha = clamp(t, 0.0, 1.0) * uOpacity;
  if (uGrain > 0.5) {
    float g = hash21(gl_FragCoord.xy + mod(iTime, 64.0) * 11.0);
    alpha += (g - 0.5) * uGrainIntensity;
  }
  alpha = clamp(alpha, 0.0, 1.0);
  fragColor = vec4(col * alpha, alpha);
}
`

export default function GradientWaves({
  horizonColor = '#061A3D',
  waveColor = '#E60012',
  crestColor = '#FF6B7A',
  speed = 0.25,
  amplitude = 2.4,
  waveScale = 0.55,
  waveRatio = 0.85,
  swell = 34,
  turbulence = 20,
  tilt = 1.11,
  zoom = 1,
  height = 5.5,
  fogDepth = 18,
  steps = 70,
  brightness = 1.8,
  opacity = 0.95,
  mouseInteraction = true,
  parallaxStrength = 0.5,
  grain = false,
  grainIntensity = 0.05,
  className = ''
}: GradientWavesProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof window === 'undefined') return

    // 检查减弱动效偏好
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const canvas = document.createElement('canvas')
    canvas.style.position = 'absolute'
    canvas.style.inset = '0'
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    canvas.style.pointerEvents = 'none'
    container.appendChild(canvas)

    let gl: WebGL2RenderingContext | null = null
    try {
      gl = canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        powerPreference: 'default'
      })
    } catch {
      gl = null
    }

    if (!gl) {
      // 若浏览器不支持 WebGL 2，则优雅降级为纯 CSS 极光渐变
      canvas.remove()
      return
    }

    // 创建着色器
    const vs = gl.createShader(gl.VERTEX_SHADER)
    if (!vs) return
    gl.shaderSource(vs, VS_SOURCE)
    gl.compileShader(vs)

    const fs = gl.createShader(gl.FRAGMENT_SHADER)
    if (!fs) return
    gl.shaderSource(fs, FS_SOURCE)
    gl.compileShader(fs)

    const program = gl.createProgram()
    if (!program) return
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('GradientWaves link error:', gl.getProgramInfoLog(program))
      canvas.remove()
      return
    }

    gl.useProgram(program)

    // 创建全屏大三角形
    const quadVao = gl.createVertexArray()
    gl.bindVertexArray(quadVao)
    const posBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    )
    const posLoc = gl.getAttribLocation(program, 'position')
    if (posLoc !== -1) {
      gl.enableVertexAttribArray(posLoc)
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)
    }

    // 获取 Uniform 位置
    const locs = {
      iResolution: gl.getUniformLocation(program, 'iResolution'),
      iTime: gl.getUniformLocation(program, 'iTime'),
      uSpeed: gl.getUniformLocation(program, 'uSpeed'),
      uAmplitude: gl.getUniformLocation(program, 'uAmplitude'),
      uWaveScale: gl.getUniformLocation(program, 'uWaveScale'),
      uWaveRatio: gl.getUniformLocation(program, 'uWaveRatio'),
      uSwell: gl.getUniformLocation(program, 'uSwell'),
      uTurbulence: gl.getUniformLocation(program, 'uTurbulence'),
      uTilt: gl.getUniformLocation(program, 'uTilt'),
      uZoom: gl.getUniformLocation(program, 'uZoom'),
      uHeight: gl.getUniformLocation(program, 'uHeight'),
      uFogDepth: gl.getUniformLocation(program, 'uFogDepth'),
      uSteps: gl.getUniformLocation(program, 'uSteps'),
      uBrightness: gl.getUniformLocation(program, 'uBrightness'),
      uOpacity: gl.getUniformLocation(program, 'uOpacity'),
      uGrain: gl.getUniformLocation(program, 'uGrain'),
      uGrainIntensity: gl.getUniformLocation(program, 'uGrainIntensity'),
      uMouse: gl.getUniformLocation(program, 'uMouse'),
      uParallax: gl.getUniformLocation(program, 'uParallax'),
      uEnableMouse: gl.getUniformLocation(program, 'uEnableMouse'),
      uHorizonColor: gl.getUniformLocation(program, 'uHorizonColor'),
      uWaveColor: gl.getUniformLocation(program, 'uWaveColor'),
      uCrestColor: gl.getUniformLocation(program, 'uCrestColor')
    }

    // 设置静态 Uniforms
    const hCol = hexToRgb(horizonColor)
    const wCol = hexToRgb(waveColor)
    const cCol = hexToRgb(crestColor)
    gl.uniform3f(locs.uHorizonColor, hCol[0], hCol[1], hCol[2])
    gl.uniform3f(locs.uWaveColor, wCol[0], wCol[1], wCol[2])
    gl.uniform3f(locs.uCrestColor, cCol[0], cCol[1], cCol[2])
    gl.uniform1f(locs.uSpeed, speed)
    gl.uniform1f(locs.uAmplitude, amplitude)
    gl.uniform1f(locs.uWaveScale, waveScale)
    gl.uniform1f(locs.uWaveRatio, waveRatio)
    gl.uniform1f(locs.uSwell, swell)
    gl.uniform1f(locs.uTurbulence, turbulence)
    gl.uniform1f(locs.uTilt, tilt)
    gl.uniform1f(locs.uZoom, zoom)
    gl.uniform1f(locs.uHeight, height)
    gl.uniform1f(locs.uFogDepth, fogDepth)
    gl.uniform1f(locs.uSteps, steps)
    gl.uniform1f(locs.uBrightness, brightness)
    gl.uniform1f(locs.uOpacity, opacity)
    gl.uniform1f(locs.uGrain, grain ? 1 : 0)
    gl.uniform1f(locs.uGrainIntensity, grainIntensity)
    gl.uniform1f(locs.uParallax, parallaxStrength)
    gl.uniform1i(locs.uEnableMouse, mouseInteraction ? 1 : 0)

    let mouseTarget = [0.5, 0.5]
    let mouseCurrent = [0.5, 0.5]

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      mouseTarget[0] = (e.clientX - rect.left) / rect.width
      mouseTarget[1] = 1 - (e.clientY - rect.top) / rect.height
    }
    const handlePointerLeave = () => {
      mouseTarget = [0.5, 0.5]
    }

    if (mouseInteraction) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true })
      container.addEventListener('pointerleave', handlePointerLeave, { passive: true })
    }

    // 尺寸适配
    const resize = () => {
      if (!canvas || !gl) return
      const rect = container.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.max(1, Math.floor(rect.width))
      const height = Math.max(1, Math.floor(rect.height))
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(locs.iResolution, canvas.width, canvas.height)
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    resize()

    // 渲染循环与可见性控制
    let animId = 0
    let isIntersecting = true
    let isTabVisible = !document.hidden
    const startTime = performance.now()

    const render = (time: number) => {
      if (!gl || !program) return
      gl.useProgram(program)
      gl.uniform1f(locs.iTime, (time - startTime) * 0.001)

      if (mouseInteraction) {
        mouseCurrent[0] += 0.05 * (mouseTarget[0] - mouseCurrent[0])
        mouseCurrent[1] += 0.05 * (mouseTarget[1] - mouseCurrent[1])
        gl.uniform2f(locs.uMouse, mouseCurrent[0], mouseCurrent[1])
      }

      gl.bindVertexArray(quadVao)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      animId = requestAnimationFrame(render)
    }

    const startLoop = () => {
      if (isIntersecting && isTabVisible && animId === 0) {
        animId = requestAnimationFrame(render)
      }
    }

    const stopLoop = () => {
      if (animId !== 0) {
        cancelAnimationFrame(animId)
        animId = 0
      }
    }

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting
      if (isIntersecting) startLoop()
      else stopLoop()
    }, { threshold: 0 })
    intersectionObserver.observe(container)

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden
      if (isTabVisible) startLoop()
      else stopLoop()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    startLoop()

    return () => {
      stopLoop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (mouseInteraction) {
        window.removeEventListener('pointermove', handlePointerMove)
        container.removeEventListener('pointerleave', handlePointerLeave)
      }
      try {
        if (gl) {
          gl.deleteProgram(program)
          gl.deleteShader(vs)
          gl.deleteShader(fs)
          gl.deleteBuffer(posBuffer)
          gl.deleteVertexArray(quadVao)
          const ext = gl.getExtension('WEBGL_lose_context')
          if (ext) ext.loseContext()
        }
        canvas.remove()
      } catch {}
    }
  }, [
    horizonColor,
    waveColor,
    crestColor,
    speed,
    amplitude,
    waveScale,
    waveRatio,
    swell,
    turbulence,
    tilt,
    zoom,
    height,
    fogDepth,
    steps,
    brightness,
    opacity,
    mouseInteraction,
    parallaxStrength,
    grain,
    grainIntensity
  ])

  return (
    <div
      ref={containerRef}
      className={`gradient-waves-container absolute inset-0 overflow-hidden pointer-events-none ${className}`}
      aria-hidden="true"
    />
  )
}
