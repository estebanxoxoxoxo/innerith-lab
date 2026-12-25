// Marca: el embudo del hero apoyado en su plato, visto en perspectiva, con el punto dorado
// suspendido sobre la punta. El trazo toma el color del texto; el punto, el dorado (.logo-dot).
// El mismo dibujo está en public/favicon.svg.
export default function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <ellipse cx="12" cy="18.6" rx="10.25" ry="3.1" opacity="0.5" />
      <path d="M6.2 18.6C10 18.5 11.5 16 12 8.6" />
      <path d="M17.8 18.6C14 18.5 12.5 16 12 8.6" />
      <circle cx="12" cy="4.3" r="2.2" className="logo-dot" stroke="none" />
    </svg>
  );
}
