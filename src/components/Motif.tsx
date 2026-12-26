import type { CSSProperties } from 'react';
import { useContent, type Motif as MotifKind } from '../content';
import Globe, { type Drop } from './Globe';
import { browsers, docker, git, languages } from './languageLogos';
import styles from './Motif.module.css';

// Ilustraciones de línea fina para cada producto, pensadas para ir sobre una placa de tinta.
// Comparten trazo, nodos y un único acento dorado; el movimiento es lento y discreto.

const frame = { viewBox: '0 0 400 300', fill: 'none', 'aria-hidden': true } as const;

// En qué segundo de su ciclo empieza a moverse una pieza.
const at = (seconds: number) => ({ animationDelay: `${seconds}s` });

// Internet de Agentes: un usuario cifra algo (un punto) y lo manda a un nodo, ya convertido en un
// ítem (#). La red lo propaga y lo firma por quórum. Apenas sale del quórum, el ítem se bifurca: la
// contraparte se lo lleva y lo descifra y, a la vez, sigue al sequencer, que arma un bloque con los
// ítems de varios y lo suma a la cadena de la L2; más tarde la L1 lo deja firme. Después, lo mismo
// al revés, en el bloque siguiente. El candado es de los usuarios: ni la red ni las capas lo tienen.
// Cada envío dura RELAY_HALF y al final hay una pausa: del último destello al primer punto pasa un
// segundo. RELAY_PACE estira el ciclo entero.
const RELAY_PACE = 1.1;
const RELAY_HALF = 13.9;
const RELAY_CYCLE = 2 * RELAY_HALF + 0.45;

const relayIcons = {
  person: 'M-11 12a11 9.5 0 0 1 22 0M0 -12a6 6 0 1 0 .01 0',
  locked: 'M-5 -1H5V7H-5ZM-3 -1V-4a3 3 0 0 1 6 0V-1',
  unlocked: 'M-5 -1H5V7H-5ZM-3 -1V-5a3 3 0 0 1 5.8 -1',
  hash: 'M-4 -1.8H4.4M-4.4 1.8H4M-1.2 -4.6L-2.4 4.6M2.4 -4.6L1.2 4.6',
  check: 'M-7 0L-2 5L7 -5',
};

type Point = [number, number];

// Por dónde entra cada usuario a la red, y por dónde sale lo firmado hacia el sequencer.
const relayEntries: [Point, Point] = [[100, 62], [300, 62]];
const relayQuorum: Point = [200, 110];

const distance = ([ax, ay]: Point, [bx, by]: Point) => Math.hypot(ax - bx, ay - by);

// La red es un óvalo exacto. El borde se arma por cuartos, con los puntos a la misma distancia uno
// de otro; las entradas y la salida caen justo en los extremos.
const relayOval = { x: 200, y: 62, rx: 100, ry: 48 };
const relayNodes: Point[] = [...relayEntries, relayQuorum];
{
  const { x, y, rx, ry } = relayOval;
  const arc = Array.from({ length: 721 }, (_, i): Point => {
    const angle = (i / 720) * (Math.PI / 2);
    return [rx * Math.cos(angle), ry * Math.sin(angle)];
  });
  const lengths = arc.map(() => 0);
  for (let i = 1; i < arc.length; i++) lengths[i] = lengths[i - 1] + distance(arc[i - 1], arc[i]);
  const steps = 9;
  const quarter = Array.from({ length: steps + 1 }, (_, i) => arc[lengths.findIndex((l) => l >= (lengths[720] * i) / steps - 1e-6)]);
  relayNodes.push([x, y - ry]);
  for (const [dx, dy] of quarter.slice(1, -1)) relayNodes.push([x + dx, y + dy], [x - dx, y + dy], [x + dx, y - dy], [x - dx, y - dy]);

  // Los de adentro arrancan en una grilla y se empujan entre sí hasta quedar repartidos parejo.
  const border = relayNodes.length;
  for (let row = 0; row < 9; row++) {
    for (let column = 0; column < 18; column++) {
      const point: Point = [94 + column * 12.5 + (row % 2) * 6, 18 + row * 11 + Math.sin(row * 78 + column * 12.9) * 2];
      if (((point[0] - x) / (rx - 9)) ** 2 + ((point[1] - y) / (ry - 8)) ** 2 < 1) relayNodes.push(point);
    }
  }
  for (let round = 0; round < 60; round++) {
    for (let i = border; i < relayNodes.length; i++) {
      let [px, py] = relayNodes[i];
      for (const other of relayNodes) {
        const gap = distance(relayNodes[i], other);
        if (gap === 0 || gap > 14) continue;
        px += ((relayNodes[i][0] - other[0]) / gap) * (14 - gap) * 0.12;
        py += ((relayNodes[i][1] - other[1]) / gap) * (14 - gap) * 0.12;
      }
      relayNodes[i] = [px, py];
    }
  }
  relayNodes.forEach(([px, py], i) => (relayNodes[i] = [Math.round(px * 10) / 10, Math.round(py * 10) / 10]));
}
const relayNeighbors = relayNodes.map((node) =>
  relayNodes.flatMap((other, i) => (other !== node && distance(node, other) < 17 ? [i] : [])),
);

