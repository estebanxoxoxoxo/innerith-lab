// Marca: un marco fino y, en el centro, el punto dorado.
export default function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden="true">
      <rect x="1.75" y="1.75" width="18.5" height="18.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="11" cy="11" r="4.25" className="logo-dot" />
    </svg>
  );
}
