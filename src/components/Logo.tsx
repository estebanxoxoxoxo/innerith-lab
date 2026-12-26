// Marca: el embudo invertido del hero, solo, sin el llano, dibujado como él: una malla de anillos y
// radios que se cruzan sobre una pared que se cierra en curva exponencial. Todo en el dorado del
// sitio (.logo-gold). Se ve la cara de adelante, así los cruces quedan limpios en tamaño chico.
// public/favicon.svg es el mismo dibujo con menos líneas, para que se lea a 16 px.
const CENTER = 16;
const TOP = 2;
const BOTTOM = 26.2;
const MOUTH = 0.75; // radio de la punta
const BASE = 14.6; // radio de la base
const CURVE = 3.3; // cuánto se dispara la pared al acercarse al centro
const TILT = 0.24; // cuánto se abren los anillos: la cámara mira casi de perfil
const RINGS = 11;
const SPOKES = 10;

// Un punto de la superficie: `up` va de 0 (base) a 1 (punta) y `turn`, de 0 a 1 por el frente.
function surface(up: number, turn: number) {
  const radius =
    MOUTH + ((BASE - MOUTH) * (Math.exp(-CURVE * up) - Math.exp(-CURVE))) / (1 - Math.exp(-CURVE));
  const angle = turn * Math.PI;
  const x = CENTER - radius * Math.cos(angle);
  const y = BOTTOM + (TOP - BOTTOM) * up + radius * TILT * Math.sin(angle);
  return `${x.toFixed(2)} ${y.toFixed(2)}`;
}

const line = (steps: number, point: (k: number) => string) =>
  `M${Array.from({ length: steps + 1 }, (_, i) => point(i / steps)).join('L')}`;

const rings = Array.from({ length: RINGS }, (_, i) => line(24, (k) => surface(i / RINGS, k)));
const spokes = Array.from({ length: SPOKES - 1 }, (_, i) => line(24, (k) => surface(k, (i + 1) / SPOKES)));
const mesh = [...rings, ...spokes].join('');
const walls = [0, 1].map((side) => line(24, (k) => surface(k, side))).join('');

export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className="logo-gold"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path strokeWidth="0.45" strokeOpacity="0.8" d={mesh} />
      <path strokeWidth="0.55" d={walls} />
    </svg>
  );
}