// Un mensaje no enciende toda la red: va desde la entrada hasta unos pocos nodos, que son los que
// firman, por el camino más corto. La luz corre a la misma velocidad por todos los caminos, y cada
// nodo se enciende justo cuando le llega.
const RELAY_SPREAD = 1.6;

function relayRoute(entry: number, targets: Point[]) {
  const reach = relayNodes.map(() => Infinity);
  const from = relayNodes.map(() => -1);
  const pending = new Set(relayNodes.keys());
  reach[entry] = 0;
  while (pending.size) {
    const node = [...pending].reduce((best, i) => (reach[i] < reach[best] ? i : best));
    pending.delete(node);
    for (const next of relayNeighbors[node]) {
      const total = reach[node] + distance(relayNodes[node], relayNodes[next]);
      if (total < reach[next]) {
        reach[next] = total;
        from[next] = node;
      }
    }
  }
  const signers = targets.map((target) =>
    relayNodes.reduce((best, node, i) => (distance(node, target) < distance(relayNodes[best], target) ? i : best), 0),
  );
  const paths = signers.map((signer) => {
    const path: number[] = [];
    for (let node = signer; node !== -1; node = from[node]) path.unshift(node);
    return path;
  });
  const length = Math.ceil(Math.max(...signers.map((signer) => reach[signer])));
  return {
    signers,
    length,
    paths: paths.map((path) => `M${path.map((node) => relayNodes[node].join(' ')).join('L')}`),
    lit: [...new Set(paths.flat())].map((node) => ({ node, delay: (reach[node] / length) * RELAY_SPREAD })),
  };
}
const relayRoutes = [
  relayRoute(0, [[146, 30], [160, 92], [214, 46], [236, 90], [268, 40]]),
  relayRoute(1, [[256, 26], [244, 94], [190, 70], [160, 34], [138, 84]]),
];

// Entre el quórum y el sequencer: de ahí toma cada parte su ítem.
const relayFork: Point = [200, 126];
// Donde quien recibe descifra lo suyo.
const relayDesk: Point = [356, 112];
const SEQUENCER_Y = 160;
const L2_Y = 213;
const L1_Y = 266;
// La cadena: los bloques que ya estaban; la ida suma el siguiente y la vuelta, el que le sigue.
const relayChain = [132, 166];
const relayNext = [200, 234];
// Cada bloque lleva cuatro ítems; el que se sigue es el primero.
const relaySlots: Point[] = [[-6, -6], [6, -6], [-6, 6], [6, 6]];

