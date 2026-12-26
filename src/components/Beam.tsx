import { useEffect, useRef, type RefObject } from 'react';

// El rayo que sale de la punta del embudo y llega hasta arriba de todo de la página: un tubo de
// neón. El centro es casi blanco, los costados del dorado del embudo (sin líneas de borde) y afuera
// tiene dos halos: uno intenso, pegado al tubo, y otro ancho y tenue. El brillo es firme: no late ni
// le pasa nada por adentro.
// Empieza justo donde termina el embudo, sin pisarlo. Como ahí la malla se disuelve y quedaba un
// hueco, este lienzo también completa ese último tramo: refuerza los anillos y las paredes que se
// apagan, y suma un anillo más entre cada dos.
// La luz se derrama sobre la punta, como la de un sable sobre su mango: contra el tubo la malla queda
// casi blanca y más abajo recupera su dorado. Es lo que los une.
// Va en un lienzo propio: no toca nada de SingularityField, solo repite las medidas que necesita
// para calzar con la punta. Si allá cambian, hay que cambiarlas acá.
const RINGS = 42;
const RATIO = 0.872;
const INNER = Math.pow(RATIO, RINGS);
const MOUTH = 0.0015;
const FLARE = 0.9;
const LIFT = 0.12;
const TILT = 1.42;
const CONE = 0.224;
const FRONT = 0.173;
const RING_SPEED = 0.085; // anillos por segundo
const STILL = 26.5; // el instante que muestra el embudo cuando no hay animación

// El tramo que se completa, en múltiplos de INNER (la posición de la boca): los anillos agregados
// están enteros hasta FILL_SOLID y se funden con los del embudo en FILL_END, más abajo.
const FILL_SOLID = 2.4;
const FILL_END = 5;
const DISSOLVE = 3.5; // desde acá hasta la boca se disuelve la malla del embudo
const SPILL = 0.42; // hasta dónde baja la luz derramada, como parte de la altura del embudo
const RING_ALPHA = 0.85;
const WALL_ALPHA = 0.62;

const WALL = 1.2; // grosor de las paredes del embudo: el tubo llega justo hasta su borde de afuera

const GOLD = '226,193,120';
const HOT = '255,250,236'; // el centro, casi blanco: es lo que lo hace ver encendido
const WARM = '255,226,160'; // entre los dos: la luz que cae sobre la malla
const HALO = '240,184,88'; // el mismo dorado más saturado: la luz que tiñe el aire alrededor

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const gold = (alpha: number) => `rgba(${GOLD},${alpha.toFixed(3)})`;
const hot = (alpha: number) => `rgba(${HOT},${alpha.toFixed(3)})`;
const warm = (alpha: number) => `rgba(${WARM},${alpha.toFixed(3)})`;
const halo = (alpha: number) => `rgba(${HALO},${alpha.toFixed(3)})`;
const black = (alpha: number) => `rgba(0,0,0,${alpha.toFixed(3)})`;

type Props = {
  className?: string;
  /** El mismo bloque de texto con el que se ubica el embudo. */
  clearRef: RefObject<HTMLElement | null>;
};

