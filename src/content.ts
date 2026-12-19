// Todos los textos del sitio en un solo lugar: editá acá sin tocar los componentes.

export const site = {
  name: 'Innerith Lab',
  tagline: 'Desarrollando tecnología profunda para la era de la singularidad',
  // TODO: reemplazar por el correo real, p. ej. { label: 'hola@…', href: 'mailto:hola@…' }
  contact: { label: '[correo de contacto]', href: '#contacto' },
};

export const nav = [
  { to: '/pensamientos', label: 'Pensamientos' },
  { to: '/noticias', label: 'Noticias' },
];

export type Motif = 'network' | 'rings' | 'steps';

export type Product = {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  description: string[];
  status: string;
  href: string;
  motif: Motif;
};

export const products = {
  title: 'Una visión sobre el futuro como hilo conductor de todo lo que hacemos',
  label: '[01] Productos',
  items: [
    {
      id: 'bonded',
      number: '01',
      eyebrow: 'Bonded',
      title: 'Internet de Agentes descentralizada',
      description: [
        'Las empresas contratan y pagan servicios con evidencia de todo lo que pasó y sin exponer nada a terceros.',
      ],
      status: '[ESTADO]',
      href: '#',
      motif: 'network',
    },
    {
      id: 'innerith',
      number: '02',
      eyebrow: 'Innerith',
      title: 'Innerith',
      description: [
        'Colapsa la complejidad del desarrollo en más de un 90%: más velocidad, más autonomía y menos consumo de tokens.',
        'Modelo de negocio: framework multilenguaje + cloud propio, donde cada pieza de código corre en su entorno de ejecución nativo.',
      ],
      status: '[ESTADO]',
      href: '#',
      motif: 'rings',
    },
    {
      id: 'plataforma-educativa',
      number: '03',
      eyebrow: 'Aprendizaje',
      title: 'Plataforma Educativa',
      description: [
        'Generación de rutas de aprendizaje on demand a partir de un corpus cuidadosamente validado. Búsqueda de imágenes, videos, artículos y chat 100% moderado. Todo gamificado, con red social y store para canjear lo ganado.',
      ],
      status: '[ESTADO]',
      href: '#',
      motif: 'steps',
    },
  ] satisfies Product[],
};

export type Step = {
  number: string;
  title: string;
  accent?: string;
  caption: string;
  highlight?: boolean;
  gold?: boolean;
};

export const ourProcess = {
  title: 'De nuestra visión a construcción 100x',
  label: '[02] Nuestro proceso',
  steps: [
    { number: '01', title: 'Visión', caption: 'Nuestra visión del futuro.' },
    { number: '02', title: 'Ideas', caption: 'Conceptos claros e intenciones que nacen de esa visión.' },
    {
      number: '03',
      title: 'POCs',
      caption: 'Pruebas de concepto rápidas que validan el camino antes de construir.',
    },
    {
      number: '04',
      title: 'Entendimiento interno de que la innovación es posible',
      caption: 'La evidencia de que la innovación tiene cierta dificultad técnica, pero es posible.',
    },
    {
      number: '05',
      title: 'Hiperespecificación ontológica:',
      accent: 'Devtool interna',
      // El espacio fijo (\u00a0) evita que la «Y» quede sola al final de un renglón.
      caption:
        'Definimos con precisión y completitud la ontología del proyecto. Cada concepto, cada parte, toda la verdad, sin silencios. Y\u00a0con igual rigor, todo lo que no es.',
      highlight: true,
    },
    {
      number: '06',
      title: 'Construcción',
      accent: '100x',
      gold: true,
      caption:
        'Con la ontología hiperespecificada, la IA conoce con exactitud la meta: avanza sin transitar caminos incorrectos, verificando con tests precisos en cada iteración hasta alcanzarla. Rápido, con eficacia y con una autonomía muy superior.',
    },
  ] satisfies Step[],
};

export type Spec = { key: string; value: string };

// TODO: especificaciones de ejemplo (placeholder) hasta tener las reales.
export const devtool = {
  title: 'Tenemos una devtool interna que nos potencia',
  label: '[03] Devtool interna',
  specs: [
    { key: 'Entrada', value: 'Visión, conceptos e intenciones en lenguaje natural.' },
    { key: 'Formatos', value: 'Proyectos, papers y specs técnicas.' },
    { key: 'Ontología', value: 'Entidades, relaciones, reglas y límites del sistema, sin ambigüedad.' },
    { key: 'Lo que no es', value: 'Cada especificación declara también todo lo que el sistema no es.' },
    { key: 'Criterios de éxito', value: 'Tests y métricas definidos antes de la primera línea de código.' },
    { key: 'Entorno', value: 'Gamificado: la IA sabe qué busca, qué testear y cuándo el trabajo está bien hecho.' },
  ] satisfies Spec[],
  result: {
    key: 'Resultado',
    value: '100x',
    caption: 'Velocidad de construcción, con autonomía y precisión.',
  },
};

export const contact = {
  // En la home: la pregunta y un botón que lleva a la página de contacto.
  question: '¿Te interesa lo que hacemos y crees que puede haber una sinergia?',
  button: 'Contactarse',
  // Página /contacto
  page: {
    title: 'Contacto',
    back: 'Volver',
    // El nombre de cada campo se muestra como placeholder dentro del campo.
    email: 'Correo electrónico',
    subject: 'Asunto',
    message: 'Mensaje',
    submit: 'Enviar',
  },
};

export const newsletter = {
  title: 'Recibe pensamientos y noticias',
  text: 'Un correo cuando publiquemos algo nuevo del laboratorio.',
  label: 'Correo electrónico',
  placeholder: 'tu@correo.com',
  button: 'Suscribirme',
};

export type Post = {
  slug: string;
  title: string;
  date: string; // AAAA-MM-DD
  summary: string;
};

export const pages: Record<'pensamientos' | 'noticias', {
  label: string;
  title: string;
  description: string;
  posts: Post[];
}> = {
  pensamientos: {
    label: 'Pensamientos',
    title: 'Pensamientos',
    description: 'Ideas y reflexiones del laboratorio.',
    posts: [],
  },
  noticias: {
    label: 'Noticias',
    title: 'Noticias',
    description: 'Novedades del laboratorio y de nuestros productos.',
    posts: [],
  },
};
