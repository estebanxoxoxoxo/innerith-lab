import { useLang } from '../i18n';

// La fecha de una publicación, escrita en el idioma elegido.
export default function PostDate({ date, className }: { date: string; className?: string }) {
  const format = new Intl.DateTimeFormat(useLang(), { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <time dateTime={date} className={className}>
      {format.format(new Date(`${date}T12:00:00`))}
    </time>
  );
}
