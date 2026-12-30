import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminSetAccess } from "@/lib/kb/admin.functions";
import { cn } from "@/lib/utils";

export function AccessToggle({ userId, blocked, disabled }: { userId: string; blocked: boolean; disabled?: boolean }) {
  const setAccess = adminSetAccess;
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  async function toggle() {
    if (!blocked && !confirm("Blokir akses login pengguna ini?")) return;
    setBusy(true);
    try {
      await setAccess({ data: { userId, blocked: !blocked } });
      toast.success(blocked ? "Akses login dibuka" : "Akses login diblokir");
      qc.invalidateQueries({ queryKey: ["admin"] });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <button
      onClick={toggle}
      disabled={busy || disabled}
      className={cn(
        "rounded-full px-3 py-1.5 text-xs font-medium transition disabled:opacity-40",
        blocked ? "bg-primary/10 text-primary hover:bg-primary/20" : "bg-destructive/10 text-destructive hover:bg-destructive/20",
      )}
    >
      {blocked ? "Izinkan login" : "Blokir login"}
    </button>
  );
}

