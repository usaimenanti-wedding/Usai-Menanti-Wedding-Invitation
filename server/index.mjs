import { createServer } from "node:http";
import { Readable } from "node:stream";
import { createRuntime } from "./runtime.mjs";
import { createRateLimiter } from "./rate-limit.mjs";
import { createApiHandler } from "./http-handler.mjs";
const runtime = await createRuntime(process.env);
const limiter = createRateLimiter();
let queue = Promise.resolve();
const server = createServer((req, res) => {
  const work = async () => {
    try {
      const current =
        process.env.COMMERCE_REPOSITORY === "supabase" ? await createRuntime(process.env) : runtime;
      const handle = createApiHandler(current, limiter);
      const request = new Request(new URL(req.url, runtime.commerce.origin), {
        method: req.method,
        headers: req.headers,
        ...(!["GET", "HEAD"].includes(req.method)
          ? { body: Readable.toWeb(req), duplex: "half" }
          : {}),
      });
      const response = await handle(request, { ip: req.socket.remoteAddress });
      res.statusCode = response.status;
      for (const [k, v] of response.headers) res.setHeader(k, v);
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      res.statusCode = 503;
      res.end('{"error":"Layanan belum tersedia."}');
    }
  };
  queue = queue.then(work, work);
});
server.listen(Number(process.env.COMMERCE_PORT || 8788), "127.0.0.1", () =>
  console.log("Commerce API ready (loopback), mode: " + runtime.commerce.mode),
);
