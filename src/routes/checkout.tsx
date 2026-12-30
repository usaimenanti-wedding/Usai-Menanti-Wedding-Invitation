import { createFileRoute, Outlet } from "@tanstack/react-router";
export const Route = createFileRoute("/checkout")({
  component: Outlet,
  head: () => ({
    meta: [{ title: "Pembayaran — Usai Menanti" }, { name: "robots", content: "noindex" }],
  }),
});
