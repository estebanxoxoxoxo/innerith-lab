import { useEffect, useRef, type RefObject } from 'react';

// Campo de la singularidad: una malla polar (anillos en progresión geométrica y radios en
// espiral) cuyo plato sube suavemente hacia el centro y, al acercarse, se dispara en un cono.
// Sus paredes tienden a la vertical: cada radio dibuja una curva que pasa de horizontal a
// vertical; en la punta la malla se disuelve, sin punto ni anillo.
// Sobre la malla viajan trazos dorados cuyo avance crece exponencialmente con el tiempo:
// derivan despacio por el llano, suben el cono cada vez más rápido y desaparecen en la punta.
// Es decorativo: se dibuja en un <canvas> y respeta «reducir movimiento». No reacciona al
// mouse: queda fijo en su lugar y solo se mueve por su propia animación.

const TAU = Math.PI * 2;

// Malla
const RINGS = 42; // anillos visibles (cada uno es una «raya» del embudo; el último es la punta)
const SPOKES = 72; // radios
const RATIO = 0.872; // razón entre la posición de un anillo y la del anterior
const RING_STEPS = 120; // segmentos por anillo
const INNER = Math.pow(RATIO, RINGS); // posición (relativa) de la boca del embudo
const MOUTH = 0.0015; // radio mínimo al que tiende el embudo (fracción del radio de la malla): casi una punta
const FLARE = 0.9; // qué tan lejos del centro empieza a levantarse la malla
const LIFT = 0.12; // parte de la altura que el plato gana en subida pareja, antes del tramo exponencial
const TWIST = 0.3; // espiral de los radios
const TILT = 1.42; // inclinación de la cámara (más alto = más de perfil)
const CONE = 0.224; // altura del embudo como proporción fija del radio de la malla: misma forma en toda pantalla
const FRONT = 0.173; // frente del plato: cuánto se ve por debajo del llano, como proporción del radio
const MIN_RADIUS = 280; // radio mínimo de la malla, para pantallas angostas
// Escala del embudo sobre el radio de base: el doble hasta 768px de ancho, 40% más por encima.
const NARROW = '(max-width: 768px)';
const SCALE_NARROW = 2;
const SCALE_WIDE = 1.4;
// Estas medidas se repiten en Hero.module.css (--field-r-base, --field-scale, --field-body),
// que con ellas reserva el lugar del embudo y decide su radio final (--field-r).

// Trazos dorados
const TRACERS = 6;
const PERIOD = 18; // segundos que dura el ciclo de cada trazo
const GROWTH = 4.2; // exponente: el avance es proporcional a e^(GROWTH · tiempo)
const TAIL = 0.11; // largo de la estela, como fracción del recorrido en el tiempo
const TAIL_STEPS = 26;
const TRACER_DOT = 4; // diámetro, en píxeles, del punto que encabeza cada trazo
const PATH_START = 0.7; // posición (relativa) donde nace cada trazo
const PATH_SAMPLES = 140;
const PROFILE_START = 0.6; // posición (relativa) donde empieza a verse la curva de perfil

const PAPER = [244, 242, 237] as const;
const GOLD = [226, 193, 120] as const; // el dorado de la malla y de las puntas de los trazos
const UNDERGLOW = [176, 138, 62] as const; // oro oscuro del resplandor bajo el plato

