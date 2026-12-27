import { useEffect, useRef, useState } from "react";
import { heroQuality, nextLowerDpr } from "./quality";

/**
 * Signature hero shader (M3): exactly one fullscreen quad (1 draw call),
 * domain-warped FBM in the Synistic blue/ink palette, pointer-reactive.
 * Degrades automatically: DPR ladder on low FPS, then a CSS poster.
 * three.js is imported statically here, but this component itself is
 * React.lazy-loaded by Hero — so three never enters the initial bundle.
 */
const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uPointer;
  uniform float uIntensity;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = uv * vec2(uRes.x / max(uRes.y, 1.0), 1.0) * 2.4;
    float t = uTime * 0.045;

    vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
    vec2 r = vec2(
      fbm(p + 3.0 * q + vec2(1.7, 9.2) + 0.15 * t),
      fbm(p + 3.0 * q + vec2(8.3, 2.8) - 0.12 * t)
    );
    float f = fbm(p + 3.5 * r);

    vec3 inkDeep = vec3(0.012, 0.012, 0.014);
    vec3 inkSoft = vec3(0.045, 0.045, 0.055);
    vec3 blue = vec3(0.267, 0.694, 0.945);

    vec3 col = mix(inkDeep, inkSoft, smoothstep(0.1, 0.9, f));
    float rim = smoothstep(0.42, 0.72, f) * smoothstep(0.98, 0.62, f);
    col = mix(col, blue, rim * 0.5 * uIntensity);

    vec2 pointer = uPointer;
    float glow = exp(-length((uv - pointer) * vec2(uRes.x / max(uRes.y, 1.0), 1.0)) * 3.2);
    col += blue * glow * 0.14 * uIntensity;

    float vig = smoothstep(1.25, 0.35, length(uv - 0.5));
    col *= mix(0.55, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function HeroField({ intensity = 1 }: { intensity?: number }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let tornDown = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      let THREE: typeof import("three");
      try {
        THREE = await import("three");
      } catch {
        if (!disposed) setFailed(true);
        return;
      }
      if (disposed || !hostRef.current) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
        });
      } catch {
        setFailed(true);
        return;
      }
      const canvas = renderer.domElement;
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.position = "absolute";
      canvas.style.inset = "0";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      host.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const uniforms = {
        uTime: { value: 0 },
        uRes: { value: new THREE.Vector2(1, 1) },
        uPointer: { value: new THREE.Vector2(0.72, 0.38) },
        uIntensity: { value: intensity },
      };
      const material = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms,
        depthWrite: false,
        depthTest: false,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
      mesh.frustumCulled = false;
      scene.add(mesh);

      let dpr = Math.min(window.devicePixelRatio || 1, heroQuality().dpr);
      const resize = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setPixelRatio(dpr);
        renderer.setSize(w, h, false);
        uniforms.uRes.value.set(w * dpr, h * dpr);
      };
      resize();

      const pointerTarget = { x: 0.72, y: 0.38 };
      const onPointer = (e: PointerEvent) => {
        pointerTarget.x = e.clientX / window.innerWidth;
        pointerTarget.y = 1 - e.clientY / window.innerHeight;
      };
      const finePointer = window.matchMedia("(pointer: fine)").matches;
      if (finePointer) window.addEventListener("pointermove", onPointer, { passive: true });

      let raf = 0;
      let running = false;
      let visible = true;
      let frames = 0;
      let lastFpsCheck = performance.now();
      let startedAt = performance.now();
      let lowStreak = 0;

      const renderFrame = (now: number) => {
        uniforms.uTime.value = now / 1000;
        // Pointer easing 0.06 per spec.
        uniforms.uPointer.value.x += (pointerTarget.x - uniforms.uPointer.value.x) * 0.06;
        uniforms.uPointer.value.y += (pointerTarget.y - uniforms.uPointer.value.y) * 0.06;
        renderer.render(scene, camera);
        frames++;
        if (now - lastFpsCheck >= 1000) {
          const fps = (frames * 1000) / (now - lastFpsCheck);
          frames = 0;
          lastFpsCheck = now;
          // Ambient shader: 30 FPS still reads smooth (very slow uTime);
          // only count windows well after mount so compile hitches don't trip it.
          if (fps < 30 && now - startedAt > 2000) {
            lowStreak++;
            if (lowStreak >= 2) {
              const lower = nextLowerDpr(dpr);
              if (lower) {
                dpr = lower;
                resize();
                lowStreak = 0;
              } else {
                // Tear down now: cleanup removes the canvas, otherwise React
                // reuses this DOM node for the poster and the frozen,
                // opaque canvas keeps covering the poster gradient.
                setFailed(true);
                cleanup?.();
                return;
              }
            }
          } else {
            lowStreak = 0;
          }
        }
      };
      const loop = (now: number) => {
        if (!running) return;
        renderFrame(now);
        raf = requestAnimationFrame(loop);
      };
      const start = () => {
        if (running || disposed) return;
        running = true;
        startedAt = performance.now();
        lastFpsCheck = performance.now();
        frames = 0;
        lowStreak = 0;
        raf = requestAnimationFrame(loop);
      };
      const stop = () => {
        running = false;
        cancelAnimationFrame(raf);
      };

      const io = new IntersectionObserver(
        (entries) => {
          visible = entries.some((e) => e.isIntersecting) && !document.hidden;
          if (visible) start();
          else stop();
        },
        { threshold: 0.02 },
      );
      io.observe(host);
      const onVisibility = () => {
        if (document.hidden) stop();
        else if (visible) start();
      };
      document.addEventListener("visibilitychange", onVisibility);
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      start();

      cleanup = () => {
        if (tornDown) return;
        tornDown = true;
        stop();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        if (finePointer) window.removeEventListener("pointermove", onPointer);
        mesh.geometry.dispose();
        material.dispose();
        renderer.dispose();
        renderer.forceContextLoss?.();
        canvas.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [intensity]);

  if (failed) {
    return <div className="hero-poster" aria-hidden="true" data-fallback="poster" />;
  }
  return <div ref={hostRef} className="hero-field" aria-hidden="true" />;
}
