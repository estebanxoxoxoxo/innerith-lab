import type { Motif as MotifKind } from '../content';

const common = {
  viewBox: '0 0 320 240',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.2,
  'aria-hidden': true,
} as const;

function Network() {
  return (
    <svg {...common}>
      <path d="M40 70L110 40L185 85L262 52M40 70L72 150L150 140L185 85M150 140L232 165L290 128L262 52M72 150L112 208L150 140M232 165L205 212L112 208M185 85L232 165M110 40L150 140" />
      <g fill="#fff">
        <circle cx="40" cy="70" r="6" />
        <circle cx="110" cy="40" r="6" />
        <circle cx="262" cy="52" r="6" />
        <circle cx="150" cy="140" r="6" />
        <circle cx="232" cy="165" r="6" />
        <circle cx="112" cy="208" r="6" />
        <circle cx="205" cy="212" r="6" />
      </g>
      <g className="fill-accent" stroke="none">
        <circle cx="185" cy="85" r="7.5" />
        <circle cx="72" cy="150" r="7.5" />
        <circle cx="290" cy="128" r="7.5" />
      </g>
    </svg>
  );
}

function Rings() {
  return (
    <svg {...common}>
      <circle cx="160" cy="120" r="96" />
      <circle cx="160" cy="120" r="70" strokeDasharray="3 5" />
      <circle cx="160" cy="120" r="44" />
      <path d="M160 14V34M160 206V226M54 120H74M246 120H266" />
      <circle cx="160" cy="120" r="14" className="fill-accent" stroke="none" />
    </svg>
  );
}

function Steps() {
  return (
    <svg {...common}>
      <path d="M30 214H300M30 30V214" stroke="var(--line-2)" />
      <path d="M40 200H100V155H160V110H220V65H280" />
      <g fill="#fff">
        <circle cx="100" cy="200" r="6" />
        <circle cx="160" cy="155" r="6" />
        <circle cx="220" cy="110" r="6" />
      </g>
      <circle cx="280" cy="65" r="8.5" className="fill-accent" stroke="none" />
    </svg>
  );
}

const motifs = { network: Network, rings: Rings, steps: Steps };

export default function Motif({ kind }: { kind: MotifKind }) {
  const Component = motifs[kind];
  return <Component />;
}