export default function Beam({ className, clearRef }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    const text = clearRef.current;
    if (!canvas || !ctx || !text) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let radius = 0; // el de la malla del embudo; 0 si no se pudo leer
    let center = 0;
    let tip = 0;
    let rise = 0;
    let quiet: [top: number, height: number] = [0, 0]; // la franja del subtítulo
    let frame = 0;
    let onScreen = true;

    const rim = Math.log(1 + FLARE);
    const steep = Math.log(1 + FLARE / INNER) - rim;

    // Un punto de la superficie del embudo, con la misma perspectiva.
    function project(rel: number, theta: number) {
      const r = radius * (MOUTH + rel * (1 - MOUTH));
      const depth = r * Math.sin(theta);
      const scale = 2.6 / (2.6 - (depth / radius) * 0.85);
      const up =
        rise * (LIFT * ((1 - rel) / (1 - INNER)) + (1 - LIFT) * ((Math.log(1 + FLARE / rel) - rim) / steep));
      return [center + r * Math.cos(theta) * scale, tip + rise + (depth * Math.cos(TILT) - up) * scale] as const;
    }

    function drawTip(flow: number) {
      if (!ctx) return;
      // Los anillos, de a medio paso: los pares son los del embudo; los impares, los agregados.
      // Finos: en pantallas chicas quedan muy juntos y, más gruesos, se verían como un relleno.
      ctx.lineWidth = 0.55;
      for (let half = 0; ; half++) {
        const steps = (half + 1) / 2 - flow; // a cuántos anillos de la boca está
        if (steps <= 0) continue;
        const rel = INNER * Math.pow(RATIO, -steps);
        if (rel > INNER * FILL_END) break;
        const own = half % 2 === 1;
        const missing = own
          ? 1 - smooth(INNER, INNER * DISSOLVE, rel)
          : 1 - smooth(INNER * FILL_SOLID, INNER * FILL_END, rel);
        ctx.beginPath();
        for (let i = 0; i <= 32; i++) ctx.lineTo(...project(rel, (i / 32) * Math.PI * 2));
        ctx.strokeStyle = gold(RING_ALPHA * missing);
        ctx.stroke();
      }

      // Las paredes, que el embudo apaga en la punta.
      ctx.lineWidth = WALL;
      for (const side of [0, Math.PI]) {
        for (let i = 0; i < 16; i++) {
          const from = INNER * Math.pow(DISSOLVE, i / 16);
          const to = INNER * Math.pow(DISSOLVE, (i + 1) / 16);
          ctx.beginPath();
          ctx.moveTo(...project(from, side));
          ctx.lineTo(...project(to, side));
          ctx.strokeStyle = gold(WALL_ALPHA * 0.8 * (1 - smooth(INNER, INNER * DISSOLVE, from)));
          ctx.stroke();
        }
      }
    }

    function draw(t: number) {
      if (!canvas || !ctx || !radius) return;
      const glow = radius * 0.13;
      const flow = (t * RING_SPEED) % 1;
      ctx.clearRect(center - glow - 1, 0, glow * 2 + 2, tip + rise);
      drawTip(flow);

      // Los halos: enteros desde la base del tubo. Debajo se cierran en redondo, a los costados del
      // embudo y sin pintarle encima.
      const half = project(INNER, 0)[0] - center + WALL / 2;
      // La base, llevada a un píxel entero: si no, entre las dos partes del halo se ve una raya.
      const ratio = canvas.width / canvas.clientWidth;
      const floor = Math.round(tip * ratio) / ratio;
      const spread = (reach: number, strength: number, power: number) => {
        const across = ctx.createLinearGradient(center - reach, 0, center + reach, 0);
        const round = ctx.createRadialGradient(0, 0, 0, 0, 0, reach);
        for (let i = 0; i <= 16; i++) {
          const color = halo(strength * Math.pow(1 - i / 16, power));
          across.addColorStop(0.5 - i / 32, color);
          across.addColorStop(0.5 + i / 32, color);
          round.addColorStop(i / 16, color);
        }
        ctx.fillStyle = across;
        ctx.fillRect(center - reach, 0, reach * 2, floor);

        ctx.save();
        ctx.beginPath();
        ctx.rect(center - reach, floor, reach * 2, reach);
        for (const side of [Math.PI, 0]) {
          for (let i = 0; i <= 40; i++) {
            const k = side ? i / 40 : 1 - i / 40;
            const [x, y] = project(INNER * Math.pow(0.3 / INNER, k), side);
            const outer = x + (side ? -WALL / 2 : WALL / 2);
            if (side && i === 0) ctx.moveTo(outer, y);
            else ctx.lineTo(outer, y);
          }
        }
        ctx.closePath();
        ctx.clip('evenodd');
        ctx.translate(center, floor);
        ctx.scale(1, 0.6);
        ctx.fillStyle = round;
        ctx.fillRect(-reach, 0, reach * 2, reach);
        ctx.restore();
      };
      spread(glow, 0.14, 2.6);
      spread(half * 5.5, 0.48, 2.2);

      // El tubo: de arriba de todo hasta la boca, con el centro encendido en capas cada vez más angostas.
      const layers: [color: string, part: number][] = [
        [gold(1), 1],
        [hot(0.3), 0.84],
        [hot(0.5), 0.68],
        [hot(0.85), 0.5],
      ];
      for (const [color, part] of layers) {
        ctx.fillStyle = color;
        ctx.fillRect(center - half * part, 0, half * 2 * part, floor);
      }

      // La luz derramada, solo adentro de la silueta del embudo.
      const depth = rise * SPILL;
      ctx.save();
      ctx.beginPath();
      for (const side of [Math.PI, 0]) {
        for (let i = 0; i <= 40; i++) {
          const k = side ? i / 40 : 1 - i / 40;
          const [x, y] = project(INNER * Math.pow(0.05 / INNER, k), side);
          ctx.lineTo(x + (side ? -WALL / 2 : WALL / 2), Math.max(floor, y));
        }
      }
      ctx.clip();
      const spill = ctx.createLinearGradient(0, floor, 0, floor + depth);
      spill.addColorStop(0, hot(0.96));
      spill.addColorStop(0.1, warm(0.8));
      spill.addColorStop(0.28, warm(0.46));
      spill.addColorStop(0.55, halo(0.2));
      spill.addColorStop(0.8, halo(0.06));
      spill.addColorStop(1, halo(0));
      ctx.fillStyle = spill;
      ctx.fillRect(center - glow, floor, glow * 2, depth);
      ctx.restore();

      // Del lado del tubo, los costados también se blanquean al llegar a la unión.
      const whiten = half * 5;
      const meet = ctx.createLinearGradient(0, floor - whiten, 0, floor);
      meet.addColorStop(0, hot(0));
      meet.addColorStop(0.6, hot(0.3));
      meet.addColorStop(1, hot(0.96));
      ctx.fillStyle = meet;
      ctx.fillRect(center - half, floor - whiten, half * 2, whiten);

      // Y un destello suave en la unión, que borra el corte entre los dos.
      const flare = half * 5;
      const bloom = ctx.createRadialGradient(0, 0, 0, 0, 0, flare);
      for (let i = 0; i <= 12; i++) bloom.addColorStop(i / 12, hot(0.5 * Math.pow(1 - i / 12, 2.4)));
      ctx.save();
      ctx.translate(center, floor);
      ctx.scale(1, 1.7);
      ctx.fillStyle = bloom;
      ctx.fillRect(-flare, -flare, flare * 2, flare * 2);
      ctx.restore();

      // Detrás del subtítulo baja la intensidad, para que se lea bien.
      const [top, height] = quiet;
      if (!height) return;
      const veil = ctx.createLinearGradient(0, top, 0, top + height);
      veil.addColorStop(0, black(0));
      veil.addColorStop(16 / height, black(0.88));
      veil.addColorStop(1 - 16 / height, black(0.88));
      veil.addColorStop(1, black(0));
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = veil;
      ctx.fillRect(center - glow, top, glow * 2, height);
      ctx.globalCompositeOperation = 'source-over';
    }

    // La hora es la misma que usa el embudo, así los anillos de los dos lienzos suben juntos.
    function loop(ms: number) {
      draw(ms / 1000);
      frame = requestAnimationFrame(loop);
    }

    function start() {
      cancelAnimationFrame(frame);
      if (reduceMotion.matches) draw(STILL);
      else if (onScreen) frame = requestAnimationFrame(loop);
    }

    function resize() {
      if (!canvas || !ctx || !text) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const style = getComputedStyle(text);
      const reserve = parseFloat(style.marginBottom) || 0;
      // Sin el radio (navegadores sin @property) no se sabe dónde está la punta: no hay rayo.
      radius = parseFloat(style.getPropertyValue('--field-r')) || 0;
      center = rect.width / 2;
      tip = text.getBoundingClientRect().bottom - rect.top + Math.max(26, reserve - radius * (CONE + FRONT));
      rise = Math.max(Math.min(radius * CONE, rect.height - radius * 0.06 - tip), radius * 0.08);
      // Con offset*: la animación de entrada mueve el subtítulo, y eso no debe contar.
      const tagline = text.lastElementChild;
      if (tagline instanceof HTMLElement) {
        quiet = [tagline.offsetTop - canvas.offsetTop - 12, tagline.offsetHeight + 24];
      }
      if (reduceMotion.matches || !onScreen) draw(STILL);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resizeObserver.observe(text);
    const visibilityObserver = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      start();
    });
    visibilityObserver.observe(canvas);
    reduceMotion.addEventListener('change', start);
    resize();
    start();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      reduceMotion.removeEventListener('change', start);
    };
  }, [clearRef]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
