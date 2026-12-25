import Hero from '../sections/Hero';
import Products from '../sections/Products';
import Vision from '../sections/Vision';
import Process from '../sections/Process';
import Devtool from '../sections/Devtool';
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
      <Devtool />
      <ContactCta tone="light" />
    </>
  );
}
