import { createContext, useContext } from "react";
import { GUEST_GREETING, GUEST_PLACEHOLDER, resolveGuestName } from "@/lib/kb/guestCover";

export const GuestNameContext = createContext<string | null>(null);

export function GuestName({ label = GUEST_GREETING, placeholder = GUEST_PLACEHOLDER }: { label?: string; placeholder?: string }) {
  const name = useContext(GuestNameContext);
  return (
    <div data-guest-recipient className="w-full min-w-0 text-center">
      <div className="text-[10px] leading-relaxed">{label}</div>
      <div className="mt-2 break-words text-xl font-semibold leading-snug">{name === null ? resolveGuestName(placeholder) : resolveGuestName(name)}</div>
    </div>
  );
}