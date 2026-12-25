import Hero from '../sections/Hero';
import Products from '../sections/Products';
import Vision from '../sections/Vision';
import Process from '../sections/Process';
import ContactCta from '../sections/ContactCta';
import { useDocumentTitle } from '../useDocumentTitle';

export default function Home() {
  useDocumentTitle();

  return (
    <>
      <Hero />
      <Products />
      <ContactCta tone="dark" />
      <Vision />
      <Process />
      <ContactCta tone="light" />
    </>
  );
}