// Un bloque ya firme: con sus ítems, enlazado al anterior y con su tilde en la L1.
function SettledBlock({ x, first = false }: { x: number; first?: boolean }) {
  return (
    <>
      <g transform={`translate(${x} ${L2_Y})`}>
        <rect className={styles.icon} x="-15" y="-15" width="30" height="30" rx="5" />
        {relaySlots.map(([dx, dy]) => (
          <rect key={`${dx}${dy}`} className={styles.language} x={dx - 4.5} y={dy - 4.5} width="9" height="9" rx="2" fillOpacity="0.5" />
        ))}
        {!first && <path className={styles.icon} d="M-19 0H-15" />}
      </g>
      <g transform={`translate(${x} ${L1_Y})`}>
        <rect className={styles.icon} x="-15" y="-8" width="30" height="16" rx="4" />
        <path className={styles.icon} transform="scale(0.55)" d={relayIcons.check} />
        {!first && <path className={styles.icon} d="M-19 0H-15" />}
      </g>
    </>
  );
}

function Relay({ back = false }: { back?: boolean }) {
  const flip = ([x, y]: Point): Point => [back ? 400 - x : x, y];
  const place = (point: Point) => `translate(${flip(point).join(' ')})`;
  const timing = (delay = 0) => at(((back ? RELAY_HALF : 0) + delay) * RELAY_PACE);
  const through = (points: Point[]) =>
    ({
      ...Object.fromEntries(points.map((point, i) => [`--p${i}`, point.map((n) => `${n}px`).join(', ')])),
      ...timing(),
    }) as CSSProperties;
  const route = relayRoutes[back ? 1 : 0];
  const entry = relayEntries[back ? 1 : 0];
  const x = relayNext[back ? 1 : 0];
  const [slotX, slotY] = relaySlots[0];
  const inside: Point = [x + slotX, L2_Y + slotY];
  const corner = flip([356, relayFork[1]]);

  return (
    <g>
      {/* La red: el mensaje avanza por algunos nodos y los del final lo firman. */}
      <g className={styles.trace} style={timing()}>
        {route.paths.map((d) => (
          <path key={d} className={styles.spread} style={{ ...timing(), '--length': route.length } as CSSProperties} d={d} />
        ))}
        {route.lit.map(({ node, delay }) => (
          <g key={node} transform={`translate(${relayNodes[node].join(' ')})`}>
            <circle className={`${styles.gold} ${styles.alight}`} style={timing(delay)} r={node < 2 ? 5 : 3} />
          </g>
        ))}
        {route.signers.map((node, i) => (
          <g key={node} transform={`translate(${relayNodes[node].join(' ')})`}>
            <g className={styles.signed} style={timing(i * 0.1)}>
              <circle className={styles.gold} r="8" />
              <path className={styles.iconDone} transform="scale(0.55)" d={relayIcons.check} />
            </g>
          </g>
        ))}
      </g>
      <g transform={`translate(${entry.join(' ')})`}>
        <circle className={styles.wave} style={timing()} r="24" />
      </g>
      {route.signers.map((node) => (
        <circle key={node} className={`${styles.gold} ${styles.gather}`} style={through([relayNodes[node], relayQuorum])} r="3" />
      ))}

      {/* El sequencer junta el ítem con los de otros, cierra el bloque y lo suma a la L2. */}
      <rect className={`${styles.used} ${styles.sequence}`} style={timing()} x="180" y={SEQUENCER_Y - 20} width="40" height="40" rx="9" />
      <g className={styles.block} style={through([[200, SEQUENCER_Y], [x, L2_Y]])}>
        <rect className={styles.chip} x="-15" y="-15" width="30" height="30" rx="5" />
      </g>
      {relaySlots.slice(1).map(([dx, dy], i) => (
        <g key={i} className={styles.block} style={through([[200, SEQUENCER_Y], [x, L2_Y]])}>
          <g className={styles.batch} style={timing(i * 0.25)}>
            <rect className={styles.language} x={dx - 4.5} y={dy - 4.5} width="9" height="9" rx="2" fillOpacity="0.6" />
          </g>
        </g>
      ))}
      <g className={styles.mark} style={through([relayQuorum, relayFork, [200 + slotX, SEQUENCER_Y + slotY], inside])}>
        <rect className={styles.gold} x="-9" y="-9" width="18" height="18" rx="4" />
        <path className={styles.iconDone} d={relayIcons.hash} />
      </g>
      <path className={`${styles.used} ${styles.landed}`} style={timing()} d={`M${x - 19} ${L2_Y}H${x - 15}`} />

      {/* La L1 lo deja firme bastante después. */}
      <path className={styles.proof} style={timing()} pathLength={100} d={`M${x} ${L2_Y + 15}V${L1_Y - 8}`} />
      <g transform={`translate(${x} ${L1_Y})`}>
        <g className={styles.firm} style={timing()}>
          <rect className={styles.gold} x="-15" y="-8" width="30" height="16" rx="4" />
          <path className={styles.iconDone} transform="scale(0.55)" d={relayIcons.check} />
          <path className={styles.used} d="M-19 0H-15" />
        </g>
      </g>
      {!back && (
        <g className={styles.past} style={timing()}>
          <SettledBlock x={x} />
        </g>
      )}

      {/* Quien envía: el punto se cierra en un candado y sale hacia el nodo como ítem. */}
      <g transform={place([44, 20])}>
        <circle className={`${styles.gold} ${styles.draft}`} style={timing()} r="6" />
        <g className={styles.seal} style={timing()}>
          <circle className={styles.chip} r="13" />
          <path className={styles.used} d={relayIcons.locked} />
        </g>
      </g>
      <g className={styles.send} style={through([flip([44, 20]), entry])}>
        <rect className={styles.gold} x="-9" y="-9" width="18" height="18" rx="4" />
        <path className={styles.iconDone} d={relayIcons.hash} />
      </g>

      {/* Quien recibe: toma su ítem a la salida del quórum y, cuando ya lo tiene, abre el candado. */}
      <g className={styles.seek} style={through([flip([356, 90]), corner, relayFork, flip(relayDesk)])}>
        <circle className={styles.used} r="15" />
      </g>
      <g className={styles.pick} style={through([relayFork, corner, flip(relayDesk)])}>
        <rect className={styles.gold} x="-9" y="-9" width="18" height="18" rx="4" />
        <path className={styles.iconDone} d={relayIcons.hash} />
      </g>
      <g transform={place(relayDesk)}>
        <g className={styles.held} style={timing()}>
          <circle className={styles.chip} r="13" />
          <path className={styles.used} d={relayIcons.locked} />
        </g>
      </g>
      <g className={styles.reveal} style={through([flip(relayDesk), flip([356, 78])])}>
        <circle className={styles.gold} r="6" />
      </g>
      <g transform={place(relayDesk)}>
        <g className={styles.unlock} style={timing()}>
          <circle className={styles.gold} r="13" />
          <path className={styles.iconDone} d={relayIcons.unlocked} />
        </g>
      </g>
      <g transform={place([356, 62])}>
        <g className={styles.received} style={timing()}>
          <circle className={styles.gold} r="24" />
          <path className={styles.iconDone} d={relayIcons.person} />
        </g>
      </g>
    </g>
  );
}

