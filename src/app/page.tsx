import Link from 'next/link';

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-healer-green to-healer-dark py-24 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Healer Online
          </h1>
          <p className="mt-4 text-xl text-white/90">
            Free medical advice and consultation online. Medical emergencies support when you need it.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/form"
              className="rounded-lg bg-white px-6 py-3 font-medium text-healer-green transition hover:bg-stone-100"
            >
              Free Consultation
            </Link>
            <Link
              href="/join"
              className="rounded-lg border-2 border-white px-6 py-3 font-medium transition hover:bg-white/10"
            >
              Join Membership
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-2xl font-semibold text-stone-800">
          Benefits
        </h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <li className="card">
            <h3 className="font-semibold text-healer-green">Free medical advice</h3>
            <p className="mt-2 text-sm text-stone-600">
              Get free consultation and guidance from our health platform.
            </p>
          </li>
          <li className="card">
            <h3 className="font-semibold text-healer-green">Medical emergencies online</h3>
            <p className="mt-2 text-sm text-stone-600">
              Access support for medical emergencies through our online services.
            </p>
          </li>
          <li className="card">
            <h3 className="font-semibold text-healer-green">Join with membership</h3>
            <p className="mt-2 text-sm text-stone-600">
              Register with credit card for Individual or Family membership and full access.
            </p>
          </li>
        </ul>
      </section>

      <section className="bg-stone-100 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-2xl font-semibold text-stone-800">
            Categories we focus on
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <span className="rounded-full bg-healer-mint px-4 py-2 text-healer-dark font-medium">
              Renal
            </span>
            <span className="rounded-full bg-healer-mint px-4 py-2 text-healer-dark font-medium">
              Prostate Cancer
            </span>
            <span className="rounded-full bg-healer-mint px-4 py-2 text-healer-dark font-medium">
              General wellness
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-2xl font-semibold text-stone-800">
          Pricing
        </h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <div className="card border-2 border-healer-sage">
            <h3 className="text-lg font-semibold text-healer-green">Individual</h3>
            <p className="mt-2 text-3xl font-bold">$10</p>
            <p className="mt-2 text-sm text-stone-600">Per person membership</p>
            <Link href="/join?plan=individual" className="btn-primary mt-4 inline-block">
              Get Individual
            </Link>
          </div>
          <div className="card border-2 border-healer-sage">
            <h3 className="text-lg font-semibold text-healer-green">Family kit</h3>
            <p className="mt-2 text-3xl font-bold">$30</p>
            <p className="mt-2 text-sm text-stone-600">Family membership</p>
            <Link href="/join?plan=family" className="btn-primary mt-4 inline-block">
              Get Family
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-healer-dark py-12 text-center text-white">
        <p className="mx-auto max-w-xl px-4">
          Join Healer Online for free medical advice, emergency support, and membership benefits.
        </p>
        <Link
          href="/join"
          className="mt-4 inline-block rounded-lg bg-white px-6 py-3 font-medium text-healer-dark hover:bg-stone-100"
        >
          Join now
        </Link>
      </section>
    </div>
  );
}
