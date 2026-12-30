import { useTemplatePrices } from "@/lib/kb/landingCatalog";
import { useId } from "react";
import { QrCode } from "lucide-react";
import {
  TEMPLATE_PRICE,
  TEMPLATE_GUESTBOOK_PRICE,
  rupiah,
  type InvitationPlan,
} from "@/lib/kb/pricing";

export function TemplatePrice({ dark = false, slug }: { dark?: boolean; slug?: string }) {
  const prices = useTemplatePrices(slug);
  return (
    <div className="mt-4">
      <p
        className={`text-xl font-semibold tracking-tight ${dark ? "text-background" : "text-foreground"}`}
      >
        {rupiah(prices.template)}
      </p>
      <p
        className={`mt-1 text-xs leading-relaxed ${dark ? "text-background/65" : "text-muted-foreground"}`}
      >
        Dengan Guestbook QR:{" "}
        <strong className="font-medium">{rupiah(prices.guestbook)} total</strong>
      </p>
    </div>
  );
}
export function PackageSelector({
  value,
  onChange,
  slug,
}: {
  slug?: string;
  value: InvitationPlan;
  onChange: (plan: InvitationPlan) => void;
}) {
  const id = useId();
  const prices = useTemplatePrices(slug);
  return (
    <fieldset className="mt-6 space-y-3">
      <legend className="mb-3 text-sm font-semibold">Pilih kebutuhan undanganmu</legend>
      {(
        [
          [
            "template",
            "Template undangan",
            prices.template,
            "Undangan digital, RSVP, dan ucapan tamu.",
          ],
          [
            "guestbook",
            "Template + Guestbook QR",
            prices.guestbook,
            "QR otomatis setelah RSVP Hadir, serta pencatatan check-in tamu.",
          ],
        ] as const
      ).map(([plan, label, price, description]) => (
        <label
          key={plan}
          className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${value === plan ? "border-primary bg-secondary/50" : "border-border"}`}
        >
          <input
            type="radio"
            name={id}
            checked={value === plan}
            onChange={() => onChange(plan)}
            value={plan}
            className="mt-1 accent-[var(--ink)]"
          />
          <span className="flex-1">
            <span className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
              <span>
                {plan === "guestbook" && <QrCode size={15} className="mr-1 inline" />}
                {label}
              </span>
              <span>
                {rupiah(price)}
                {plan === "guestbook" ? " total" : ""}
              </span>
            </span>
            <span className="mt-2 block text-xs leading-relaxed text-muted-foreground">
              {description}
            </span>
          </span>
        </label>
      ))}
      <p className="text-xs text-muted-foreground">
        Harga {rupiah(prices.guestbook)} adalah total template dan Guestbook QR.
      </p>
    </fieldset>
  );
}
