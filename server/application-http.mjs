/** Dedicated application boundary. Identity comes exclusively from the server session cookie. */
export async function handleApplication({ path, method, body, user, req, res, application: a }) {
  const send = (data) => res.end(JSON.stringify(data));
  if (path === "/app/admin/workspace" && method === "GET") {
    send(await a.workspace(user));
    return;
  }
  if (path === "/app/admin/workspace/save" && method === "POST") {
    send(await a.saveWorkspace(user, body));
    return;
  }
  if (path === "/app/admin/workspace/delete" && method === "POST") {
    send(await a.deleteWorkspace(user, body.id, body.expectedRevision));
    return;
  }
  const workspacePublic = path.match(/^\/app\/public\/workspace\/([a-zA-Z0-9_-]+)$/);
  if (workspacePublic && method === "GET") {
    send(await a.publicWorkspace(workspacePublic[1]));
    return;
  }
  const match = path.match(/^\/app\/public\/invitations\/([^/]+)(?:\/(guest|rsvp|rsvp-state|wishes))?$/);
  if (match) {
    const slug = decodeURIComponent(match[1]),
      action = match[2];
    if (method === "GET" && !action) {
      const { document, etag } = await a.public(slug);
      res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
      res.setHeader("ETag", etag);
      if (req.headers["if-none-match"] === etag) {
        res.statusCode = 304;
        res.end();
      } else send(document);
      return;
    }
    if (method === "GET" && action === "guest") {
      send(await a.guest(slug, new URL(req.url, "http://local").searchParams.get("token")));
      return;
    }
    if (method === "POST" && action === "rsvp") {
      send(await a.rsvp(slug, body));
      return;
    }
    if (method === "POST" && action === "rsvp-state") {
      res.setHeader("Cache-Control", "no-store");
      send(await a.rsvpState(slug, body));
      return;
    }
    if (method === "GET" && action === "wishes") {
      send(await a.wishes(slug));
      return;
    }
    if (method === "POST" && action === "wishes") {
      send(await a.wish(slug, body));
      return;
    }
  }
  if (method === "GET" && path === "/app/public/landing") {
    send(await a.publicLanding());
    return;
  }
  const receipt = path.match(/^\/app\/public\/tickets\/([a-f0-9-]+)$/);
  if (method === "GET" && receipt) {
    send(await a.receipt(receipt[1]));
    return;
  }
  if (method === "GET" && path === "/app/private/invitations") {
    send(await a.list(user));
    return;
  }
  const inv = path.match(
    /^\/app\/private\/invitations\/([a-f0-9-]+)(?:\/(provision|update|publish|guests|delete))?$/,
  );
  if (inv) {
    const [, id, action] = inv;
    if (method === "GET" && !action) {
      send(await a.dashboard(user, id));
      return;
    }
    if (method === "POST" && action === "delete") {
      send(await a.removeInvitation(user, id));
      return;
    }
    if (method === "POST" && action === "provision") {
      send(await a.provision(user, id, body.content));
      return;
    }
    if (method === "POST" && action === "update") {
      send(await a.update(user, id, body));
      return;
    }
    if (method === "POST" && action === "publish") {
      send(await a.publish(user, id, body.status));
      return;
    }
    if (method === "POST" && action === "guests") {
      send(await a.addGuest(user, id, body));
      return;
    }
  }
  const record = path.match(
    /^\/app\/private\/records\/(guests|rsvps|wishes)\/([a-f0-9-]+)\/(update|delete)$/,
  );
  if (record && method === "POST") {
    send(await a.manageRecord(user, record[1], record[2], record[3], body));
    return;
  }
  const check = path.match(/^\/app\/private\/check-in\/([a-f0-9-]+)$/);
  if (check && ["GET", "POST"].includes(method)) {
    send(await a.checkIn(user, check[1], method === "POST"));
    return;
  }
  if (path === "/app/admin/landing" && method === "POST") {
    send(await a.landing(user, body));
    return;
  }
  throw Object.assign(Error("Endpoint aplikasi tidak ditemukan."), { status: 404 });
}
