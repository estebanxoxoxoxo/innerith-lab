import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react';

type Props = {
  /** Etiqueta HTML a renderizar. */
  as?: 'div' | 'li' | 'article' | 'section';
  /** Retraso de la entrada en milisegundos (para escalonar elementos vecinos). */
  delay?: number;
  className?: string;
  children: ReactNode;
};

// Aparece cuando entra en pantalla, una sola vez. Lo que ya quedó arriba del viewport
// (por ejemplo al volver con «atrás») se muestra directo, sin animar.
export default function Reveal({ as = 'div', delay = 0, className, children }: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!('IntersectionObserver' in window)) {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      // Pueden llegar varios avisos juntos («no se ve», «se ve»): alcanza con que uno lo muestre.
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting || entry.boundingClientRect.top < 0)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -6% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Tag = as as 'div';
  const style = delay ? ({ '--reveal-delay': `${delay}ms` } as CSSProperties) : undefined;
  const classes = ['reveal', shown && 'is-in', className].filter(Boolean).join(' ');

  return (
    <Tag ref={ref as Ref<HTMLDivElement>} className={classes} style={style}>
      {children}
    </Tag>
  );
}
