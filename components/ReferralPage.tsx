import Image from "next/image";
import Link from "next/link";
import { PHONE_DISPLAY, copy } from "../content/referral";
import { AnalyticsInit } from "./AnalyticsInit";
import { CallLink } from "./CallLink";
import { ChipIcon, PhoneIcon } from "./Icons";
import { LeadForm } from "./LeadForm";
import { ServiceCards } from "./ServiceCards";

export function Header() {
  return (
    <header className="site-header">
      <div className="wrap">
        <Link className="logo" href="#top">
          {/* Official logo file; do not recolour or redraw. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/portea-logo.svg" alt="Portea, heal at home" width={181} height={46} />
        </Link>
        <CallLink placement="header" className="header-call">
          <PhoneIcon />
          <span className="tag">{copy.header.callLabel}</span>
          <strong>{PHONE_DISPLAY}</strong>
        </CallLink>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <span>{copy.footer.legal}</span>
        <span>
          <a href={copy.footer.privacy.href}>{copy.footer.privacy.label}</a> · <a href={copy.footer.terms.href}>{copy.footer.terms.label}</a>
        </span>
      </div>
    </footer>
  );
}

export function ReferralPage({ refCode }: { refCode: string | null }) {
  return (
    <>
      <AnalyticsInit refPresent={!!refCode} />
      <Header />
      <main id="top">
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <div className="kicker">{copy.hero.kicker}</div>
              <h1>{copy.hero.title}</h1>
              <p className="lede">{copy.hero.lede}</p>
              <div className="services-line" aria-label="Services">
                {copy.hero.chips.map((c) => (
                  <span className="chip" key={c}>{c}</span>
                ))}
              </div>
              <div className="quick">
                <a className="btn btn-primary" href="#request">{copy.hero.quickCallback}</a>
                <CallLink placement="hero_mobile" className="btn btn-ghost">
                  <PhoneIcon />
                  {copy.hero.quickCall}
                </CallLink>
              </div>

              <Image className="hero-photo" src={copy.images.hero.src} width={copy.images.hero.width} height={copy.images.hero.height} alt={copy.images.hero.alt} sizes="(min-width: 960px) 620px, 100vw" priority />

              <div className="quotes" aria-label="What families say" tabIndex={0}>
                {copy.testimonials.map((t) => (
                  <figure className="quote" style={{ margin: 0 }} key={t.who}>
                    <div className="stars" aria-label="5 out of 5">★★★★★</div>
                    <blockquote>{`“${t.quote}”`}</blockquote>
                    <figcaption className="who">
                      <span className="avatar" aria-hidden="true">{t.initial}</span>
                      {t.who}
                    </figcaption>
                  </figure>
                ))}
              </div>

              <div className="proof">
                {copy.proof.map((p) => (
                  <div key={p.label}>
                    <b>{p.value}</b>
                    <span>{p.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <LeadForm refCode={refCode} />
          </div>
        </section>

        <section className="band" aria-label="Portea in numbers">
          <div className="wrap">
            {copy.band.map((b) => (
              <div key={b.label}>
                <b>{b.value}</b>
                <span>{b.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="kicker">{copy.services.kicker}</div>
            <h2>{copy.services.title}</h2>
            <ServiceCards />
          </div>
        </section>

        <section className="section mist">
          <div className="wrap">
            <div className="kicker">{copy.why.kicker}</div>
            <h2>{copy.why.title}</h2>
            <div className="grid-3">
              {copy.why.cards.map((c) => (
                <div className="card" key={c.title}>
                  <ChipIcon name={c.icon} />
                  <h3>{c.title}</h3>
                  <p>{c.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="kicker">{copy.steps.kicker}</div>
            <h2>{copy.steps.title}</h2>
            <ol className="steps">
              {copy.steps.items.map((s, i) => (
                <li key={s.title}>
                  <span className="n">{i + 1}</span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section mist closing">
          <div className="wrap closing-grid">
            <Image className="closing-photo" src={copy.images.closing.src} width={copy.images.closing.width} height={copy.images.closing.height} alt={copy.images.closing.alt} sizes="(min-width: 860px) 420px, 100vw" />
            <div>
            <h2>{copy.closing.title}</h2>
            <p>
              {copy.closing.body} <strong style={{ color: "var(--ink)" }}>{PHONE_DISPLAY}</strong>.
            </p>
            <div className="actions">
              <a className="btn btn-primary" href="#request">{copy.closing.callback}</a>
              <CallLink placement="closing" className="btn btn-ghost">
                <PhoneIcon />
                {copy.form.callButton}
              </CallLink>
            </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
