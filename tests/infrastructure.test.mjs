import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import {
  JsonRepository,
  SupabaseRepository,
  createRepository,
} from "../server/data/repository.mjs";
import { Application, publicDocument } from "../server/domain/application.mjs";
import { handleApplication } from "../server/application-http.mjs";
const user = { id: "owner", email: "owner@example.test" },
  other = { id: "other" },
  id = "00000000-0000-4000-8000-000000000001";
const content = {
  id,
  templateId: "elegant",
  elements: [{ id: "title", type: "heading", props: { text: "Hari Bahagia" } }],
  published: false,
  updatedAt: 0,
};
async function setup(run) {
  const dir = await mkdtemp(join(tmpdir(), "kb-infra-"));
  try {
    const repo = new JsonRepository(join(dir, "data.json"));
    const commerce = {
      state: {
        entitlements: [
          {
            id: "grant",
            userId: user.id,
            invitationId: id,
            templateSlug: "elegant",
            guestbook: false,
          },
        ],
      },
    };
    const app = new Application(repo, commerce, { adminIds: ["admin"] });
    await app.provision(user, id, content);
    return await run({ app, repo, commerce });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
test("provision requires a verified paid entitlement; retry creates one project", () =>
  setup(async ({ app, repo }) => {
    await assert.rejects(() => app.provision(other, id, content));
    await app.provision(user, id, content);
    assert.equal((await repo.load()).data.invitations.length, 1);
  }));
test("owner-scoped read and update; browser cannot set owner/template/paid settings", () =>
  setup(async ({ app }) => {
    assert.equal((await app.list(other)).length, 0);
    await assert.rejects(() => app.update(other, id, { title: "Hacked" }));
    for (const patch of [
      { user_id: "other" },
      { template_slug: "modern" },
      { settings: { guestbookEnabled: true } },
      { content: { ...content, templateId: "modern" } },
    ])
      await assert.rejects(() => app.update(user, id, patch));
  }));
test("draft unpublished; publish emits sanitized JSON without owner/guest/payment data", () =>
  setup(async ({ app }) => {
    await assert.rejects(() => app.public("undangan-" + id));
    await app.publish(user, id);
    const { document } = await app.public("undangan-" + id);
    assert.equal(document.template_slug, "elegant");
    for (const field of ["user_id", "guests", "rsvps", "tickets", "payments", "email", "password"])
      assert.equal(document[field], undefined);
    assert.equal(document.settings.guestbookEnabled, false);
  }));
test("publish update, slug rename and unpublish invalidate previous public versions", () =>
  setup(async ({ app }) => {
    await app.publish(user, id);
    const before = await app.public("undangan-" + id);
    await app.update(user, id, { title: "Baru", slug: "reza-wedding" });
    await assert.rejects(() => app.public("undangan-" + id));
    const after = await app.public("reza-wedding");
    assert.notEqual(before.etag, after.etag);
    assert.equal(after.document.title, "Baru");
    await app.publish(user, id, "draft");
    await assert.rejects(() => app.public("reza-wedding"));
  }));
test("reserved slug, duplicate slug and extra root content secrets rejected", () =>
  setup(async ({ app }) => {
    await assert.rejects(() => app.update(user, id, { slug: "api" }));
    await assert.rejects(() =>
      app.update(user, id, { content: { ...content, credentials: { key: "secret" } } }),
    );
  }));
test("RSVP base plan never mints QR; retry idempotent; private response IDs not leaked", () =>
  setup(async ({ app, repo }) => {
    await app.publish(user, id);
    const input = { name: "Tamu", pax: 1, status: "hadir", submissionKey: randomUUID() };
    const a = await app.rsvp("undangan-" + id, input),
      b = await app.rsvp("undangan-" + id, input);
    assert.deepEqual(a, b);
    assert.equal(a.ticket, null);
    assert.equal((await repo.load()).data.rsvps.length, 1);
    assert.equal(a.response.submission_key, undefined);
  }));
test("paid guestbook grant required; public receipt excludes operator identity", () =>
  setup(async ({ app, commerce }) => {
    commerce.state.entitlements[0].guestbook = true;
    await app.publish(user, id);
    const { ticket } = await app.rsvp("undangan-" + id, {
      name: "Tamu",
      pax: 2,
      status: "hadir",
      submissionKey: randomUUID(),
    });
    assert.ok(ticket.token);
    assert.equal(ticket.checked_in_by, undefined);
    await assert.rejects(() => app.checkIn(other, ticket.token, true));
    const inspected = await app.checkIn(user, ticket.token);
    assert.equal(inspected.checked_in_at, null);
    const checked = await app.checkIn(user, ticket.token, true),
      again = await app.checkIn(user, ticket.token, true);
    assert.equal(checked.checked_in_at, again.checked_in_at);
    const receipt = await app.receipt(ticket.token);
    assert.equal(receipt.checked_in_by, undefined);
    assert.equal(receipt.response_id, undefined);
    commerce.state.entitlements[0].guestbook = false;
    await assert.rejects(() => app.receipt(ticket.token));
  }));
test("decline has no QR; invalid guest token cannot bind another guest", () =>
  setup(async ({ app, commerce }) => {
    commerce.state.entitlements[0].guestbook = true;
    await app.publish(user, id);
    await assert.rejects(() =>
      app.rsvp("undangan-" + id, {
        name: "Tamu",
        pax: 1,
        status: "hadir",
        guestToken: "fake",
        submissionKey: randomUUID(),
      }),
    );
    const result = await app.rsvp("undangan-" + id, {
      name: "Tamu",
      status: "tidak_hadir",
      submissionKey: randomUUID(),
    });
    assert.equal(result.ticket, null);
  }));
test("public guest requires opaque token and returns only ID/name", () =>
  setup(async ({ app }) => {
    const guest = await app.addGuest(user, id, { name: "Tamu pribadi" });
    await app.publish(user, id);
    const result = await app.guest("undangan-" + id, guest.token);
    assert.deepEqual(Object.keys(result).sort(), ["id", "name"]);
    await assert.rejects(() => app.guest("undangan-" + id, guest.id));
  }));
test("wishes remain separate from snapshot; disabling wishes rejects writes", () =>
  setup(async ({ app }) => {
    await app.publish(user, id);
    await app.wish("undangan-" + id, { name: "Tamu", message: "Selamat" });
    assert.equal((await app.wishes("undangan-" + id)).length, 1);
    assert.equal((await app.public("undangan-" + id)).document.wishes, undefined);
    await app.update(user, id, { settings: { wishesEnabled: false, guestbookEnabled: false } });
    await assert.rejects(() => app.wish("undangan-" + id, { name: "Tamu", message: "More" }));
  }));
test("admin role comes only from server config, not user-provided role", () =>
  setup(async ({ app }) => {
    await assert.rejects(() => app.landing({ ...user, role: "admin" }, { titleTop: "Hacked" }));
    await app.landing({ id: "admin" }, { titleTop: "Usai Menanti" });
    assert.equal((await app.publicLanding()).titleTop, "Usai Menanti");
  }));
test("JSON persists after fresh repository, revision rejects stale write", () =>
  setup(async ({ repo }) => {
    const first = await repo.load();
    await repo.commit(first.revision, first.data);
    await assert.rejects(() => repo.commit(first.revision, first.data));
    const next = new JsonRepository(repo.file);
    assert.equal((await next.load()).data.invitations[0].id, id);
  }));
test("failed commit does not publish partial snapshot", async () => {
  let data = {
    invitations: [],
    guests: [],
    rsvps: [],
    wishes: [],
    tickets: [],
    snapshots: {},
    landing: null,
  };
  const repository = {
    load: async () => ({ revision: 0, data: structuredClone(data) }),
    commit: async () => {
      throw Error("disk unavailable");
    },
  };
  const app = new Application(repository, { state: { entitlements: [] } }, { adminIds: ["admin"] });
  await assert.rejects(() => app.landing({ id: "admin" }, {}), /disk unavailable/);
  assert.deepEqual(data.snapshots, {});
});
test("Supabase missing credentials fails closed; no fallback/public key", () => {
  assert.throws(() => createRepository({ DATA_REPOSITORY: "supabase" }));
  assert.throws(() => new SupabaseRepository({ url: "http://example.test", key: "secret" }));
  assert.throws(
    () => new SupabaseRepository({ url: "https://example.test", key: "sb_publishable_fixture" }),
  );
  assert.throws(() => createRepository({ DATA_REPOSITORY: "unknown" }));
});
test("secret key stays in server apikey only; CAS RPC enforces revision", async () => {
  const calls = [];
  const repo = new SupabaseRepository({
    url: "https://project.example.test",
    key: "sb_secret_fixture",
    fetcher: async (url, opts) => {
      calls.push({ url, ...opts });
      return {
        ok: true,
        json: async () => (opts.method === "GET" ? [{ revision: 7, data: {} }] : true),
      };
    },
  });
  assert.equal((await repo.load()).revision, 7);
  await repo.commit(7, { safe: true });
  assert.equal(calls[0].headers.apikey, "sb_secret_fixture");
  assert.equal(calls[0].headers.Authorization, undefined);
  assert.equal(JSON.parse(calls[1].body).expected_revision, 7);
  assert.match(calls[1].url, /rpc\/kb_commit_state$/);
});
test("legacy service_role JWT uses server Authorization; CAS conflict surfaces", async () => {
  let headers;
  const repo = new SupabaseRepository({
    url: "https://project.example.test",
    key: "legacy-jwt-fixture",
    fetcher: async (_url, opts) => {
      headers = opts.headers;
      return { ok: true, json: async () => false };
    },
  });
  await assert.rejects(() => repo.commit(1, {}));
  assert.equal(headers.Authorization, "Bearer legacy-jwt-fixture");
});
test("public HTTP JSON has ETag/revalidation; 304 only after active publication check", () =>
  setup(async ({ app }) => {
    await app.publish(user, id);
    let output;
    const headers = {};
    const res = {
      setHeader: (k, v) => (headers[k] = v),
      end: (v) => (output = v),
      statusCode: 200,
    };
    const path = "/app/public/invitations/undangan-" + id;
    await handleApplication({
      path,
      method: "GET",
      req: { headers: {}, url: path },
      res,
      application: app,
    });
    assert.ok(JSON.parse(output).content);
    assert.equal(headers["Cache-Control"], "public, max-age=0, must-revalidate");
    await handleApplication({
      path,
      method: "GET",
      req: { headers: { "if-none-match": headers.ETag }, url: path },
      res,
      application: app,
    });
    assert.equal(res.statusCode, 304);
    await app.publish(user, id, "draft");
    await assert.rejects(() =>
      handleApplication({
        path,
        method: "GET",
        req: { headers: { "if-none-match": headers.ETag }, url: path },
        res,
        application: app,
      }),
    );
  }));
test("private HTTP endpoints require server session and reject arbitrary operations", () =>
  setup(async ({ app }) => {
    const res = { setHeader() {}, end() {} };
    await assert.rejects(() =>
      handleApplication({
        path: "/app/private/invitations/" + id,
        method: "GET",
        body: { user_id: user.id },
        user: null,
        req: { headers: {} },
        res,
        application: app,
      }),
    );
    await assert.rejects(() =>
      handleApplication({
        path: "/app/private/query-any-table",
        method: "POST",
        body: {},
        user,
        req: { headers: {} },
        res,
        application: app,
      }),
    );
  }));

test("private guest mutations cannot transfer identity; record ownership enforced", () =>
  setup(async ({ app }) => {
    const g = await app.addGuest(user, id, { name: "Tamu", pax: 2, phone: "demo" });
    await assert.rejects(() =>
      app.manageRecord(other, "guests", g.id, "update", { name: "Other" }),
    );
    await assert.rejects(() =>
      app.manageRecord(user, "guests", g.id, "update", { invitation_id: "other" }),
    );
    await assert.rejects(() => app.manageRecord(user, "guests", g.id, "update", { pax: 1000 }));
    assert.equal(
      (await app.manageRecord(user, "guests", g.id, "update", { name: "Baru" })).name,
      "Baru",
    );
  }));
test("deleting response revokes QR; deleting invitation revokes public JSON atomically", () =>
  setup(async ({ app, commerce }) => {
    commerce.state.entitlements[0].guestbook = true;
    await app.publish(user, id);
    const result = await app.rsvp("undangan-" + id, {
      name: "Tamu",
      status: "hadir",
      pax: 1,
      submissionKey: randomUUID(),
    });
    const dashboard = await app.dashboard(user, id);
    await app.manageRecord(user, "rsvps", dashboard.rsvps[0].id, "delete");
    await assert.rejects(() => app.receipt(result.ticket.token));
    await app.removeInvitation(user, id);
    await assert.rejects(() => app.public("undangan-" + id));
  }));
test("a purchased generic template cannot embed another full-page template", () =>
  setup(async ({ app }) => {
    await assert.rejects(() =>
      app.update(user, id, {
        content: { ...content, elements: [{ id: "other", type: "template-pinvite-diani" }] },
      }),
    );
  }));

test("workspace is server-admin only, persists across fresh application instances and publishes minimum page JSON", () =>
  setup(async ({ app, repo }) => {
    const page = {
      ...content,
      id: "workspace-one",
      slug: "workspace-one",
      title: "Shared workspace",
      published: false,
    };
    await assert.rejects(() => app.workspace({ ...user, role: "admin" }));
    const row = await app.saveWorkspace({ id: "admin" }, { page, expectedRevision: null });
    assert.equal(row.revision, 1);
    const fresh = new Application(repo, { state: { entitlements: [] } }, { adminIds: ["admin"] });
    assert.equal((await fresh.workspace({ id: "admin" }))[0].page.title, "Shared workspace");
    await assert.rejects(() => app.publicWorkspace(page.slug));
    await app.saveWorkspace(
      { id: "admin" },
      { page: { ...page, published: true }, expectedRevision: 1 },
    );
    const document = await fresh.publicWorkspace(page.slug);
    assert.equal(document.updatedBy, undefined);
    assert.equal(document.title, page.title);
    await assert.rejects(() => app.saveWorkspace({ id: "admin" }, { page, expectedRevision: 1 }));
    await assert.rejects(() => app.deleteWorkspace({ id: "admin" }, page.id, 1));
    await app.deleteWorkspace({ id: "admin" }, page.id, 2);
    await assert.rejects(() => fresh.publicWorkspace(page.slug));
  }));

test("Minimalis purchase accepts only its own template document", () => {
  const app = new Application({}, {});
  const minimalis = { ...content, templateId: "pinvite-minimalis", elements: [{ id: "m", type: "template-pinvite-minimalis", props: { data: {} } }] };
  assert.doesNotThrow(() => app.validateContent(minimalis, "pinvite-minimalis"));
  assert.throws(() => app.validateContent({ ...minimalis, elements: [{ id: "m", type: "template-pinvite-diani", props: {} }] }, "pinvite-minimalis"));
  assert.throws(() => app.validateContent({ ...minimalis, templateId: "pinvite-diani" }, "pinvite-diani"));
});

test("newspaper purchase accepts its own document and rejects a substituted template", () => {
  const app = new Application({}, {});
  const document = { ...content, templateId: "warta-dua-hati", elements: [{ id: "newspaper", type: "template-warta-dua-hati", props: { data: {} } }] };
  assert.doesNotThrow(() => app.validateContent(document, "warta-dua-hati"));
  assert.throws(() => app.validateContent({ ...document, elements: [{ id: "other", type: "template-ayu-dimas", props: {} }] }, "warta-dua-hati"));
});

test("Satu Tim purchase accepts its template and rejects design substitution", () => {
  const app = new Application({}, {});
  const document = { ...content, templateId: "satu-tim", elements: [{ id: "satu", type: "template-satu-tim", props: { data: {} } }] };
  assert.doesNotThrow(() => app.validateContent(document, "satu-tim"));
  assert.throws(() => app.validateContent({ ...document, elements: [{ id: "other", type: "template-ayu-dimas", props: {} }] }, "satu-tim"));
});

test("newly submitted public wishes are immediately readable, newest first", () =>
  setup(async ({ app }) => {
    await app.publish(user, id);
    await app.wish("undangan-" + id, { name: "Tamu pertama", message: "Semoga bahagia selalu." });
    await app.wish("undangan-" + id, { name: "Tamu kedua", message: "Selamat menempuh hidup baru." });
    const wishes = await app.wishes("undangan-" + id);
    assert.deepEqual(wishes.map(w => w.name), ["Tamu kedua", "Tamu pertama"]);
    assert.equal(wishes[0].message, "Selamat menempuh hidup baru.");
  }));

test('personal link recovers persisted RSVP and the identical QR after server reload', () =>
  setup(async ({app,repo,commerce}) => {
    commerce.state.entitlements[0].guestbook=true;
    await app.publish(user,id);
    const guest=await app.addGuest(user,id,{name:'Nisa',pax:2,group_name:'Keluarga'});
    const input={name:'Nisa',status:'hadir',pax:2,guestToken:guest.token,submissionKey:randomUUID()};
    const sent=await app.rsvp('undangan-'+id,input);
    const reopened=new Application(repo,commerce,{adminIds:['admin']});
    const saved=await reopened.rsvpState('undangan-'+id,{guestToken:guest.token});
    assert.equal(saved.response.status,'hadir');assert.equal(saved.response.pax,2);
    assert.equal(saved.ticket.token,sent.ticket.token);
    assert.equal(saved.ticket.checked_in_by,undefined);assert.equal(saved.ticket.response_id,undefined);
    assert.equal(saved.response.submission_key,undefined);
    assert.equal((await repo.load()).data.rsvps.length,1);
    await assert.rejects(()=>app.rsvpState('undangan-'+id,{guestToken:guest.id}));
    await assert.rejects(()=>app.rsvpState('undangan-'+id,{}));
    assert.equal(await app.rsvpState('undangan-'+id,{submissionKey:input.submissionKey}),null);
  }));
test('declines and RSVP without guestbook recover without minting a QR', () =>
  setup(async ({app,repo}) => {
    await app.publish(user,id);
    for(const status of ['hadir','tidak_hadir']) {
      const guest=await app.addGuest(user,id,{name:status,pax:1,group_name:'Tamu'});
      await app.rsvp('undangan-'+id,{name:status,status,pax:status==='hadir'?1:0,guestToken:guest.token,submissionKey:randomUUID()});
      const saved=await app.rsvpState('undangan-'+id,{guestToken:guest.token});
      assert.equal(saved.response.status,status);assert.equal(saved.ticket,null);
    }
    assert.equal((await repo.load()).data.tickets.length,0);
  }));
test('anonymous receipt key restores only its own response and revoked responses disappear', () =>
  setup(async ({app,repo,commerce}) => {
    commerce.state.entitlements[0].guestbook=true;
    await app.publish(user,id);
    const key=randomUUID();
    const sent=await app.rsvp('undangan-'+id,{name:'Dina',status:'hadir',pax:1,submissionKey:key});
    assert.equal((await app.rsvpState('undangan-'+id,{submissionKey:key})).ticket.token,sent.ticket.token);
    assert.equal(await app.rsvpState('undangan-'+id,{submissionKey:randomUUID()}),null);
    await assert.rejects(()=>app.rsvpState('undangan-'+id,{submissionKey:'Dina'}));
    await assert.rejects(()=>app.rsvpState('wrong-invitation',{submissionKey:key}));
    const response=(await repo.load()).data.rsvps[0];
    await app.manageRecord(user,'rsvps',response.id,'delete');
    assert.equal(await app.rsvpState('undangan-'+id,{submissionKey:key}),null);
  }));
test('response recovery HTTP boundary never allows shared caching',()=>
  setup(async ({app})=>{
    await app.publish(user,id);const key=randomUUID();
    await app.rsvp('undangan-'+id,{name:'Nisa',status:'tidak_hadir',pax:0,submissionKey:key});
    const headers={};let body;
    await handleApplication({path:'/app/public/invitations/undangan-'+id+'/rsvp-state',method:'POST',body:{submissionKey:key},application:app,req:{headers:{}},res:{setHeader:(k,v)=>headers[k]=v,end:s=>body=JSON.parse(s)}});
    assert.equal(headers['Cache-Control'],'no-store');assert.equal(body.response.status,'tidak_hadir');
  }));

test('guest links use stable names, distinguish duplicate names and keep old tokens working', () =>
  setup(async ({ app, repo }) => {
    const first=await app.addGuest(user,id,{name:'Ahmad'});
    const second=await app.addGuest(user,id,{name:'Ahmad'});
    assert.equal(first.slug,'ahmad');assert.equal(second.slug,'ahmad-2');
    await app.publish(user,id);
    assert.equal((await app.guest('undangan-'+id,'ahmad')).id,first.id);
    assert.equal((await app.guest('undangan-'+id,first.token)).id,first.id);
    assert.equal((await app.guest('undangan-'+id,'ahmad-2')).id,second.id);
    const state=await repo.load();delete state.data.guests[0].slug;
    await repo.commit(state.revision,state.data);
    assert.equal((await app.dashboard(user,id)).guests[0].slug,'ahmad');
    await app.manageRecord(user,'guests',first.id,'update',{name:'Ahmad Firdaus'});
    assert.equal((await app.dashboard(user,id)).guests[0].slug,'ahmad');
  }));
test('name links restore QR only with the matching browser receipt; guessing a name cannot retrieve QR', () =>
  setup(async ({ app, commerce }) => {
    commerce.state.entitlements[0].guestbook=true;
    await app.provision(user,id,content);await app.publish(user,id);
    const guest=await app.addGuest(user,id,{name:'Ahmad'});
    const submissionKey=randomUUID();
    const input={guestToken:guest.slug,submissionKey,status:'hadir',pax:1};
    const sent=await app.rsvp('undangan-'+id,input);
    assert.equal((await app.rsvpState('undangan-'+id,{guestToken:guest.slug,submissionKey})).ticket.token,sent.ticket.token);
    assert.equal(await app.rsvpState('undangan-'+id,{guestToken:guest.slug}),null);
    assert.equal(await app.rsvpState('undangan-'+id,{guestToken:guest.slug,submissionKey:randomUUID()}),null);
    await assert.rejects(()=>app.rsvp('undangan-'+id,{...input,submissionKey:randomUUID()}));
    assert.equal((await app.rsvpState('undangan-'+id,{guestToken:guest.token})).ticket.token,sent.ticket.token);
    assert.equal((await app.rsvp('undangan-'+id,input)).ticket.token,sent.ticket.token);
  }));

test('owners can customize guest links at creation and later; old links keep resolving', () =>
  setup(async ({app}) => {
    const g=await app.addGuest(user,id,{name:'Ahmad',slug:'keluarga-pak-ahmad'});
    assert.equal(g.slug,'keluarga-pak-ahmad');await app.publish(user,id);
    await app.manageRecord(user,'guests',g.id,'update',{slug:'pak-ahmad'});
    for(const key of ['pak-ahmad','keluarga-pak-ahmad',g.token])
      assert.equal((await app.guest('undangan-'+id,key)).id,g.id);
    await app.manageRecord(user,'guests',g.id,'update',{slug:''});
    assert.equal((await app.dashboard(user,id)).guests[0].slug,'ahmad');
    await assert.rejects(()=>app.manageRecord(other,'guests',g.id,'update',{slug:'ambil-alih'}));
  }));
test('custom guest aliases reject duplicates, historical aliases, invalid paths and oversized values', () =>
  setup(async ({app}) => {
    const a=await app.addGuest(user,id,{name:'Ahmad',slug:'keluarga-ahmad'});
    const b=await app.addGuest(user,id,{name:'Dina'});
    await app.manageRecord(user,'guests',a.id,'update',{slug:'pak-ahmad'});
    for(const slug of ['pak-ahmad','keluarga-ahmad','../admin','nama/tamu','?to=ahmad','a'.repeat(61)])
      await assert.rejects(()=>app.manageRecord(user,'guests',b.id,'update',{slug}));
    await assert.rejects(()=>app.addGuest(user,id,{name:'Ahmad lain',slug:'pak-ahmad'}));
    assert.equal((await app.dashboard(user,id)).guests.length,2);
    assert.equal((await app.dashboard(user,id)).guests[1].slug,'dina');
  }));
