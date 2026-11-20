import { ReferralPage } from "../components/ReferralPage";
import { resolveRef } from "../lib/resolveRef";

// refer.portea.com/ and refer.portea.com/?ref=<code>
export default function Home({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  return <ReferralPage refCode={resolveRef(null, searchParams.ref)} />;
}
