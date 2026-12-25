import type { CSSProperties } from 'react';
import type { Motif as MotifKind } from '../content';
import { browsers, docker, git, languages } from './languageLogos';
import styles from './Motif.module.css';

// Ilustraciones de línea fina para cada producto, pensadas para ir sobre una placa de tinta.
// Comparten trazo, nodos y un único acento dorado; el movimiento es lento y discreto.

const frame = { viewBox: '0 0 400 300', fill: 'none', 'aria-hidden': true } as const;

// En qué segundo de su ciclo empieza a moverse una pieza.
const at = (seconds: number) => ({ animationDelay: `${seconds}s` });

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

// Innerith: se entra a un único repositorio de git y se abren sus archivos: cada uno usa a los
// de otros lenguajes; todos se compilan en un paquete, que se despliega en varios entornos
// nativos.
// Los tiempos están pensados para un ciclo de 23,5 s; PACE lo estira entero (1.4 = 40 % más lento).
const PACE = 1.4;
const step = (seconds: number) => at(seconds * PACE);
const cycle = { '--cycle': `${23.5 * PACE}s` } as CSSProperties;

const cube = ['M0 -24L21 -12L0 0L-21 -12Z', 'M-21 -12L0 0V24L-21 12Z', 'M21 -12L0 0V24L21 12Z'];
// Los entornos: uno por lenguaje y, arriba, los navegadores.
const runtimes = [
  { x: 66, y: 62, file: 'app.ts' },
  { x: 200, y: 36 },
  { x: 334, y: 62, file: 'model.py' },
  { x: 334, y: 238, file: 'Api.java' },
  { x: 200, y: 264, file: 'server.go' },
  { x: 66, y: 238, file: 'core.rs' },
];

// El símbolo del lenguaje de un archivo, según su extensión.
function Language({ file, x, y, size }: { file: string; x: number; y: number; size: number }) {
  const extension = file.split('.')[1];
  // El logo de Go es muy apaisado: se agranda para que pese lo mismo que los demás.
  const scale = (size / 24) * (extension === 'go' ? 1.4 : 1);
  const shift = size / 2 - 12 * scale;
  return (
    <path
      className={styles.language}
      transform={`translate(${x + shift} ${y + shift}) scale(${scale})`}
      d={languages[extension]}
    />
  );
}

