// Un texto con lo que va entre **asteriscos** en negrita.
export default function RichText({ text }: { text: string }) {
  return text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}
