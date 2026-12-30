import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { dataClient } from "@/lib/data/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await dataClient.auth.getUser();
    if (error) throw error;
    if (!data.user) {
      throw redirect({ to: "/auth", search: { redirect: location.href } });
    }
    return { user: data.user };
  },
  component: () => <Outlet />,
});