function Network() {
  return (
    <svg {...frame} className={styles.motif} style={{ '--cycle': `${RELAY_CYCLE * RELAY_PACE}s` } as CSSProperties}>
      {/* Lo fijo: los caminos, la red, el sequencer, las dos capas y los dos usuarios. */}
      <path className={styles.line} d="M44 62H100M356 62H300M44 62V116Q44 126 54 126H346Q356 126 356 116V62" />
      <path className={styles.line} d={`M200 110V${SEQUENCER_Y - 20}M200 ${SEQUENCER_Y + 20}V${L2_Y - 23}M200 ${L2_Y + 23}V${L1_Y - 16}`} />
      <path
        className={styles.mesh}
        d={relayNeighbors
          .flatMap((neighbors, i) => neighbors.filter((other) => other > i).map((other) => `M${relayNodes[i].join(' ')}L${relayNodes[other].join(' ')}`))
          .join('')}
      />
      {relayNodes.map(([x, y], i) => (
        <circle key={i} className={styles.peer} cx={x} cy={y} r={i < 2 ? 4 : 1.8} />
      ))}
      <rect className={styles.screen} x="180" y={SEQUENCER_Y - 20} width="40" height="40" rx="9" />
      <rect className={styles.screen} x="84" y={L2_Y - 23} width="232" height="46" rx="10" />
      <rect className={styles.screen} x="84" y={L1_Y - 16} width="232" height="32" rx="10" />
      {[{ name: 'L2', y: L2_Y }, { name: 'L1', y: L1_Y }].map(({ name, y }) => (
        <text key={name} className={`${styles.code} ${styles.centered}`} x="102" y={y + 4}>
          {name}
        </text>
      ))}
      <g className={styles.foreign}>
        {relayChain.map((x, i) => (
          <SettledBlock key={x} x={x} first={i === 0} />
        ))}
      </g>
      {[44, 356].map((x) => (
        <g key={x} transform={`translate(${x} 62)`}>
          <circle className={styles.screen} r="24" />
          <path className={styles.icon} d={relayIcons.person} />
        </g>
      ))}

      <Relay />
      <Relay back />
    </svg>
  );
}