type Rgb = readonly [number, number, number];
type Point = [x: number, y: number, scale: number];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rgba = (c: Rgb, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

type Props = {
  className?: string;
  /** Bloque de texto que queda arriba: marca el espacio libre donde se levanta el embudo. */
  clearRef?: RefObject<HTMLElement | null>;
};

export default function SingularityField({ className, clearRef }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const clearEl = clearRef?.current ?? null;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const narrow = window.matchMedia(NARROW);
    // Perfil de la superficie del borde a la boca: posición relativa y longitud acumulada.
    const pathRel = new Float32Array(PATH_SAMPLES + 1);
    const pathLength = new Float32Array(PATH_SAMPLES + 1);
    let width = 0;
    let height = 0;
    let clearTop = 0; // hasta dónde llega el texto, en píxeles desde arriba del lienzo
    let reserve = 0; // lugar que el texto deja reservado debajo suyo para el embudo (su margen inferior)
    let cssRadius = 0; // radio de la malla que calculó el hero (--field-r), en píxeles
    let frame = 0;
    let onScreen = true;

    function draw(ms: number) {
      if (!ctx || width === 0 || height === 0) return;
      const t = ms / 1000;

      ctx.clearRect(0, 0, width, height);

      // Geometría de la escena
      // Radio exterior de la malla; todo lo demás se mide contra él. Lo decide el hero
      // (--field-r): sigue al ancho de la pantalla, con un mínimo y una escala, y se achica
      // si la pantalla es muy baja. Si no se puede leer (navegadores sin @property), se
      // calcula acá, sin ese último ajuste y sin desbordar un lienzo bajo.
      const scale = narrow.matches ? SCALE_NARROW : SCALE_WIDE;
      const R =
        cssRadius > 0 ? cssRadius : Math.min(Math.max(width * 0.6, MIN_RADIUS) * scale, height * 1.25);
      const cx = width / 2;
      const tilt = TILT;
      const ky = Math.cos(tilt);
      const kz = Math.sin(tilt);
      const focal = R * 2.6;

      // El embudo se coloca de arriba hacia abajo: su punta queda separada del texto y de
      // ahí baja hasta el llano. Su altura es una proporción fija de su ancho (el radio de
      // la malla), así conserva la misma forma en escritorio y en móvil; solo se achica si
      // no entra dejando un margen de llano abajo.
      // Del texto a la punta: lo que el texto reservó debajo suyo, menos el cuerpo del
      // embudo (cono + frente del plato). Nunca menos que una separación mínima.
      const gap =
        reserve > 0 ? Math.max(26, reserve - R * (CONE + FRONT)) : Math.min(46, Math.max(26, R * 0.05));
      const room = height - R * 0.06 - (clearTop + gap);
      const rise = Math.max(Math.min(R * CONE, room), R * 0.08);
      const tipX = cx;
      const tipY = clearTop + gap; // la punta del embudo
      const baseY = tipY + rise; // altura del llano

      // La posición relativa `rel` va de 1 (borde de la malla) a INNER (la punta). El radio
      // se achica sin pausa al subir y tiende a un mínimo muy fino: el embudo se va afinando.
      const tube = R * MOUTH;
      const radiusOf = (rel: number) => tube + rel * (R - tube);
      const rim = Math.log(1 + FLARE);
      const steep = Math.log(1 + FLARE / INNER) - rim;
      // Altura de la malla: cero en el borde, `rise` en la boca.
      // Dos partes: una subida pareja a lo largo de todo el plato (LIFT), para que no sea
      // plano, y el tramo que se dispara al acercarse al centro.
      const heightOf = (rel: number) =>
        (rise / kz) *
        (LIFT * ((1 - rel) / (1 - INNER)) + (1 - LIFT) * ((Math.log(1 + FLARE / rel) - rim) / steep));
      const project = (rel: number, theta: number): Point => {
        const r = radiusOf(rel);
        const y = r * Math.sin(theta);
        const s = focal / (focal - y * 0.85);
        return [cx + r * Math.cos(theta) * s, baseY + (y * ky - heightOf(rel) * kz) * s, s];
      };
      // Visibilidad según la posición: se desvanece hacia afuera y, en el último tramo, se
      // disuelve en el resplandor de la punta. Así el cono no termina en un anillo, que
      // visto casi de canto se lee como una raya horizontal.
      const dissolve = (rel: number) => smooth(INNER, INNER * 3.5, rel);
      const fade = (rel: number) => smooth(1, 0.66, rel) * dissolve(rel);
      // Al subir, la línea se vuelve dorada.
      const tone = (rel: number) => mix(PAPER, GOLD, smooth(0.2, 0.015, rel));

      // Resplandor cálido bajo el plato: una elipse muy tenue que acompaña al embudo donde
      // sea que quede dentro del hero.
      const glowRadius = R * 0.93;
      ctx.save();
      ctx.translate(cx, baseY + R * 0.08);
      ctx.scale(1, 0.38);
      const under = ctx.createRadialGradient(0, 0, 0, 0, 0, glowRadius);
      under.addColorStop(0, rgba(UNDERGLOW, 0.15));
      under.addColorStop(0.7, rgba(UNDERGLOW, 0));
      ctx.fillStyle = under;
      ctx.fillRect(-glowRadius, -glowRadius, glowRadius * 2, glowRadius * 2);
      ctx.restore();

      const flow = (t * 0.085) % 1; // los anillos avanzan hacia el centro y suben
      const spin = t * 0.018; // rotación lenta de toda la malla
      const angleOf = (j: number, rel: number) => (j / SPOKES) * TAU + spin + TWIST * Math.log(1 / rel);

      ctx.lineWidth = 1;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Radios, por bandas entre anillos (cada banda comparte opacidad).
      for (let i = 0; i < RINGS; i++) {
        const relA = Math.pow(RATIO, i + flow);
        if (relA <= INNER) continue;
        const relB = Math.max(INNER, relA * RATIO);
        const mid = Math.sqrt(relA * relB);
        // En el cuello los radios pesan más: son los que dibujan la curva.
        const alpha = fade(mid) * (0.16 + 0.2 * smooth(0.12, 0.015, mid));
        if (alpha < 0.004) continue;

        ctx.beginPath();
        for (let j = 0; j < SPOKES; j++) {
          const [x0, y0] = project(relA, angleOf(j, relA));
          const [x1, y1] = project(relB, angleOf(j, relB));
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
        }
        ctx.strokeStyle = rgba(tone(mid), alpha);
        ctx.stroke();
      }

      // Anillos y, sobre cada cruce con un radio, un punto.
      const ring = (rel: number) => {
        ctx.beginPath();
        for (let k = 0; k <= RING_STEPS; k++) {
          const [x, y] = project(rel, (k / RING_STEPS) * TAU);
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      };
      for (let i = 0; i < RINGS; i++) {
        const rel = Math.pow(RATIO, i + flow);
        if (rel <= INNER) continue;
        const visibility = fade(rel);
        if (visibility < 0.01) continue;
        const color = tone(rel);

        ring(rel);
        ctx.strokeStyle = rgba(color, visibility * 0.26);
        ctx.stroke();

        ctx.beginPath();
        for (let j = 0; j < SPOKES; j++) {
          const [x, y, s] = project(rel, angleOf(j, rel));
          const size = Math.max(0.9, 1.5 * s * Math.min(1, rel * 9 + 0.35));
          ctx.rect(x - size / 2, y - size / 2, size, size);
        }
        ctx.fillStyle = rgba(color, Math.min(0.85, visibility * 0.7));
        ctx.fill();
      }

      // El perfil de la superficie, dibujado a cada lado como la curva de un gráfico:
      // pegada al eje, se despega y termina vertical, en los dos puntos de la boca.
      ctx.lineWidth = 1.2;
      for (const side of [0, Math.PI]) {
        const steps = 72;
        let [x0, y0] = project(PROFILE_START, side);
        for (let i = 1; i <= steps; i++) {
          const rel = PROFILE_START * Math.pow(INNER / PROFILE_START, i / steps);
          const [x1, y1] = project(rel, side);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.strokeStyle = rgba(
            GOLD,
            0.62 * smooth(PROFILE_START, PROFILE_START * 0.45, rel) * (0.3 + 0.7 * dissolve(rel)),
          );
          ctx.stroke();
          x0 = x1;
          y0 = y1;
        }
      }

      ctx.lineWidth = 1;

      // Recorrido de los trazos (del borde visible a la boca) y su longitud acumulada.
      pathRel[0] = PATH_START;
      pathLength[0] = 0;
      for (let i = 1; i <= PATH_SAMPLES; i++) {
        const rel = PATH_START * Math.pow(INNER / PATH_START, i / PATH_SAMPLES);
        const before = pathRel[i - 1];
        pathRel[i] = rel;
        pathLength[i] =
          pathLength[i - 1] + Math.hypot(radiusOf(before) - radiusOf(rel), heightOf(rel) - heightOf(before));
      }
      const total = pathLength[PATH_SAMPLES];

      // Posición tras una fracción `q` del tiempo (0 en el borde, 1 en la boca): la distancia
      // recorrida crece como e^(k·q).
      const pointAt = (q: number, spoke: number): Point => {
        const target = (total * (Math.exp(GROWTH * clamp01(q)) - 1)) / (Math.exp(GROWTH) - 1);
        let low = 0;
        let high = PATH_SAMPLES;
        while (high - low > 1) {
          const middle = (low + high) >> 1;
          if (pathLength[middle] < target) low = middle;
          else high = middle;
        }
        const span = pathLength[high] - pathLength[low] || 1;
        const f = clamp01((target - pathLength[low]) / span);
        const rel = pathRel[low] * Math.pow(pathRel[high] / pathRel[low], f);
        return project(rel, angleOf(spoke, rel));
      };

      ctx.globalCompositeOperation = 'lighter';

      // Dónde va cada trazo; la boca se enciende un instante cuando llega uno.
      const times: number[] = [];
      let pulse = 0;
      for (let p = 0; p < TRACERS; p++) {
        const cycle = t / PERIOD + p / TRACERS;
        // 0 → 1: el viaje hasta la boca; de 1 a 1 + TAIL: la estela termina de entrar y se va.
        const time = (cycle - Math.floor(cycle)) * (1 + TAIL);
        times.push(time);
        if (time >= 1) pulse = Math.max(pulse, 1 - (time - 1) / TAIL);
      }
      const glowBoost = 1 + pulse * 0.4;

      // Trazos dorados: lentos en el llano, cada vez más rápidos al subir. Al llegar a la punta
      // desaparecen: la estela termina de entrar y se va.
      for (let p = 0; p < TRACERS; p++) {
        const time = times[p];
        const lap = Math.floor(t / PERIOD + p / TRACERS);
        const spoke = (p * 11 + lap * 7) % SPOKES;
        const presence = smooth(0, 0.1, time);

        let px = 0;
        let py = 0;
        let ps = 1;
        ctx.lineWidth = 1.3;
        for (let k = TAIL_STEPS; k >= 0; k--) {
          const [x, y, scale] = pointAt(time - (k / TAIL_STEPS) * TAIL, spoke);
          if (k < TAIL_STEPS) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(x, y);
            ctx.strokeStyle = rgba(GOLD, presence * 0.75 * Math.pow(1 - k / TAIL_STEPS, 1.5));
            ctx.stroke();
          }
          px = x;
          py = y;
          ps = scale;
        }

        // La punta: se ve mientras viaja; al llegar a la boca ya no se dibuja.
        if (time < 1) {
          const spread = 13 * ps;
          const glow = ctx.createRadialGradient(px, py, 0, px, py, spread);
          glow.addColorStop(0, rgba(GOLD, 0.5 * presence));
          glow.addColorStop(1, rgba(GOLD, 0));
          ctx.fillStyle = glow;
          ctx.fillRect(px - spread, py - spread, spread * 2, spread * 2);
          ctx.beginPath();
          ctx.arc(px, py, (TRACER_DOT / 2) * ps, 0, TAU);
          ctx.fillStyle = rgba(GOLD, presence);
          ctx.fill();
        }
      }
      ctx.lineWidth = 1;

      // La punta del cono no lleva ningún punto ni anillo: la malla se disuelve y queda solo
      // un resplandor muy tenue, sin borde, que se aviva un instante cuando llega un trazo.
      const reach = R * 0.1;
      const halo = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, reach);
      halo.addColorStop(0, rgba(GOLD, 0.15 * glowBoost));
      halo.addColorStop(0.3, rgba(GOLD, 0.07 * glowBoost));
      halo.addColorStop(0.65, rgba(GOLD, 0.02 * glowBoost));
      halo.addColorStop(1, rgba(GOLD, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(tipX - reach, tipY - reach, reach * 2, reach * 2);
      ctx.globalCompositeOperation = 'source-over';
    }

    function loop(ms: number) {
      draw(ms);
      frame = requestAnimationFrame(loop);
    }

    // Un instante fijo para cuando no hay animación (elegido con trazos a distintas alturas).
    const STILL = 26500;

    function start() {
      cancelAnimationFrame(frame);
      if (reduceMotion.matches) draw(STILL);
      else if (onScreen) frame = requestAnimationFrame(loop);
    }

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      clearTop = clearEl ? clearEl.getBoundingClientRect().bottom - rect.top : height * 0.4;
      const clearStyle = clearEl ? getComputedStyle(clearEl) : null;
      reserve = clearStyle ? parseFloat(clearStyle.marginBottom) || 0 : 0;
      cssRadius = clearStyle ? parseFloat(clearStyle.getPropertyValue('--field-r')) || 0 : 0;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduceMotion.matches || !onScreen) draw(STILL);
    }

    // El texto cambia de alto cuando cargan las fuentes o cambia el ancho: se vuelve a medir.
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    if (clearEl) resizeObserver.observe(clearEl);

    const visibilityObserver = new IntersectionObserver((entries) => {
      // Si llegan varios avisos juntos, vale el último.
      const entry = entries[entries.length - 1];
      onScreen = entry.isIntersecting;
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