function Compiler() {
  const files = ['app.ts', 'model.py', 'Api.java', 'server.go', 'core.rs'];
  // Los tres archivos que se abren, y a cuáles usa cada uno.
  const opened = [
    { file: 0, start: 3, uses: [{ file: 1, call: 'model.run()' }, { file: 4, call: 'core.hash()' }] },
    { file: 1, start: 6.6, uses: [{ file: 2, call: 'Api.fetch()' }, { file: 4, call: 'core.sum()' }] },
    { file: 3, start: 10.2, uses: [{ file: 0, call: 'app.state()' }, { file: 2, call: 'Api.save()' }] },
  ];
  const row = (file: number) => 88 + file * 36;

  return (
    <svg {...frame} className={styles.motif} style={cycle}>
      {/* 1. Un solo repositorio, con todos los lenguajes adentro. La imagen se acerca y se entra. */}
      <g className={styles.repo}>
        <path className={styles.gold} transform="translate(152 52) scale(4)" d={git} />
        <text className={`${styles.code} ${styles.centered}`} x="200" y="190">
          One repository
        </text>
        {files.map((file, i) => (
          <Language key={file} file={file} x={131 + i * 30} y={212} size={18} />
        ))}
      </g>

      {/* 2. Adentro: a la izquierda los archivos, a la derecha el que está abierto. */}
      <g className={styles.editor}>
        <rect className={styles.screen} x="34" y="34" width="332" height="232" rx="12" />
        <path className={styles.divider} d="M150 34V266M150 70H366" />
        <path className={styles.gold} transform="translate(46 44) scale(0.7)" d={git} />
        <path className={styles.answer} d="M72 53H112" />
        {files.map((file, i) => (
          <text key={file} className={styles.code} x="54" y={row(i) + 4.5}>
            {file}
          </text>
        ))}
        {opened.map(({ file, start, uses }) => (
          <g key={file} className={styles.opened} style={step(start)}>
            <rect className={styles.gold} x="44" y={row(file) - 13} width="86" height="26" rx="6" />
            <text className={`${styles.code} ${styles.codeOnGold}`} x="54" y={row(file) + 4.5}>
              {files[file]}
            </text>
            <text className={styles.code} x="168" y="57">
              {files[file]}
            </text>
            <path className={styles.answer} d="M170 160H262M170 232H226" />
            {uses.map((use, u) => (
              <g key={use.file} className={styles.appear} style={step(start + 0.6 + u * 0.8)}>
                <rect className={styles.used} x="44" y={row(use.file) - 13} width="86" height="26" rx="6" />
                <path
                  className={styles.used}
                  d={`M130 ${row(use.file)}C156 ${row(use.file)} 138 ${97 + u * 26} 162 ${97 + u * 26}`}
                />
                {/* El símbolo va pegado al final: cada letra mide 7,8. */}
                <Language file={files[use.file]} x={178 + 7.8 * (7 + files[use.file].length)} y={89.5 + u * 26} size={14} />
                <text className={styles.code} x="170" y={101 + u * 26}>
                  <tspan className={styles.keyword}>import </tspan>
                  <tspan className={styles.codeGold}>{files[use.file]}</tspan>
                </text>
                <text className={styles.code} x="182" y={188 + u * 24}>
                  {use.call}
                </text>
              </g>
            ))}
          </g>
        ))}
      </g>

      {/* 4. El despliegue (va detrás del paquete): a cada entorno le llega un contenedor de Docker
          y queda activo. */}
      <g className={styles.deploy}>
        {runtimes.map(({ x, y, file }, i) => {
          const half = file ? 28 : 48;
          return (
            <g key={i}>
              <path className={styles.route} style={step(18.3 + i * 0.12)} pathLength={100} d={`M200 150L${x} ${y}`} />
              <g transform="translate(200 150)">
                <g
                  className={styles.ship}
                  style={{ '--x': `${x - 200}px`, '--y': `${y - 150}px`, ...step(19.3 + i * 0.18) } as CSSProperties}
                >
                  <circle className={styles.base} r="17" />
                  <path className={styles.gold} transform="translate(-12 -12.5)" d={docker} />
                </g>
              </g>
              <g className={styles.appear} style={step(18.7 + i * 0.12)}>
                <rect className={styles.screen} x={x - half} y={y - 28} width={half * 2} height="56" rx="12" />
                {file ? (
                  <Language file={file} x={x - 14} y={y - 14} size={28} />
                ) : (
                  browsers.map((browser, b) => (
                    <path
                      key={browser}
                      className={styles.language}
                      transform={`translate(${x - 38 + b * 28} ${y - 10}) scale(${20 / 24})`}
                      d={browser}
                    />
                  ))
                )}
              </g>
              <g className={styles.appear} style={step(20.6 + i * 0.18)}>
                <rect className={styles.used} x={x - half} y={y - 28} width={half * 2} height="56" rx="12" />
                <circle className={styles.gold} cx={x + half - 2} cy={y - 26} r="8" />
                <path className={styles.iconDone} transform={`translate(${x + half - 2} ${y - 26}) scale(0.5)`} d="M-7 0L-2 5L7 -5" />
              </g>
            </g>
          );
        })}
      </g>

      {/* 3. La compilación: los lenguajes se juntan y arman, cara por cara, un solo paquete;
          mientras tanto el anillo gira, y se cierra al terminar. */}
      <g className={styles.build}>
        <circle className={styles.base} cx="200" cy="150" r="42" />
        <g transform="translate(200 150)">
          <g className={styles.compiling}>
            <circle className={styles.loader} pathLength={100} r="42" />
          </g>
          <circle className={`${styles.used} ${styles.compiled} ${styles.appear}`} style={step(17.5)} r="42" />
          <path className={styles.icon} d={cube.join('')} />
          {cube.map((face, i) => (
            <path key={face} className={`${styles.face} ${styles.appear}`} style={step(16.1 + i * 0.5)} fillOpacity={1 - i * 0.24} d={face} />
          ))}
        </g>
      </g>
      {files.map((file, i) => {
        const angle = ((i * 72 - 90) * Math.PI) / 180;
        const from = { '--x': `${Math.cos(angle) * 128}px`, '--y': `${Math.sin(angle) * 108}px` } as CSSProperties;
        return (
          <g key={file} transform="translate(200 150)">
            <g className={styles.merge} style={{ ...from, ...step(13.9 + i * 0.2) }}>
              <circle className={styles.chip} r="20" />
              <Language file={file} x={-11} y={-11} size={22} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

// Plataforma Educativa: una lección completa. De un video se genera un camino de piezas, se
// contestan bien dos preguntas de opción múltiple, se ganan EC, se
// entra a la tienda desde el menú, se gastan y se vuelve al inicio. Ciclo de 29,8 s: su entrada y salida están en Motif.module.css; lo
// que pasa dentro de cada una empieza en el segundo que indica `at`.
const icons = {
  video: 'M-4.5 -7L7 0L-4.5 7Z',
  article: 'M-8 -5H8M-8 0H8M-8 5H2',
  chat: 'M-8 -7H8V3H-1L-5 7V3H-8Z',
  image: 'M-9 7L-3 -2L2 4L5 1L9 7ZM4 -5a1.6 1.6 0 1 0 .01 0',
  exercise: 'M-7 7L-6 2L4 -8L8 -4L-2 6ZM1 -5L5 -1',
  check: 'M-7 0L-2 5L7 -5',
  bag: 'M-7 -3H7L8 8H-8ZM-3.5 -3V-5a3.5 3.5 0 0 1 7 0V-3',
  book: 'M0 -7C-3 -9 -8 -9 -11 -8V7C-8 6 -3 6 0 8C3 6 8 6 11 7V-8C8 -9 3 -9 0 -7ZM0 -7V8',
  headphones: 'M-10 4V0a10 10 0 0 1 20 0V4M-10 2h4v7h-4ZM6 2h4v7h-4Z',
  shirt: 'M-4 -9C-3 -6 3 -6 4 -9L11 -5L8 0L6 -1V9H-6V-1L-8 0L-11 -5Z',
  home: 'M-9 0L0 -8L9 0M-6.5 -2V8H6.5V-2',
  user: 'M-7.5 8a7.5 6.5 0 0 1 15 0M0 -8a4 4 0 1 0 .01 0',
  heart: 'M0 5L-5 0a3 3 0 0 1 5 -4a3 3 0 0 1 5 4Z',
  mug: 'M-9 -7H5V5a3 3 0 0 1 -3 3H-6a3 3 0 0 1 -3 -3ZM5 -4H7a3.5 3.5 0 0 1 0 7H5',
};

function Lesson() {
  const stops = [
    { x: 200, y: 38, icon: icons.video },
    { x: 246, y: 94, icon: icons.article },
    { x: 216, y: 150, icon: icons.chat },
    { x: 158, y: 206, icon: icons.image },
    { x: 200, y: 262, icon: icons.exercise },
  ];
  const turn = (i: number) => at(6 + i * 0.55);
  // Cada pregunta: su ícono, el largo de los renglones de las opciones y cuál es la correcta.
  const questions = [
    { icon: icons.image, options: [62, 88, 74, 50], correct: 2, start: 9.9 },
    { icon: icons.article, options: [80, 56, 92, 68], correct: 1, start: 12.6 },
  ];
  // La tienda: con los 20 EC recién ganados alcanza para el libro.
  const products = [
    { icon: icons.headphones, price: 60 },
    { icon: icons.book, price: 15 },
    { icon: icons.shirt, price: 40 },
    { icon: icons.mug, price: 25 },
  ];
  // El inicio: el menú de la barra y las publicaciones que pasan por el feed.
  const menu = [icons.home, icons.book, icons.chat, icons.bag, icons.user];
  const feed = [icons.video, icons.article, icons.image, icons.book, icons.video, icons.chat, icons.image];
  const optionY = (i: number) => 122 + i * 33;

  // La pantalla de inicio, con el menú a la izquierda. Aparece dos veces.
  const app = (
    <>
      <rect className={styles.screen} x="106" y="36" width="188" height="228" rx="16" />
      <svg x="155" y="37" width="130" height="226">
        <g className={styles.feed}>
          {feed.map((icon, i) => (
            <g key={i} transform={`translate(2 ${11 + i * 92})`}>
              <rect className={styles.option} width="124" height="84" rx="9" />
              <circle className={styles.halo} cx="15" cy="14" r="6" />
              <path className={styles.answer} d={`M28 14h${[44, 58, 36, 50][i % 4]}`} />
              <rect className={styles.media} x="8" y="26" width="108" height="38" rx="5" />
              <path className={`${styles.icon} ${styles.lit}`} transform="translate(62 45)" d={icon} />
              <path className={`${styles.icon} ${i % 3 === 1 ? styles.lit : ''}`} transform="translate(15 74)" d={icons.heart} />
              <path className={styles.answer} d={`M28 74h${[18, 30, 24][i % 3]}`} />
            </g>
          ))}
        </g>
      </svg>
      <path className={styles.divider} d="M150 36V264" />
      {menu.map((icon, i) => (
        <path key={i} className={styles.icon} transform={`translate(128 ${65 + i * 38}) scale(0.85)`} d={icon} />
      ))}
    </>
  );
  const selected = (i: number) => (
    <>
      <rect className={styles.gold} x="113" y={50 + i * 38} width="30" height="30" rx="8" />
      <path className={styles.iconDone} transform={`translate(128 ${65 + i * 38}) scale(0.85)`} d={menu[i]} />
    </>
  );

  return (
    // Dibujo angosto (220 de ancho) para que en una placa alta crezca hasta llenarla.
    <svg {...frame} viewBox="0 0 220 300" className={styles.motif}>
      <g transform="translate(-90 0)">
        {/* 1. El video: al terminar se encoge, preside la carga y pasa a ser la primera parada. */}
        <g className={`${styles.scene} ${styles.video}`}>
          <rect className={styles.screen} x="120" y="96" width="160" height="108" rx="10" />
          <circle className={styles.halo} cx="200" cy="143" r="25" />
          <path className={styles.gold} d="M192 130L215 143L192 156Z" />
          <path className={styles.track} d="M136 187H264" />
          <path className={`${styles.fill} ${styles.playing}`} d="M136 187H264" />
        </g>

        {/* 2. La carga: el porcentaje es una tira de números que corre detrás de una ventana. */}
        <g className={`${styles.scene} ${styles.generating}`}>
          <text className={styles.loadingText} x="200" y="158">
            GENERATING
          </text>
          <path className={styles.track} d="M130 178H270" />
          <path className={`${styles.fill} ${styles.loading}`} d="M130 178H270" />
          <svg x="160" y="190" width="80" height="24">
            <g className={styles.percent}>
              {Array.from({ length: 21 }, (_, i) => (
                <text key={i} className={`${styles.loadingText} ${styles.count}`} x="40" y={17 + i * 24}>
                  {i * 5}%
                </text>
              ))}
            </g>
          </svg>
        </g>

        {/* 3. El camino: las piezas se completan una a una. */}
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

        {/* 4. Dos preguntas de opción múltiple: se toca la correcta, su borde se pone dorado y
            se pasa a la pantalla siguiente. */}
        {questions.map(({ icon, options, correct, start }, q) => (
          <g key={q} className={`${styles.scene} ${q ? styles.second : styles.first}`}>
            <rect className={styles.screen} x="106" y="36" width="188" height="228" rx="16" />
            <path className={styles.track} d="M130 60H270" />
            {q > 0 && <path className={styles.fill} d="M130 60H177" />}
            <path
              className={`${styles.fill} ${styles.grow}`}
              style={{ ...at(start + 1.25), transformOrigin: `${130 + q * 47}px 60px` }}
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
            <rect className={styles.chosen} style={at(start + 1.05)} x="130" y={optionY(correct)} width="140" height="26" rx="7" />
            <g transform={`translate(246 ${optionY(correct) + 14})`}>
              <circle className={styles.finger} style={at(start)} r="12" />
            </g>
          </g>
        ))}

        {/* 5. El premio. */}
        <g className={`${styles.scene} ${styles.reward}`}>
          <rect className={styles.screen} x="106" y="36" width="188" height="228" rx="16" />
          <path className={styles.track} d="M130 60H270" />
          <path className={styles.fill} d="M130 60H224" />
          <path className={`${styles.fill} ${styles.grow}`} style={{ ...at(15.1), transformOrigin: '224px 60px' }} d="M224 60H270" />
          <g transform="translate(200 134)">
            <path
              className={styles.sparks}
              style={at(15.4)}
              d="M0 -42V-50M30 -30L36 -36M42 0H50M30 30L36 36M0 42V50M-30 30L-36 36M-42 0H-50M-30 -30L-36 -36"
            />
            <g className={styles.coin} style={at(15)}>
              <circle className={styles.halo} r="37" />
              <circle className={styles.gold} r="28" />
              <path className={styles.iconDone} d={icons.check} transform="scale(1.5)" />
            </g>
          </g>
          <text className={styles.prize} style={at(15.4)} x="200" y="230">
            +20 EC
          </text>
        </g>

        {/* 6. El inicio: en el menú se elige la tienda. */}
        <g className={`${styles.scene} ${styles.menu}`}>
          {app}
          <g className={styles.spent} style={at(19.05)}>
            {selected(0)}
          </g>
          <g className={styles.bought} style={at(19.05)}>
            {selected(3)}
          </g>
          <g transform="translate(134 185)">
            <circle className={styles.finger} style={at(18)} r="12" />
          </g>
        </g>

        {/* 7. La tienda: cada producto con su precio; se compra uno y baja el saldo. */}
        <g className={`${styles.scene} ${styles.market}`}>
          <rect className={styles.screen} x="106" y="36" width="188" height="228" rx="16" />
          <path className={styles.icon} transform="translate(140 60)" d={icons.bag} />
          <circle className={styles.gold} cx="265" cy="60" r="5" />
          <text className={`${styles.balance} ${styles.spent}`} style={at(22.2)} x="254" y="65">
            20 EC
          </text>
          <text className={`${styles.balance} ${styles.bought}`} style={at(22.2)} x="254" y="65">
            5 EC
          </text>
          {products.map(({ icon, price }, i) => (
            <g key={price} transform={`translate(${130 + (i % 2) * 74} ${80 + Math.floor(i / 2) * 88})`}>
              <rect className={styles.option} width="66" height="80" rx="9" />
              <path className={styles.icon} transform="translate(33 31) scale(1.15)" d={icon} />
              <text className={styles.price} x="33" y="66">
                {price} EC
              </text>
              {i === 1 && (
                <>
                  <rect className={styles.chosen} style={at(21.85)} width="66" height="80" rx="9" />
                  <g className={styles.bought} style={at(22.2)}>
                    <rect className={styles.gold} width="66" height="80" rx="9" />
                    <path className={styles.iconDone} transform="translate(33 31) scale(1.15)" d={icon} />
                    <path className={styles.iconDone} transform="translate(33 61)" d={icons.check} />
                  </g>
                  <g transform="translate(46 50)">
                    <circle className={styles.finger} style={at(20.8)} r="12" />
                  </g>
                </>
              )}
            </g>
          ))}
        </g>

        {/* 8. De vuelta en el inicio: el feed se recorre con tres deslizadas. */}
        <g className={`${styles.scene} ${styles.home}`}>
          {app}
          {selected(0)}
          {[24.6, 26.3, 27.8].map((start) => (
            <g key={start} transform="translate(236 170)">
              <circle className={styles.swipe} style={at(start)} r="12" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}

const motifs = { network: Network, compiler: Compiler, lesson: Lesson };

export default function Motif({ kind }: { kind: MotifKind }) {
  const Component = motifs[kind];
  return <Component />;
}
