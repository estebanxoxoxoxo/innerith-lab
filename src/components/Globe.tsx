import { useEffect, useRef, type ReactNode } from 'react';
import { land, type LonLat } from './world';
import styles from './Motif.module.css';

type Point = [number, number];

export type DataCenter = {
  city: LonLat;
  /** En qué segundo le llegan todos sus despliegues, a la vez. */
  lands: number;
  /** Lo que recibe: de dónde sale (en coordenadas del dibujo) y con qué ícono viaja. */
  drops: { from: Point; icon: ReactNode }[];
};

type Props = {
  center: Point;
  radius: number;
  dataCenters: DataCenter[];
  /** Segundo en que aparece, duración del ciclo y cuánto se estira (los tiempos van sin estirar). */
  start: number;
  cycle: number;
  pace: number;
};

const FLIGHT = 0.95;
const rad = Math.PI / 180;
// Se lo mira un poco desde el norte. Gira hacia el este: arranca en Asia y termina en América.
const TILT = 16 * rad;
const FIRST_LONGITUDE = 140;
const SPEED = 30;

// Un centro de datos: tres servidores apilados, cada uno con su luz y su ranura.
const servers = [-10.5, -3, 4.5];
const rack = servers.map((y) => `M-9 ${y}H9a1.5 1.5 0 0 1 1.5 1.5V${y + 4.5}a1.5 1.5 0 0 1 -1.5 1.5H-9a1.5 1.5 0 0 1 -1.5 -1.5V${y + 1.5}a1.5 1.5 0 0 1 1.5 -1.5Z`).join('');
const rackDetail = servers.map((y) => `M-6.8 ${y + 3}h0M-1 ${y + 3}H7`).join('');

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
const mix = ([ax, ay]: Point, [bx, by]: Point, k: number): Point => [ax + (bx - ax) * k, ay + (by - ay) * k];
const write = ([x, y]: Point) => `${x.toFixed(2)} ${y.toFixed(2)}`;

