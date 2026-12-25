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

// Plataforma Educativa: una lección completa y sin palabras. Un video, el camino de piezas
// que abre, dos preguntas de opción múltiple bien contestadas y lo que se gana. Las escenas
// comparten un ciclo de 16 s; los tiempos están en Motif.module.css.
const icons = {
  video: 'M-4.5 -7L7 0L-4.5 7Z',
  article: 'M-8 -5H8M-8 0H8M-8 5H2',
  chat: 'M-8 -7H8V3H-1L-5 7V3H-8Z',
  image: 'M-9 7L-3 -2L2 4L5 1L9 7ZM4 -5a1.6 1.6 0 1 0 .01 0',
  exercise: 'M-7 7L-6 2L4 -8L8 -4L-2 6ZM1 -5L5 -1',
  check: 'M-7 0L-2 5L7 -5',
};

function Lesson() {
  const stops = [
    { x: 200, y: 38, icon: icons.video },
    { x: 246, y: 94, icon: icons.article },
    { x: 216, y: 150, icon: icons.chat },
    { x: 158, y: 206, icon: icons.image },
    { x: 200, y: 262, icon: icons.exercise },
  ];
  const turn = (i: number) => ({ animationDelay: `${2.9 + i * 0.55}s` });
  // Cada pregunta: su ícono, el largo de los renglones de las opciones y cuál es la correcta.
  const questions = [
    { icon: icons.image, options: [62, 88, 74, 50], correct: 2 },
    { icon: icons.article, options: [80, 56, 92, 68], correct: 1 },
  ];
  const optionY = (i: number) => 122 + i * 33;

  return (
    // Dibujo angosto (220 de ancho) para que en una placa alta crezca hasta llenarla.
    <svg {...frame} viewBox="0 0 220 300" className={styles.motif}>
      <g transform="translate(-90 0)">
        {/* 1. El video, que al terminar se encoge hasta ser la primera parada del camino. */}
        <g className={`${styles.scene} ${styles.video}`}>
          <rect className={styles.screen} x="120" y="96" width="160" height="108" rx="10" />
          <circle className={styles.halo} cx="200" cy="143" r="25" />
          <path className={styles.gold} d="M192 130L215 143L192 156Z" />
          <path className={styles.track} d="M136 187H264" />
          <path className={`${styles.fill} ${styles.playing}`} d="M136 187H264" />
        </g>

        {/* 2. El camino: las piezas se completan una a una. */}
        <g className={`${styles.scene} ${styles.path}`}>
          {stops.slice(1).map(({ x, y }, i) => (
            <g key={y}>
              <path className={styles.track} d={`M${stops[i].x} ${stops[i].y}L${x} ${y}`} />
              <path className={`${styles.fill} ${styles.turn}`} style={turn(i + 0.6)} d={`M${stops[i].x} ${stops[i].y}L${x} ${y}`} />
            </g>
          ))}
          {stops.map(({ x, y, icon }, i) => (
            <g key={y} transform={`translate(${x} ${y})`}>
              <circle className={styles.stop} r="20" />
              <path className={styles.icon} d={icon} />
              <g className={styles.turn} style={turn(i)}>
                {i === stops.length - 1 && <circle className={styles.halo} r="28" />}
                <circle className={styles.gold} r="20" />
                <path className={styles.iconDone} d={icon} />
              </g>
            </g>
          ))}
        </g>

        {/* 3. Dos preguntas de opción múltiple: se toca la correcta, su borde se pone dorado y
            se pasa a la pantalla siguiente. */}
        {questions.map(({ icon, options, correct }, q) => (
          <g key={q} className={`${styles.scene} ${q ? styles.second : styles.first}`}>
            <rect className={styles.screen} x="106" y="36" width="188" height="228" rx="16" />
            <path className={styles.track} d="M130 60H270" />
            {q > 0 && <path className={styles.fill} d="M130 60H177" />}
            <path
              className={`${styles.fill} ${styles.grow}`}
              style={{ transformOrigin: `${130 + q * 47}px 60px` }}
              d={`M${130 + q * 47} 60h47`}
            />
            <circle className={styles.halo} cx="145" cy="92" r="15" />
            <path className={`${styles.icon} ${styles.lit}`} transform="translate(145 92) scale(0.85)" d={icon} />
            <path className={styles.question} d={`M172 86H262M172 98H${q ? 214 : 236}`} />
            {options.map((width, i) => (
              <g key={i}>
                <rect className={styles.option} x="130" y={optionY(i)} width="140" height="26" rx="7" />
                <path className={styles.answer} d={`M144 ${optionY(i) + 13}h${width}`} />
              </g>
            ))}
            <rect className={styles.chosen} x="130" y={optionY(correct)} width="140" height="26" rx="7" />
            <g transform={`translate(246 ${optionY(correct) + 14})`}>
              <circle className={styles.finger} r="12" />
            </g>
          </g>
        ))}

        {/* 4. El premio. */}
        <g className={`${styles.scene} ${styles.reward}`}>
          <rect className={styles.screen} x="106" y="36" width="188" height="228" rx="16" />
          <path className={styles.track} d="M130 60H270" />
          <path className={styles.fill} d="M130 60H224" />
          <path className={`${styles.fill} ${styles.grow}`} style={{ transformOrigin: '224px 60px' }} d="M224 60H270" />
          <g transform="translate(200 134)">
            <path
              className={styles.sparks}
              d="M0 -42V-50M30 -30L36 -36M42 0H50M30 30L36 36M0 42V50M-30 30L-36 36M-42 0H-50M-30 -30L-36 -36"
            />
            <g className={styles.coin}>
              <circle className={styles.halo} r="37" />
              <circle className={styles.gold} r="28" />
              <path className={styles.iconDone} d={icons.check} transform="scale(1.5)" />
            </g>
          </g>
          <text className={styles.prize} x="200" y="230">
            +20 EC
          </text>
        </g>
      </g>
    </svg>
  );
}

const motifs = { network: Network, rings: Converge, lesson: Lesson };

export default function Motif({ kind }: { kind: MotifKind }) {
  const Component = motifs[kind];
  return <Component />;
}
