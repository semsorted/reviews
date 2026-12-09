import { cookies } from "next/headers";
import { MONEY_HIDDEN_COOKIE } from "@/lib/admin/money-hidden";
import { getPayments } from "@/lib/admin/payments";
import { parseRange } from "@/lib/admin/tracking-core";
import { requireAdminPage } from "@/lib/auth/guard";
import { formatInr } from "@/lib/poster-pricing";
import { MoneyVeil } from "../_components/MoneyVeil";
import { PaymentSection } from "../_components/PaymentSection";
import { RangeTabs } from "../_components/TrackingBlocks";

export const metadata = { title: "Payments" };

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ range?: string | string[] }> }) {
  await requireAdminPage();
  const range = parseRange((await searchParams).range);
  const [{ qr, qrPrice, labels }, jar] = await Promise.all([getPayments(range), cookies()]);

  return (
    <MoneyVeil
      title="Payments"
      text="Everything collected from QR businesses, and how it compares with last month."
      tabs={<RangeTabs base="/admin/payments" range={range} />}
      initiallyHidden={jar.get(MONEY_HIDDEN_COOKIE)?.value === "1"}
    >
      <PaymentSection
        id="pay-qr"
        title="QR businesses"
        text={`Each business counts once, on the day it was added, at the price saved with it (${formatInr(qrPrice)} is the current Normal poster price). Change one business’s price in its details; a Settings change never touches old ones.`}
        section={qr}
        labels={labels}
        unit={{ one: "business", many: "businesses" }}
        emptyText="No QR business added yet."
      />
    </MoneyVeil>
  );
}