// Innerith: se entra a un único repositorio de git y se abren sus archivos: cada uno usa a los
// de otros lenguajes; todos se compilan en un paquete, que se despliega en varios entornos
// nativos. Al final los entornos se corren a la izquierda y cada uno se despliega por el mundo.
// Los tiempos están pensados para un ciclo de 33 s; PACE lo estira entero (1.4 = 40 % más lento).
const PACE = 1.4;
const step = (seconds: number) => at(seconds * PACE);
// Medio segundo real más por cada archivo abierto. Lo que viene después de los tres (`later`) se
// corre lo que suman; los porcentajes de Motif.module.css ya lo tienen en cuenta.
const HOLD = 0.5 / PACE;
const CODE_HOLD = 3 * HOLD;
const later = (seconds: number) => step(seconds + CODE_HOLD);
const COMPILER_CYCLE = 32 + CODE_HOLD;
const cycle = { '--cycle': `${COMPILER_CYCLE * PACE}s` } as CSSProperties;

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

// Cuando ya están activos se achican y forman una columna a la izquierda, en este orden.
const DOCK_X = 56;
const DOCK_SCALE = 0.68;
const docked = [1, 0, 2, 3, 4, 5];
const dockY = (runtime: number) => 34 + docked.indexOf(runtime) * 46.4;

