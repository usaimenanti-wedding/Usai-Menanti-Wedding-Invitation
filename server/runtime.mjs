import { Commerce } from "./commerce.mjs";
import { Application } from "./domain/application.mjs";
import { createRepository } from "./data/repository.mjs";
import { CommerceRepository, attachCommerceRepository } from "./data/commerce-repository.mjs";
import { catalogPrices } from "./catalog-pricing.mjs";
import { MediaService } from "./media.mjs";
export async function createRuntime(
  env,
  { repository, fetcher = fetch, forceSupabase = false } = {},
) {
  if (
    forceSupabase &&
    (env.DATA_REPOSITORY !== "supabase" || env.COMMERCE_REPOSITORY !== "supabase")
  )
    throw Object.assign(Error("Workers membutuhkan penyimpanan Supabase."), { status: 503 });
  const appRepository = repository || createRepository(env);
  if (forceSupabase && env.PAYMENT_MODE !== "midtrans-sandbox")
    throw Object.assign(
      Error("Deployment awal Workers memakai Midtrans Sandbox, bukan simulasi lokal."),
      { status: 503 },
    );
  if (
    forceSupabase &&
    (!env.COMMERCE_ORIGIN?.startsWith("https://") ||
      new URL(env.COMMERCE_ORIGIN).origin !== env.COMMERCE_ORIGIN)
  )
    throw Object.assign(Error("Atur COMMERCE_ORIGIN ke origin HTTPS Workers yang sebenarnya."), {
      status: 503,
    });
  const commerce = new Commerce({
    file:
      env.COMMERCE_REPOSITORY === "supabase"
        ? undefined
        : env.COMMERCE_DATA_FILE || new URL("../.commerce/data.json", import.meta.url).pathname,
    mode: env.PAYMENT_MODE || "mock",
    origin: env.COMMERCE_ORIGIN || "http://localhost:8080",
    key: env.XENDIT_SECRET_KEY,
    webhookToken: env.XENDIT_WEBHOOK_TOKEN,
    midtransServerKey: env.MIDTRANS_SERVER_KEY,
    midtransSignatureKey: env.MIDTRANS_SIGNATURE_SECRET_KEY,
    fetcher,
  });
  if (env.COMMERCE_REPOSITORY === "supabase")
    await attachCommerceRepository(commerce, new CommerceRepository(appRepository));
  const application = new Application(appRepository, commerce, {
    adminIds: (env.APP_ADMIN_IDS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  });
  commerce.adminIds = application.adminIds;
  commerce.resolvePrices = async (slug) => catalogPrices(await application.publicLanding(), slug);
  commerce.allowedReturnOrigins = new Set([
    commerce.origin,
    ...(env.APP_ALLOWED_ORIGINS || "")
      .split(",")
      .filter(Boolean)
      .map((v) => new URL(v.trim()).origin),
  ]);
  return { commerce, application, media: new MediaService(application, env), env };
}
/** Entitlements and already-published guestbook settings converge after callback,
 * browser status check, cron retry or a process restart. */
export async function syncPaidUpgrades({ commerce, application }) {
  const grants = commerce.state.entitlements.filter((g) => g.guestbook);
  if (!grants.length) return;
  const needs = await application.read((s) =>
    s.invitations.some(
      (i) =>
        grants.some((g) => g.invitationId === i.id) &&
        (!i.settings?.guestbookEnabled ||
          (s.snapshots[i.slug] && !s.snapshots[i.slug].settings?.guestbookEnabled)),
    ),
  );
  if (!needs) return;
  await application.mutate((s) => {
    for (const g of grants) {
      const i = s.invitations.find((i) => i.id === g.invitationId && i.user_id === g.userId);
      if (!i) continue;
      i.settings = { ...i.settings, guestbookEnabled: true };
      if (s.snapshots[i.slug])
        s.snapshots[i.slug].settings = { ...s.snapshots[i.slug].settings, guestbookEnabled: true };
    }
  });
}
