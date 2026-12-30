import { createFileRoute, notFound } from "@tanstack/react-router";
import { getPublicInvitation } from "@/lib/kb/public.functions";
import { Missing, PublicInvitationPage } from "@/components/public/PublicInvitationPage";

export const Route = createFileRoute("/$slug_/$guest")({
  ssr: false,
  loader: async ({ params }) => {
    const invitation = await getPublicInvitation({ data: { slug: params.slug } });
    if (!invitation) throw notFound();
    return { invitation };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Undangan tidak ditemukan — Usai Menanti" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const inv = loaderData.invitation;
    const couple =
      inv.groom_name && inv.bride_name ? `${inv.groom_name} & ${inv.bride_name}` : inv.title;
    const description = inv.venue
      ? `Dengan penuh syukur, kami mengundangmu ke pernikahan ${couple} di ${inv.venue}.`
      : `Dengan penuh syukur, kami mengundangmu ke pernikahan ${couple}.`;
    const meta = [
      { title: `Undangan Pernikahan ${couple}` },
      { name: "description", content: description },
      { property: "og:title", content: `Undangan Pernikahan ${couple}` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ];
    if (inv.cover_image?.startsWith("https://")) {
      meta.push(
        { property: "og:image", content: inv.cover_image },
        { name: "twitter:image", content: inv.cover_image },
      );
    }
    return { meta };
  },
  errorComponent: () => <Missing />,
  notFoundComponent: () => <Missing />,
  component: Page,
});

function Page() {
  const { invitation } = Route.useLoaderData();
  const { guest } = Route.useParams();
  return <PublicInvitationPage invitation={invitation} guestKey={guest} />;
}