// Un mundo que gira y recibe despliegues en sus centros de datos. Una esfera no se puede girar con CSS, así que cada cuadro
// se calcula acá, pero la hora la da la animación CSS del grupo: siempre va a la par del resto.
export default function Globe({ center, radius, dataCenters, start, cycle, pace }: Props) {
  const root = useRef<SVGGElement>(null);
  const dots = useRef<SVGPathElement>(null);
  const trails = useRef<(SVGPathElement | null)[]>([]);
  const rings = useRef<(SVGCircleElement | null)[]>([]);
  const chips = useRef<(SVGGElement | null)[]>([]);
  const racks = useRef<(SVGGElement | null)[]>([]);
  const lights = useRef<(SVGGElement | null)[]>([]);
  const scene = useRef({ center, radius, dataCenters, start, cycle, pace });
  scene.current = { center, radius, dataCenters, start, cycle, pace };

  useEffect(() => {
    const group = root.current;
    if (!group) return;
    let request = 0;

    const draw = () => {
      request = requestAnimationFrame(draw);
      const { center, radius, dataCenters, start, cycle, pace } = scene.current;
      const now = group.getAnimations()[0]?.currentTime;
      if (typeof now !== 'number') return;
      const time = (now / 1000 / pace) % cycle;
      if (time < start) return;

      const middle = FIRST_LONGITUDE - SPEED * (time - start);
      // Dónde se ve un lugar, y qué tan de frente está (0 en el borde, negativo si quedó atrás).
      const place = ([lon, lat]: LonLat) => {
        const turn = (lon - middle) * rad;
        const x = Math.cos(lat * rad) * Math.sin(turn);
        const y = Math.sin(lat * rad);
        const z = Math.cos(lat * rad) * Math.cos(turn);
        return {
          at: [center[0] + radius * x, center[1] - radius * (y * Math.cos(TILT) - z * Math.sin(TILT))] as Point,
          facing: y * Math.sin(TILT) + z * Math.cos(TILT),
        };
      };

      let path = '';
      for (const point of land) {
        const { at, facing } = place(point);
        if (facing > 0.04) path += `M${write(at)}h0`;
      }
      dots.current?.setAttribute('d', path);

      let i = 0; // los despliegues se numeran de corrido, centro tras centro
      dataCenters.forEach(({ city, lands, drops }, c) => {
        const { at: hub, facing } = place(city);
        const flight = clamp((time - lands + FLIGHT) / FLIGHT);
        const k = smooth(flight);
        const since = time - lands;
        const seen = clamp((facing - 0.08) / 0.22);

        for (const { from } of drops) {
          // El vuelo es una curva hacia donde está el centro en ese momento, con lo que cae justo.
          const [mx, my] = mix(from, hub, 0.5);
          const bend: Point = [mx, my - 26];
          const reached = mix(from, bend, k);
          const position = mix(reached, mix(bend, hub, k), k);

          const trail = trails.current[i];
          trail?.setAttribute('d', `M${write(from)}Q${write(reached)} ${write(position)}`);
          trail?.setAttribute('opacity', String(flight > 0 ? clamp(1 - since / 0.5) * (since < 0 ? 1 : seen) : 0));

          // Al llegar se achica y entra al centro: deja de verse como lenguaje.
          const entering = clamp((k - 0.8) / 0.2);
          const chip = chips.current[i];
          chip?.setAttribute('transform', `translate(${write(position)}) scale(${(1 - 0.6 * entering).toFixed(3)})`);
          chip?.setAttribute('opacity', String(since < 0 ? clamp(flight * 6) * (1 - entering ** 3) : 0));
          i++;
        }

        // El centro de datos está desde antes, apagado, y se enciende con lo que recibe.
        racks.current[c]?.setAttribute('transform', `translate(${write(hub)}) scale(${(0.72 + 0.28 * seen).toFixed(3)})`);
        racks.current[c]?.setAttribute('opacity', String(seen));
        lights.current[c]?.setAttribute('opacity', String(clamp(since / 0.25)));

        const ring = rings.current[c];
        const wave = clamp(since / 0.8);
        ring?.setAttribute('cx', hub[0].toFixed(2));
        ring?.setAttribute('cy', hub[1].toFixed(2));
        ring?.setAttribute('r', (12 + 13 * wave).toFixed(2));
        ring?.setAttribute('opacity', String(since > 0 ? (1 - wave) * 0.8 * seen : 0));
      });
    };

    const observer = new IntersectionObserver((entries) => {
      cancelAnimationFrame(request);
      if (entries[entries.length - 1].isIntersecting) request = requestAnimationFrame(draw);
    });
    observer.observe(group.ownerSVGElement ?? group);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(request);
    };
  }, []);

  const [cx, cy] = center;
  const drops = dataCenters.flatMap((dataCenter) => dataCenter.drops);
  return (
    <g ref={root} className={styles.globe} style={{ transformOrigin: `${cx}px ${cy}px` }}>
      {/* Los puntos se apagan hacia el borde: es lo que le da volumen. */}
      <radialGradient id="globe-land" gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={radius}>
        <stop offset="0.5" stopColor="currentColor" stopOpacity="0.85" />
        <stop offset="1" stopColor="currentColor" stopOpacity="0.2" />
      </radialGradient>
      <circle className={styles.base} cx={cx} cy={cy} r={radius} />
      <path ref={dots} className={styles.land} stroke="url(#globe-land)" />
      {drops.map((_, i) => (
        <path key={i} ref={(el) => void (trails.current[i] = el)} className={styles.used} opacity="0" />
      ))}
      {dataCenters.map((_, c) => (
        <circle key={c} ref={(el) => void (rings.current[c] = el)} className={styles.used} opacity="0" />
      ))}
      {drops.map(({ icon }, i) => (
        <g key={i} ref={(el) => void (chips.current[i] = el)} opacity="0">
          <circle className={styles.chip} r="11" />
          {icon}
        </g>
      ))}
      {dataCenters.map((_, c) => (
        <g key={c} ref={(el) => void (racks.current[c] = el)} opacity="0">
          <path className={styles.rack} d={rack} />
          <path className={styles.rackDetail} d={rackDetail} />
          <g ref={(el) => void (lights.current[c] = el)} opacity="0">
            <path className={styles.rackLit} d={rack} />
            <path className={styles.rackDetailLit} d={rackDetail} />
          </g>
        </g>
      ))}
    </g>
  );
}
