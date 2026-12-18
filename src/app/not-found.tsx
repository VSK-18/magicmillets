import { ButtonLink, Container } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden pt-[72px]">
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-deva text-[38vw] leading-none text-kokum/[0.05]"
      >
        भगर
      </div>
      <Container className="relative flex min-h-[70svh] flex-col items-start justify-center py-24">
        <p className="eyebrow text-saffron">404</p>
        <h1 className="mt-5 max-w-2xl font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.98]">
          This page has <span className="italic text-kokum">blown away</span> with the chaff.
        </h1>
        <p className="mt-6 max-w-lg text-lg text-muted">The grain is still here. Try the home page or our products.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/products" variant="outline">
            See products
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
