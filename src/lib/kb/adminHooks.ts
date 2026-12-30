import { useQuery } from "@tanstack/react-query";
import { adminListUsers, adminUserDetail } from "./admin.functions";

export function useAdminOverview() {
  const fn = adminListUsers;
  return useQuery({ queryKey: ["admin", "users"], queryFn: () => fn(), refetchInterval: 60_000 });
}

export function useAdminUser(userId: string) {
  const fn = adminUserDetail;
  return useQuery({ queryKey: ["admin", "user", userId], queryFn: () => fn({ data: { userId } }) });
}

export function fmtDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
