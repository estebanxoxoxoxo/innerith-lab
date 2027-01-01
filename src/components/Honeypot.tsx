/** Campo trampa contra bots: nadie lo ve ni llega con el teclado; si viene completo, no se envía nada. */
export default function Honeypot() {
  return (
    <div hidden>
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    </div>
  );
}
