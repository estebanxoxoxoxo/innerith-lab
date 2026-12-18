const paths = {
  right: 'M3 12h17M13 5l7 7-7 7',
  left: 'M21 12H4M11 5l-7 7 7 7',
};

export default function Arrow({ direction = 'right' }: { direction?: keyof typeof paths }) {
  return (
    <svg className="arrow-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[direction]} />
    </svg>
  );
}
