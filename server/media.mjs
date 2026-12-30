import { randomUUID } from "node:crypto";
import {
  S3Client,
  PutObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
const fail = (message, status = 400) => {
  throw Object.assign(Error(message), { status });
};
export const MEDIA_TYPES = {
  "image/jpeg": ["jpg", 8],
  "image/png": ["png", 8],
  "image/webp": ["webp", 8],
  "image/gif": ["gif", 8],
  "audio/mpeg": ["mp3", 50],
  "audio/mp4": ["m4a", 50],
  "audio/ogg": ["ogg", 50],
  "audio/wav": ["wav", 50],
  "video/mp4": ["mp4", 100],
  "video/webm": ["webm", 100],
};
export function validateMedia({ type, size }) {
  const rule = MEDIA_TYPES[type];
  if (!rule)
    fail(
      "Format media tidak didukung. Gunakan JPG, PNG, WebP, GIF, MP3, M4A, OGG, WAV, MP4 atau WebM.",
    );
  if (!Number.isSafeInteger(size) || size < 1 || size > rule[1] * 1024 * 1024)
    fail(`Ukuran maksimum ${rule[1]} MB.`, 413);
  return rule[0];
}
export class MediaService {
  constructor(application, env = process.env, dependencies = {}) {
    this.a = application;
    this.bucket = env.R2_BUCKET;
    this.base = env.R2_PUBLIC_BASE_URL?.replace(/\/$/, "");
    this.ready = Boolean(
      env.R2_ACCOUNT_ID &&
      env.R2_ACCESS_KEY_ID &&
      env.R2_SECRET_ACCESS_KEY &&
      this.bucket &&
      this.base?.startsWith("https://"),
    );
    this.client =
      dependencies.client ||
      (this.ready
        ? new S3Client({
            region: "auto",
            requestChecksumCalculation: "WHEN_REQUIRED",
            responseChecksumValidation: "WHEN_REQUIRED",
            endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
            credentials: {
              accessKeyId: env.R2_ACCESS_KEY_ID,
              secretAccessKey: env.R2_SECRET_ACCESS_KEY,
            },
          })
        : null);
    this.sign = dependencies.sign || getSignedUrl;
  }
  async authorize(user, invitationId) {
    if (!user) fail("Silakan masuk dengan akun server.", 401);
    if (invitationId) {
      this.a.grant(user, invitationId);
      await this.a.dashboard(user, invitationId);
    } else this.a.admin(user);
  }
  async prepare(user, input) {
    await this.authorize(user, input.invitationId);
    const ext = validateMedia(input);
    if (!this.ready) fail("Cloudflare R2 belum dikonfigurasi pada server.", 503);
    return this.a.mutate(async (s) => {
      s.media ||= [];
      const own = s.media.filter((m) => m.ownerId === user.id);
      // Pending reservations also consume quota; no unbounded presigned uploads.
      if (own.reduce((n, m) => n + m.size, 0) + input.size > 1024 ** 3 || own.length >= 200)
        fail("Kuota media akun tercapai. Hubungi admin.", 413);
      const id = randomUUID(),
        key = `media/${user.id}/${id}.${ext}`;
      const row = {
        id,
        key,
        ownerId: user.id,
        invitationId: input.invitationId || null,
        name: String(input.name || "media").slice(0, 180),
        type: input.type,
        size: input.size,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      const uploadUrl = await this.sign(
        this.client,
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          ContentType: row.type,
          ContentLength: row.size,
        }),
        { expiresIn: 120, signableHeaders: new Set(["content-type", "content-length"]) },
      );
      s.media.push(row);
      return { id, uploadUrl, type: row.type };
    });
  }
  async complete(user, id) {
    if (!user) fail("Silakan masuk.", 401);
    if (!this.ready) fail("Cloudflare R2 belum dikonfigurasi.", 503);
    return this.a.mutate(async (s) => {
      const row = s.media?.find((m) => m.id === id && m.ownerId === user.id);
      if (!row) fail("Media tidak ditemukan.", 404);
      await this.authorize(user, row.invitationId);
      if (row.status !== "ready") {
        let head;
        try {
          head = await this.client.send(
            new HeadObjectCommand({ Bucket: this.bucket, Key: row.key }),
          );
        } catch {
          fail("Upload belum selesai. Coba unggah kembali.", 409);
        }
        if (head.ContentLength !== row.size || head.ContentType !== row.type) {
          await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: row.key }));
          fail("Ukuran atau tipe file tidak sesuai.", 400);
        }
        row.status = "ready";
      }
      return { ...row, url: `${this.base}/${row.key}` };
    });
  }
}
