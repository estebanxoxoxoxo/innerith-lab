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

export type Motif = 'network' | 'compiler' | 'lesson';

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
  title: 'Productos',
  label: '[01]',
  items: [
    {
      id: 'bonded',
      number: '01',
      eyebrow: 'Bonded',
      title: 'Internet de Agentes descentralizada',
      description: [
        'Red descentralizada de contratación y asignación para empresas creadas o dirigidas por inteligencia artificial. Agentes que contratan agentes, robots, pero también personas, y pagan con evidencia de todo lo que pasó, sin exponer nada a terceros.',
        'Con un detalle muy particular: estamos entrando en una fase en la que el humano se vuelve agente de la IA. Humanos habilitando inteligencias artificiales.',
      ],
      status: '[ESTADO]',
      href: '#',
      motif: 'network',
    },
    {
      id: 'innerith',
      number: '02',
      eyebrow: 'Innerith',
      title: 'Plataforma de desarrollo de software para agentes',
      description: [
        'Plataforma de desarrollo multilenguaje, en donde cualquier módulo puede usar todo lo de otro módulo, independientemente del lenguaje de cada uno. El código de cada lenguaje corre en su entorno nativo, con deploy mundial.',
        'Colapsa la complejidad del desarrollo en más de un 90%: más velocidad, más autonomía y menos consumo de tokens.',
      ],
      status: '[ESTADO]',
      href: '#',
      motif: 'compiler',
    },
    {
      id: 'plataforma-educativa',
      number: '03',
      eyebrow: 'Smarty',
      title: 'Plataforma Educativa',
      description: [
        'En una época en la que la utilidad de las personas está siendo desafiada, la educación se vuelve una infraestructura de la humanidad aún más estratégica de lo que ya era.',
        'Generación de rutas de aprendizaje on demand a partir de un corpus multimedia cuidadosamente validado. Búsqueda de imágenes, videos, artículos y chat 100% moderado. Todo gamificado, con red social y store para canjear lo ganado.',
      ],
      status: '[ESTADO]',
      href: '#',
      motif: 'lesson',
    },
  ] satisfies Product[],
};

// Nuestra visión: el último párrafo es el cierre y se muestra destacado.
// Lo que va entre **asteriscos** se muestra en negrita.
export const vision = {
  label: '[02] Nuestra visión',
  title: 'Una visión sobre el futuro como hilo conductor de todo lo que hacemos',
  text: [
    'Esperamos este momento durante años. Veíamos llegar los avances, veíamos todo lo que habilitaban y veíamos inevitable un mundo donde fueran realidad, pero la pregunta era siempre la misma: **cuándo**.',
    'Ese cuándo que nos preguntábamos es esta época. Claramente estamos viviendo la primera parte de la singularidad, pero todo lo que se habilitó en este tiempo no tiene la infraestructura para funcionar en el mundo real.',
    'Así vemos todo lo que hacemos: el mundo que esperábamos ya está habilitado y requiere una infraestructura que lo sostenga. A eso nos dedicamos.',
  ],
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
  label: '[03] Nuestro proceso',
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

// Los pasos de la devtool. El primero es el principio de la aplicación (cada verdad es
// sagrada: no se promedia); después se definen las verdades, se les da un background que
// las sostiene, quedan asentadas en un documento master y de él se derivan los demás
// artefactos. El panel del resultado cierra la secuencia.
export const devtool = {
  title: 'Nuestra devtool interna que nos potencia',
  label: '[04] Devtool interna',
  specs: [
    {
      key: 'Cada verdad es sagrada',
      value:
        'Una aplicación que respeta cada verdad definida como sagrada. Impide que los modelos promedien la verdad o le busquen sentido dentro de su entrenamiento: hacerlo sería diluir la innovación. La innovación es innovación porque presenta nuevas relaciones entre partes que todavía no existen.',
    },
    {
      key: 'Definición de verdades',
      value: 'Cada una de las verdades que definen la innovación.',
    },
    {
      key: 'Background',
      value:
        'Un background desde papers, ejemplos y experimentos que le proveen profundidad y consistencia a cada verdad.',
    },
    {
      key: 'Documento master que representa la verdad del proyecto',
      value:
        'En un solo documento toda la verdad, precisa y completa, de lo que la innovación es y de lo que no es.',
    },
    {
      key: 'Artefactos derivados',
      value:
        'De esa verdad se derivan papers, documentación del producto, documentación comercial y especificaciones de construcción.',
    },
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