// A la derecha, el mundo. Los centros de datos van de este a oeste, como van apareciendo al girar, y
// bien separados, para que cada grupo se lea solo.
const WORLD_START = 23.2 + CODE_HOLD;
const cities: [number, number][] = [
  [116, 40], [104, 1], [77, 28], [62, 57], [37, -1], [28, -28],
  [0, 51], [-17, 14], [-47, -23], [-74, 41], [-99, 19], [-122, 47],
];
// Los navegadores van a todos los centros de datos. Los lenguajes, en dos grupos que nunca se
// mezclan: TypeScript con Python en unos, y Java, Go y Rust en los otros. A cada centro llega todo a
// la vez y queda junto; `spots` es el lugar de cada uno, con los navegadores primero.
const BROWSERS = 1;
const dataCenters: { runtimes: number[]; spots: Point[] }[] = [
  { runtimes: [BROWSERS, 0, 2], spots: [[0, -9.5], [-9, 6], [9, 6]] },
  { runtimes: [BROWSERS, 3, 4, 5], spots: [[-9, -9], [9, -9], [-9, 9], [9, 9]] },
];
const worldDrops: Drop[] = cities.flatMap((city, i) => {
  const center = dataCenters[i % dataCenters.length];
  return center.runtimes.map((runtime, r): Drop => {
    const { file } = runtimes[runtime];
    return {
      city,
      spot: center.spots[r],
      from: [DOCK_X + (file ? 28 : 48) * DOCK_SCALE, dockY(runtime)],
      lands: WORLD_START + 1.6 + i * 0.45,
      icon: file ? (
        <Language file={file} x={-5.5} y={-5.5} size={11} />
      ) : (
        <path className={styles.language} transform="translate(-5.5 -5.5) scale(0.4583)" d={browsers[i % browsers.length]} />
      ),
    };
  });
});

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
  const { products } = useContent();
  const files = ['app.ts', 'model.py', 'Api.java', 'server.go', 'core.rs'];
  // Los tres archivos que se abren, y a cuáles usa cada uno.
  const opened = [
    { file: 0, start: 3, uses: [{ file: 1, call: 'model.run()' }, { file: 4, call: 'core.hash()' }] },
    { file: 1, start: 6.6 + HOLD, uses: [{ file: 2, call: 'Api.fetch()' }, { file: 4, call: 'core.sum()' }] },
    { file: 3, start: 10.2 + 2 * HOLD, uses: [{ file: 0, call: 'app.state()' }, { file: 2, call: 'Api.save()' }] },
  ];
  const row = (file: number) => 88 + file * 36;

  return (
    <svg {...frame} className={styles.motif} style={cycle}>
      {/* 1. Un solo repositorio, con todos los lenguajes adentro. La imagen se acerca y se entra. */}
      <g className={styles.repo}>
        <path className={styles.gold} transform="translate(152 52) scale(4)" d={git} />
        <text className={`${styles.code} ${styles.centered}`} x="200" y="190">
          {products.innerith.animation}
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
        <g className={styles.links}>
          {runtimes.map(({ x, y }, i) => (
            <path key={i} className={styles.route} style={later(18.3 + i * 0.12)} pathLength={100} d={`M200 150L${x} ${y}`} />
          ))}
        </g>
        {runtimes.map(({ x, y, file }, i) => {
          const half = file ? 28 : 48;
          return (
            <g key={i}>
              <g transform="translate(200 150)">
                <g
                  className={styles.ship}
                  style={{ '--x': `${x - 200}px`, '--y': `${y - 150}px`, ...later(19.3 + i * 0.18) } as CSSProperties}
                >
                  <circle className={styles.base} r="17" />
                  <path className={styles.gold} transform="translate(-12 -12.5)" d={docker} />
                </g>
              </g>
              <g
                className={styles.dock}
                style={
                  {
                    '--x': `${DOCK_X - x}px`,
                    '--y': `${dockY(i) - y}px`,
                    '--scale': DOCK_SCALE,
                    transformOrigin: `${x}px ${y}px`,
                    ...step(docked.indexOf(i) * 0.06),
                  } as CSSProperties
                }
              >
                <g className={styles.appear} style={later(18.7 + i * 0.12)}>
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
                <g className={styles.appear} style={later(20.6 + i * 0.18)}>
                  <rect className={styles.used} x={x - half} y={y - 28} width={half * 2} height="56" rx="12" />
                  <circle className={styles.gold} cx={x + half - 2} cy={y - 26} r="8" />
                  <path className={styles.iconDone} transform={`translate(${x + half - 2} ${y - 26}) scale(0.5)`} d="M-7 0L-2 5L7 -5" />
                </g>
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
          <circle className={`${styles.used} ${styles.compiled} ${styles.appear}`} style={later(17.5)} r="42" />
          <path className={styles.icon} d={cube.join('')} />
          {cube.map((face, i) => (
            <path key={face} className={`${styles.face} ${styles.appear}`} style={later(16.1 + i * 0.5)} fillOpacity={1 - i * 0.24} d={face} />
          ))}
        </g>
      </g>
      {files.map((file, i) => {
        const angle = ((i * 72 - 90) * Math.PI) / 180;
        const from = { '--x': `${Math.cos(angle) * 128}px`, '--y': `${Math.sin(angle) * 108}px` } as CSSProperties;
        return (
          <g key={file} transform="translate(200 150)">
            <g className={styles.merge} style={{ ...from, ...later(13.9 + i * 0.2) }}>
              <circle className={styles.chip} r="20" />
              <Language file={file} x={-11} y={-11} size={22} />
            </g>
          </g>
        );
      })}

      {/* 5. El mundo: cada entorno se despliega en varios lugares y sigue girando con ellos. */}
      <Globe center={[262, 150]} radius={104} drops={worldDrops} start={WORLD_START} cycle={COMPILER_CYCLE} pace={PACE} />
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
  const { smarty } = useContent().products;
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
            {smarty.animation}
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
