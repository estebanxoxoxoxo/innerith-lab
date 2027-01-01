import { useState, type FormEvent } from 'react';
import { useContent } from '../content';
import { useToast } from './Toast';

/** Manda un formulario a api/send.js, que lo reenvía por mail, y avisa cómo salió. */
export function useSendForm(form: 'contact' | 'newsletter', success: string) {
  const { site } = useContent();
  const [toast, show] = useToast();
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const element = event.currentTarget;
    const data = Object.fromEntries(new FormData(element));
    setSending(true);
    try {
      const response = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, form }),
      });
      if (!response.ok || !(await response.json()).ok) throw new Error(`Envío: ${response.status}`);
      element.reset();
      show(success);
    } catch {
      show(site.sendError, true); // lo escrito queda en el formulario
    } finally {
      setSending(false);
    }
  }

  return { handleSubmit, sending, toast };
}
