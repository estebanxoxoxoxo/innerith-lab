import { useEffect, useRef } from 'react';

// Campo de la singularidad: una malla polar (anillos en progresión geométrica y radios
// en espiral logarítmica) que se curva hacia un pozo y termina en un punto dorado.
// Los anillos fluyen despacio hacia el centro; tres puntos dorados orbitan el pozo.
// Es decorativo: se dibuja en un <canvas> y respeta «reducir movimiento».

const TAU = Math.PI * 2;

const RINGS = 36; // anillos visibles
const SPOKES = 72; // radios
const RATIO = 0.872; // razón entre el radio de un anillo y el anterior
const RING_STEPS = 120; // segmentos por anillo
const INNER = Math.pow(RATIO, RINGS); // radio (relativo) donde termina el pozo

const PAPER = [244, 242, 237] as const;
const GOLD = [226, 193, 120] as const;

// Órbitas de los tres puntos dorados: radio relativo y fase inicial.
const ORBITS = [
  { r: 0.44, phase: 0.6 },
  { r: 0.255, phase: 2.9 },
  { r: 0.13, phase: 4.7 },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rgba = (c: readonly [number, number, number], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
const mix = (a: readonly [number, number, number], b: readonly [number, number, number], t: number) =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as const;

export default function SingularityField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let onScreen = true;

    function draw(ms: number) {
      if (!ctx || width === 0 || height === 0) return;
      const t = ms / 1000;

      ctx.clearRect(0, 0, width, height);

      // Geometría de la escena
      // Radio exterior de la malla: sigue al ancho, pero sin que el pozo se salga por abajo.
      const R = Math.min(Math.max(width * 0.6, height * 0.62), height * 1.1);
      const cx = width / 2 + pointer.x * 18;
      const cy = height * 0.585 + pointer.y * 8; // altura del plano
      const tilt = 1.17 - pointer.y * 0.035; // inclinación de la cámara
      const ky = Math.cos(tilt);
      const kz = Math.sin(tilt);
      const well = R * 0.2; // ancho del pozo
      const depth = R * 0.108; // escala de profundidad
      const focal = R * 2.6;

      const zOf = (r: number) => -depth * Math.log(1 + well / r);
      const project = (r: number, theta: number): [number, number, number] => {
        const y = r * Math.sin(theta);
        const s = focal / (focal - y * 0.85);
        return [cx + r * Math.cos(theta) * s, cy + (y * ky - zOf(r) * kz) * s, s];
      };

      // Visibilidad según el radio: se desvanece hacia afuera y al fondo del pozo.
      const fade = (rel: number) => smooth(1, 0.66, rel) * smooth(INNER, INNER * 3.2, rel);
      // Cerca del centro, la línea se vuelve dorada.
      const tone = (rel: number) => mix(PAPER, GOLD, smooth(0.2, 0.02, rel));

      const flow = (t * 0.085) % 1; // los anillos avanzan hacia el centro
      const spin = t * 0.018; // rotación lenta de toda la malla
      const twist = 0.42; // espiral de los radios
      const angleOf = (j: number, rel: number) => (j / SPOKES) * TAU + spin + twist * Math.log(1 / rel);

      ctx.lineWidth = 1;
      ctx.lineJoin = 'round';

      // Radios, por bandas entre anillos (cada banda comparte opacidad).
      for (let i = 0; i < RINGS; i++) {
        const relA = Math.pow(RATIO, i + flow);
        const relB = relA * RATIO;
        const mid = Math.sqrt(relA * relB);
        const alpha = fade(mid) * 0.15;
        if (alpha < 0.004) continue;

        ctx.beginPath();
        for (let j = 0; j < SPOKES; j++) {
          const [x0, y0] = project(relA * R, angleOf(j, relA));
          const [x1, y1] = project(relB * R, angleOf(j, relB));
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
        }
        ctx.strokeStyle = rgba(tone(mid), alpha);
        ctx.stroke();
      }

      // Anillos y, sobre cada cruce con un radio, un punto.
      for (let i = 0; i <= RINGS; i++) {
        const rel = Math.pow(RATIO, i + flow);
        const visibility = fade(rel);
        if (visibility < 0.01) continue;
        const color = tone(rel);
        const r = rel * R;

        ctx.beginPath();
        for (let k = 0; k <= RING_STEPS; k++) {
          const [x, y] = project(r, (k / RING_STEPS) * TAU);
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(color, visibility * 0.26);
        ctx.stroke();

        ctx.beginPath();
        for (let j = 0; j < SPOKES; j++) {
          const [x, y, s] = project(r, angleOf(j, rel));
          const size = Math.max(0.9, 1.5 * s * Math.min(1, rel * 9 + 0.35));
          ctx.rect(x - size / 2, y - size / 2, size, size);
        }
        ctx.fillStyle = rgba(color, Math.min(0.85, visibility * 0.7));
        ctx.fill();
      }

      // El punto dorado al fondo del pozo, con su resplandor.
      const [sx, sy] = project(INNER * R * 1.35, Math.PI / 2);
      ctx.globalCompositeOperation = 'lighter';
      const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, R * 0.2);
      halo.addColorStop(0, rgba(GOLD, 0.5));
      halo.addColorStop(0.18, rgba(GOLD, 0.16));
      halo.addColorStop(0.5, rgba(GOLD, 0.04));
      halo.addColorStop(1, rgba(GOLD, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(sx - R * 0.2, sy - R * 0.2, R * 0.4, R * 0.4);

      // Puntos en órbita, cada uno con una estela corta.
      for (const orbit of ORBITS) {
        const speed = 0.05 * Math.pow(ORBITS[0].r / orbit.r, 1.5);
        const head = orbit.phase + t * speed;
        const r = orbit.r * R;
        const trail = 26;
        for (let k = trail; k >= 1; k--) {
          const [x0, y0] = project(r, head - (k / trail) * 0.62);
          const [x1, y1] = project(r, head - ((k - 1) / trail) * 0.62);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.strokeStyle = rgba(GOLD, 0.55 * Math.pow(1 - k / trail, 1.6));
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }
        const [hx, hy, hs] = project(r, head);
        const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 14 * hs);
        glow.addColorStop(0, rgba(GOLD, 0.55));
        glow.addColorStop(1, rgba(GOLD, 0));
        ctx.fillStyle = glow;
        ctx.fillRect(hx - 14 * hs, hy - 14 * hs, 28 * hs, 28 * hs);
        ctx.beginPath();
        ctx.arc(hx, hy, 2.1 * hs, 0, TAU);
        ctx.fillStyle = rgba(GOLD, 1);
        ctx.fill();
      }
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.arc(sx, sy, 2.6, 0, TAU);
      ctx.fillStyle = 'rgba(255, 240, 200, 1)';
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }

    function loop(ms: number) {
      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;
      draw(ms);
      frame = requestAnimationFrame(loop);
    }

    function start() {
      cancelAnimationFrame(frame);
      if (reduceMotion.matches) draw(24000);
      else if (onScreen) frame = requestAnimationFrame(loop);
    }

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduceMotion.matches || !onScreen) draw(24000);
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return;
      pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = (event.clientY / window.innerHeight) * 2 - 1;
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      start();
    });
    visibilityObserver.observe(canvas);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    reduceMotion.addEventListener('change', start);
    resize();
    start();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      reduceMotion.removeEventListener('change', start);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
