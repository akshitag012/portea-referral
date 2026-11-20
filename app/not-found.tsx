import { PHONE_DISPLAY, copy } from "../content/referral";
import { CallLink } from "../components/CallLink";
import { Footer, Header } from "../components/ReferralPage";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="notfound">
        <h1>{copy.notFound.title}</h1>
        <p>
          {copy.notFound.body} <CallLink placement="not_found">{PHONE_DISPLAY}</CallLink>.
        </p>
        <div>
          <a className="btn btn-primary" href="https://www.portea.com">{copy.notFound.home}</a>
        </div>
      </main>
      <Footer />
    </>
  );
}
