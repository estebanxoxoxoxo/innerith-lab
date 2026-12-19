import type { Motif as MotifKind } from '../content';
import styles from './Motif.module.css';

// Ilustraciones de línea fina para cada producto, pensadas para ir sobre una placa de tinta.
// Comparten trazo, nodos y un único acento dorado; el movimiento es lento y discreto.

const frame = { viewBox: '0 0 400 300', fill: 'none', 'aria-hidden': true } as const;

// Internet de Agentes: una malla sin centro, con paquetes que viajan entre nodos.
function Network() {
  const nodes = [
    [64, 104],
    [136, 58],
    [296, 56],
    [344, 132],
    [270, 170],
    [180, 172],
    [160, 248],
    [252, 242],
  ];
  const agents = [
    [216, 92],
    [98, 204],
    [332, 216],
  ];
  const routes = [
    { d: 'M64 104L136 58L216 92', dur: 5, begin: 0 },
    { d: 'M332 216L252 242L160 248L98 204', dur: 7, begin: 1.4 },
    { d: 'M344 132L270 170L180 172L98 204', dur: 7.5, begin: 3.1 },
    { d: 'M216 92L296 56L344 132L332 216', dur: 8, begin: 4.6 },
  ];

  return (
    <svg {...frame} className={styles.motif}>
      {/* La red sigue más allá de la placa: estas líneas se prolongan bien afuera del
          dibujo, por si la placa es más alta o más ancha que él. */}
      <path
        className={styles.faint}
        d="M64 104L-200 -3M136 58L-12 -300M296 56L512 -300M344 132L600 41M332 216L600 342M252 242L375 600M160 248L11 600M98 204L-200 289"
      />
      <path
        className={styles.line}
        d="M64 104L136 58L216 92L296 56L344 132L270 170L216 92L180 172L64 104M64 104L98 204L180 172L160 248L98 204M160 248L252 242L270 170L180 172M252 242L332 216L344 132"
      />
      {nodes.map(([x, y]) => (
        <circle key={`${x}-${y}`} className={styles.node} cx={x} cy={y} r="4" />
      ))}
      {agents.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle className={styles.halo} cx={x} cy={y} r="13" />
          <circle className={styles.gold} cx={x} cy={y} r="5" />
        </g>
      ))}
      <g className={styles.moving}>
        {routes.map((route) => (
          <circle key={route.d} className={styles.packet} r="2.4" opacity="0">
            <animateMotion dur={`${route.dur}s`} begin={`${route.begin}s`} repeatCount="indefinite" path={route.d} />
            <animate
              attributeName="opacity"
              values="0;1;1;0"
              keyTimes="0;0.08;0.92;1"
              dur={`${route.dur}s`}
              begin={`${route.begin}s`}
              repeatCount="indefinite"
            />
          </circle>
        ))}
      </g>
    </svg>
  );
}

// Innerith: muchas líneas que colapsan en una sola.
function Converge() {
  const inputs = Array.from({ length: 13 }, (_, i) => 42 + i * 18);
  const curve = (y: number) => `M34 ${y}C132 ${y} 150 150 240 150`;

  return (
    <svg {...frame} className={styles.motif}>
      {inputs.map((y, i) => (
        <g key={y}>
          <path className={styles.line} d={curve(y)} />
          <path
            className={styles.flow}
            d={curve(y)}
            pathLength={100}
            style={{ animationDelay: `${((i * 5) % 13) * -0.42}s` }}
          />
          {i % 3 === 0 ? (
            <rect className={styles.node} x="26" y={y - 3.5} width="7" height="7" />
          ) : i % 3 === 1 ? (
            <circle className={styles.node} cx="29.5" cy={y} r="3.5" />
          ) : (
            <rect className={styles.node} x="26" y={y - 3.5} width="7" height="7" transform={`rotate(45 29.5 ${y})`} />
          )}
        </g>
      ))}
      <path className={styles.strong} d="M240 150H366" />
      <path className={`${styles.flow} ${styles.fast}`} d="M240 150H366" pathLength={100} />
      <circle className={styles.ring} cx="240" cy="150" r="30" />
      <circle className={styles.halo} cx="240" cy="150" r="17" />
      <circle className={styles.gold} cx="240" cy="150" r="7" />
      <circle className={styles.node} cx="370" cy="150" r="4" />
    </svg>
  );
}

// Plataforma Educativa: una ruta que sube por niveles hasta la meta.
function Path() {
  const stairs = 'M40 220H116V174H192V128H268V82H352';
  const ticks = Array.from({ length: 14 }, (_, i) => 40 + i * 24);

  return (
    <svg {...frame} className={styles.motif}>
      <path className={styles.faint} d={`M40 250H352${ticks.map((x) => `M${x} 250v${x % 120 === 40 ? 9 : 5}`).join('')}`} />
      <path className={styles.dashed} d="M40 220C168 220 196 82 352 82" />
      <path className={styles.line} d={stairs} />
      <circle className={styles.node} cx="40" cy="220" r="4" />
      <circle className={styles.node} cx="116" cy="174" r="4" />
      <circle className={styles.node} cx="192" cy="128" r="4" />
      <circle className={styles.node} cx="268" cy="82" r="4" />
      <circle className={styles.ring} cx="352" cy="82" r="22" />
      <circle className={styles.halo} cx="352" cy="82" r="14" />
      <circle className={styles.gold} cx="352" cy="82" r="6" />
      <g className={styles.moving}>
        <circle className={styles.packet} r="2.6" opacity="0">
          <animateMotion dur="8s" repeatCount="indefinite" path={stairs} />
          <animate
            attributeName="opacity"
            values="0;1;1;0"
            keyTimes="0;0.06;0.9;1"
            dur="8s"
            repeatCount="indefinite"
          />
        </circle>
      </g>
    </svg>
  );
}

const motifs = { network: Network, rings: Converge, steps: Path };

export default function Motif({ kind }: { kind: MotifKind }) {
  const Component = motifs[kind];
  return <Component />;
}
