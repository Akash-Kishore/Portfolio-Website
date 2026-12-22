import { GoLink } from '@/components/ui/GoLink';

export default function NotFound() {
  return (
    <section className="block contact" data-section="" data-ground="night">
      <h1 data-draw="">Page not found</h1>
      <p className="lede" data-draw="">This page doesn’t exist or has moved.</p>
      <div className="row" data-draw=""><GoLink className="btn solid" href="/">Go to the home page</GoLink></div>
      <div className="dusk" aria-hidden="true" />
    </section>
  );
}
