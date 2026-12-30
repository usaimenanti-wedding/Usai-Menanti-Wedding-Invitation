import { createContext, useContext } from "react";
import type { PinviteProps } from "./PinviteDelia";

export type DeliaChapter =
  | "cover"
  | "opening"
  | "quote"
  | "mempelai"
  | "story"
  | "event"
  | "dresscode"
  | "gallery"
  | "rsvp"
  | "wishes"
  | "gift"
  | "closing";
export type DeliaPhotoChapters = Record<DeliaChapter, string[]>;
export const DeliaPhotoContext = createContext<Partial<DeliaPhotoChapters>>({});

/** Uploaded media takes priority; older custom covers never acquire unrelated demo photos. */
export function resolveDeliaPhotoChapters(
  p: PinviteProps,
  data?: Partial<PinviteProps>,
): DeliaPhotoChapters {
  const uploaded = [data?.coverImage, data?.groomPhoto, data?.bridePhoto].filter(
    (src): src is string => !!src,
  );
  const images =
    data?.gallery !== undefined ? data.gallery : uploaded.length ? uploaded : p.gallery;
  const pool = images.length
    ? images
    : ([p.coverImage || p.groomPhoto || p.bridePhoto].filter(Boolean) as string[]);
  const at = (index: number) => pool[index % pool.length];
  const choose = (...indices: number[]) => [...new Set(indices.map(at).filter(Boolean))];
  return {
    cover: p.coverImage ? [p.coverImage] : choose(0),
    opening: choose(0),
    quote: choose(1),
    mempelai: choose(0),
    story: choose(1),
    event: choose(4),
    dresscode: choose(5),
    gallery: choose(1),
    rsvp: choose(0),
    wishes: choose(5),
    gift: choose(4),
    closing: choose(0),
    ...p.backgroundPhotos,
  };
}

export function DeliaPhotoBackdrop({
  chapter,
  priority = false,
}: {
  chapter: DeliaChapter;
  priority?: boolean;
}) {
  const chapters = useContext(DeliaPhotoContext);
  const photos = chapters[chapter]?.filter(Boolean).slice(0, 1) || [];
  if (!photos.length) return null;
  return (
    <div
      className={`pd-photo-backdrop pd-photo-${chapter}`}
      aria-hidden="true"
      data-photo-background={chapter}
    >
      {photos.map((src, index) => (
        <div className="pd-photo-cell" key={`${src}-${index}`}>
          <img
            src={src}
            alt=""
            loading={priority && index === 0 ? "eager" : "lazy"}
            fetchPriority={priority && index === 0 ? "high" : "auto"}
            decoding="async"
          />
        </div>
      ))}
    </div>
  );
}
