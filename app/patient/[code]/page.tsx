import { ReferralPage } from "../../../components/ReferralPage";
import { resolveRef } from "../../../lib/resolveRef";

// refer.portea.com/patient/<referralcode>, where the code is the referrer's Portea Patient ID.
// A malformed code still renders the page (no 404), it is just not attributed.
export default function CodePage({ params, searchParams }: { params: { code: string }; searchParams: Record<string, string | string[] | undefined> }) {
  return <ReferralPage refCode={resolveRef(params.code, searchParams.ref)} />;
}
