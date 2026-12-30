import { defaultSekarPendopoProps } from "@/builder/templates/SekarPendopo.data";
import { defaultHeningAntaraProps } from "@/builder/templates/HeningAntara.data";
import { weddingDatePatch } from "./weddingDate";
import { paletteOptions, paletteLockReason } from "./templatePersonalization";
import { resolveDeliaPhotoChapters } from "@/builder/templates/DeliaPhotos";
import { defaultTamanCeritaProps } from "@/builder/templates/TamanCerita";
import { defaultPremiumRomanceProps } from "@/builder/templates/PremiumRomanceInvitation";
import { defaultIvoryBotanicalProps } from "@/builder/templates/IvoryBotanicalInvitation";
import { defaultGardenProps } from "@/builder/templates/GardenInvitation";
import { defaultPassportProps } from "@/builder/templates/PassportInvitation";
import { defaultSelaProps } from "@/builder/templates/Sela";
import { defaultSatuTimProps } from "@/builder/templates/SatuTim";
import { defaultNewspaperProps, defaultNewspaperV16Props } from "@/builder/templates/NewspaperInvitation";
import { defaultJogloProps, defaultDianiPutihProps } from "@/builder/templates/ImportedHtmlInvitation";
import { defaultAdrianClaraProps } from "@/builder/templates/WeddingInvitation";
import { defaultUltraMewahNames } from "@/builder/templates/PinviteUltraMewah";
import { defaultPinviteIslamicModernProps } from "@/builder/templates/PinviteIslamicModern";
import { defaultPinviteMinimalModernProps } from "@/builder/templates/PinviteMinimalModern";
import { defaultPinviteJewelTonesProps } from "@/builder/templates/PinviteJewelTones";
import { defaultPinviteLumenProps } from "@/builder/templates/PinviteLumen";
import { defaultPinviteBotanicalProps } from "@/builder/templates/PinviteBotanical";
import { defaultPinviteCinematicProps } from "@/builder/templates/PinviteCinematic";
import { defaultHeritageProps } from "@/builder/templates/Heritage";
import { defaultIslamicLuxuryProps } from "@/builder/templates/IslamicLuxury";
import { isPinviteTemplate } from "@/builder/types";
import { defaultPinviteMinimalisProps } from "@/builder/templates/PinviteMinimalis";
import { defaultPinviteDianiCinematicProps } from "@/builder/templates/PinviteDianiCinematic";
import { defaultAyuDimasProps } from "@/builder/templates/AyuDimas";
import type { ElementNode, PageDoc } from "@/builder/types";
import { defaultPinviteProps } from "@/builder/templates/PinviteDelia";

/** Pinvite Delia keeps all content in props.data; sections shown to users. */
const PINVITE_SECTIONS: { title: string; keys: string[] }[] = [
  { title: "Cover", keys: ["coverImage", "coverPortraitImage", "coverVideo", "sideImage", "sideImages", "quoteImage", "heroImage", "heroPortraitImage", "heroBgImage", "heroImages"] },
  { title: "Mempelai", keys: ["groom", "bride", "groomFull", "brideFull", "groomParents", "brideParents", "groomIg", "brideIg", "groomPhoto", "bridePhoto"] },
  { title: "Tanggal", keys: ["dateLong", "dateShort", "year", "targetDate"] },
  { title: "Ayat", keys: ["ayat", "ayatArab", "ayatRef", "intro", "opening"] },
  { title: "Kisah perjalanan", keys: ["stories", "storyPhotos"] },
  { title: "Akad nikah", keys: ["akad"] },
  { title: "Resepsi", keys: ["resepsi"] },
  { title: "Galeri foto", keys: ["gallery", "galleryVideo", "galleryVideoPoster"] },
  { title: "Kutipan", keys: ["quote", "storyQuote", "saveTheDateQuote", "galleryQuote"] },
  { title: "Amplop digital", keys: ["accounts", "giftAddress", "giftName", "giftWhatsApp", "giftRegistry", "qris", "qrisImage"] },
  { title: "Informasi tamu", keys: ["info", "turutMengundang", "dresscodeColors", "monogram", "giftNote", "akadEnd", "resepsiStart", "resepsiEnd"] },
  { title: "Fitur tambahan", keys: ["calendarUrl", "photoboothUrl", "liveStream", "galleryVideoUrl"] },
  { title: "Penutup", keys: ["closingText", "closingPhoto", "closingPrayer", "doa"] },
  { title: "Musik latar", keys: ["musicSrc", "musicTitle"] },
];
const PINVITE_KINDS: Record<string, FieldKind> = { heroImage: "image", coverPortraitImage: "image", heroPortraitImage: "image", heroPhoto: "image", coverVideo: "video", qris: "image", qrisImage: "image", closingPhoto: "image", heroBgImage: "image", galleryVideoPoster: "image", galleryVideoUrl: "video", quoteImage: "image", musicSrc: "audio", coverImage: "image", sideImage: "image", groomPhoto: "image", bridePhoto: "image" };

function mergeTemplateData(defaults:Record<string,any>,data:Record<string,any>={}) {
  return {...defaults,...data,...(defaults.akad?{akad:{...defaults.akad,...data.akad}}:{}),...(defaults.resepsi?{resepsi:{...defaults.resepsi,...data.resepsi}}:{})};
}

function pinviteData(el: ElementNode): Record<string, any> {
  if (el.type === "template-sekar-pendopo") return mergeTemplateData(defaultSekarPendopoProps,el.props.data);
  if (el.type === "template-hening-antara") return mergeTemplateData(defaultHeningAntaraProps,el.props.data);
  if (el.type === "template-ivory-botanical") return mergeTemplateData(defaultIvoryBotanicalProps,el.props.data);
  if (el.type === "template-premium-romance") return mergeTemplateData(defaultPremiumRomanceProps,el.props.data);
  if (el.type === "template-taman-cerita") return mergeTemplateData(defaultTamanCeritaProps,el.props.data);
  if (el.type === "template-garden") return mergeTemplateData(defaultGardenProps,el.props.data);
  if (el.type === "template-sela") return mergeTemplateData(defaultSelaProps,el.props.data);
  if (el.type === "template-satu-tim") return mergeTemplateData(defaultSatuTimProps,el.props.data);
  if (el.type === "template-paspor-dua-hati") return mergeTemplateData(defaultPassportProps,el.props.data);
  if (el.type === "template-surat-kabar-v16") return mergeTemplateData(defaultNewspaperV16Props,el.props.data);
  if (el.type === "template-warta-dua-hati") return mergeTemplateData(defaultNewspaperProps,el.props.data);
  if (el.type === "template-pinvite-joglo") return mergeTemplateData(defaultJogloProps,el.props.data);
  if (el.type === "template-pinvite-diani-putih") return mergeTemplateData(defaultDianiPutihProps,el.props.data);
  if (el.type === "template-pinvite-adrian-clara") {
    const data = el.props.data || {};
    return {
      ...defaultAdrianClaraProps, ...data,
      akad: { ...defaultAdrianClaraProps.akad, ...data.akad },
      resepsi: { ...defaultAdrianClaraProps.resepsi, ...data.resepsi },
    };
  }
  if (el.type === "template-pinvite-ultra-mewah") return mergeTemplateData(defaultUltraMewahNames,el.props.data);
  const variants: Partial<Record<ElementNode["type"], typeof defaultPinviteProps | typeof defaultPinviteBotanicalProps | typeof defaultPinviteCinematicProps | typeof defaultHeritageProps | typeof defaultIslamicLuxuryProps | typeof defaultPinviteIslamicModernProps | typeof defaultPinviteMinimalModernProps | typeof defaultPinviteJewelTonesProps>> = {
    "template-pinvite-islamic-modern": defaultPinviteIslamicModernProps,
    "template-pinvite-minimal-modern": defaultPinviteMinimalModernProps,
    "template-pinvite-jewel-tones": defaultPinviteJewelTonesProps,
    "template-pinvite-lumen": defaultPinviteLumenProps,
    "template-pinvite-botanical": defaultPinviteBotanicalProps,
    "template-pinvite-cinematic": defaultPinviteCinematicProps,
    "template-heritage": defaultHeritageProps,
    "template-pinvite-heritage": defaultHeritageProps,
    "template-islamic-luxury": defaultIslamicLuxuryProps,
    "template-pinvite-islamic-luxury": defaultIslamicLuxuryProps,
  };
  const defaults = variants[el.type] ?? (el.type === "template-pinvite-minimalis" ? defaultPinviteMinimalisProps : el.type === "template-pinvite-diani-cinematic" ? defaultPinviteDianiCinematicProps : (el.type === "template-ayu-dimas" || el.type === "template-pinvite-diani") ? defaultAyuDimasProps : defaultPinviteProps);
  const data = el.props?.data || {};
  return {...defaults, ...data, akad: {...defaults.akad, ...data.akad}, resepsi: {...defaults.resepsi, ...data.resepsi}};
}


/**
 * Simple-editor field model: users may only change text and media values that
 * already exist in the template. Layout, style, position and structure stay locked.
 */
export type FieldKind = "text" | "textarea" | "image" | "video" | "audio" | "url" | "select" | "datetime";

export interface ContentField {
  key: string; // unique id: elementId + path
  elementId: string;
  path: (string | number)[];
  label: string;
  kind: FieldKind;
  value: string;
  displayValue?: string;
  timeZone?: string;
  options?: { value: string; label: string }[];
}

export interface ContentGroup {
  id: string;
  title: string;
  description?: string;
  fields: ContentField[];
}

const LABELS: Record<string, string> = {
  coverImage: "Foto sampul utama", coverPortraitImage: "Foto sampul ponsel", heroImage: "Foto pembuka", heroPortraitImage: "Foto pembuka ponsel", heroBgImage: "Foto latar pembuka", sideImage: "Foto pendamping / ponsel", quoteImage: "Foto latar kutipan", groomFull: "Nama lengkap mempelai pria", brideFull: "Nama lengkap mempelai wanita",
  storyQuote: "Kutipan perjalanan", saveTheDateQuote: "Kutipan acara", galleryQuote: "Kutipan galeri",
  text: "Teks", title: "Judul", tagline: "Tagline", groom: "Nama mempelai pria", bride: "Nama mempelai wanita",
  date: "Tanggal", time: "Waktu", venue: "Tempat", mapsUrl: "Tautan Google Maps", embedUrl: "Tautan embed peta",
  image: "Foto", src: "Berkas", poster: "Gambar sampul video", groomName: "Nama mempelai pria",
  groomParents: "Orang tua mempelai pria", groomPhoto: "Foto mempelai pria", brideName: "Nama mempelai wanita",
  brideParents: "Orang tua mempelai wanita", bridePhoto: "Foto mempelai wanita", bank: "Bank",
  number: "Nomor rekening", name: "Atas nama", bgImage: "Foto latar", alt: "Keterangan foto",
};

const GROUP_TITLES: Partial<Record<ElementNode["type"], string>> = {
  heading: "Judul", paragraph: "Paragraf", button: "Tombol", image: "Foto", gallery: "Galeri foto",
  video: "Video", "audio-bg": "Musik latar", "hero-couple": "Sampul", "profil-mempelai": "Profil mempelai",
  "event-akad": "Akad nikah", "event-resepsi": "Resepsi", "story-timeline": "Kisah perjalanan",
  "wedding-gift": "Amplop digital", maps: "Peta lokasi", "love-story": "Kisah cinta", doa: "Doa",
  frame: "Halaman", "template-pinvite": "Isi undangan", countdown: "Hitung mundur",
};

/** Keys whose values are design/config (never user-editable). */
const SKIP = /^(id|tag|color|colors?|font|fontFamily|align|variant|style|class|className|width|height|columns|offset.*|rotate|opacity|flip|bgColor|bgFit|overflow|border.*|shadow|fullpage|autoplay|loop|muted|controls|newTab|icon|logo|theme|layout|anim.*|duration|delay|z|x|y)$/i;
const MEDIA_KEY = /(image|img|photo|foto|picture|avatar|cover|bg|background|poster|thumb|src|video|audio|music|song)/i;

function kindFor(key: string, value: string, type: ElementNode["type"]): FieldKind {
  const k = key.toLowerCase();
  if (type === "video" && k === "src") return "video";
  if (type === "audio-bg" && k === "src") return "audio";
  if (/video/.test(k) || /\.(mp4|webm|mov)(\?|$)/i.test(value)) return "video";
  if (/(audio|music|song)/.test(k) || /\.(mp3|ogg|wav|m4a)(\?|$)/i.test(value)) return "audio";
  if (MEDIA_KEY.test(k)) return "image";
  if (/(url|link|href|maps)/.test(k)) return "url";
  return value.length > 80 || k === "text" || k.endsWith("quote") ? "textarea" : "text";
}

function labelFor(path: (string | number)[]): string {
  const parts = path.filter((p) => p !== "data");
  const last = String(parts[parts.length - 1]);
  const idx = parts.find((p) => typeof p === "number");
  const base = LABELS[last] ?? last.replace(/([A-Z])/g, " $1").replace(/[_-]/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  return typeof idx === "number" ? `${base} #${idx + 1}` : base;
}

function walk(
  value: unknown,
  path: (string | number)[],
  el: ElementNode,
  out: ContentField[],
) {
  if (typeof value === "string") {
    const key = String([...path].reverse().find((p) => typeof p === "string") ?? "");
    if (SKIP.test(key)) return;
    if (/^#|^rgb|^hsl/.test(value)) return;
    const kind = key === "src" && path.includes("galleryVideo") ? "video"
      : (key === "src" && path.includes("gallery")) || (typeof path.at(-1) === "number" && (el.type === "gallery" || path.includes("heroImages") || path.includes("sideImages") || path.includes("backgroundPhotos"))) ? "image"
      : kindFor(key, value, el.type);
    // Media slots may be empty; text slots only when they carry content.
    if (!value && !(el.type === "template-pinvite-lumen" && /^(quote|storyQuote|saveTheDateQuote|galleryQuote)$/.test(key)) && kind !== "image" && kind !== "video" && kind !== "audio" && !path.includes("accounts") && key !== "mapsUrl") return;
    out.push({ key: `${el.id}:${path.join(".")}`, elementId: el.id, path, label: labelFor(path), kind, value });
    return;
  }
  if (Array.isArray(value)) value.forEach((v, i) => walk(v, [...path, i], el, out));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) walk(v, [...path, k], el, out);
  }
}

const NOT_EDITABLE: ElementNode["type"][] = ["decoration", "divider", "spacer", "rsvp", "guestbook", "section", "guest-name"];

export function extractGroups(page: PageDoc): ContentGroup[] {
  const groups: ContentGroup[] = [];
  const visit = (nodes: ElementNode[]) => {
    for (const el of nodes) {
      if (!NOT_EDITABLE.includes(el.type)) {
        const fields: ContentField[] = [];
        if (isPinviteTemplate(el.type)) {
          const data = pinviteData(el);
          const options = paletteOptions(el.type);
          const reason = paletteLockReason(el.type);
          if (options.length || reason) groups.push({ id: `${el.id}:palette`, title: "Palet warna", description: reason ?? "Pilihan warna terkurasi untuk aksen undangan. Susunan, tipografi, dan foto tetap terjaga.", fields: options.length ? [{key:`${el.id}:data.palette`,elementId:el.id,path:["data","palette"],label:"Nuansa warna",kind:"select",value:data.palette ?? "original",options}] : [] });
          if (el.type === "template-pinvite") {
            const chapters=resolveDeliaPhotoChapters(data as any,el.props.data);
            groups.push({id:`${el.id}:backgrounds`,title:"Foto latar setiap bagian",fields:Object.entries(chapters).map(([chapter,photos])=>({key:`${el.id}:data.backgroundPhotos.${chapter}.0`,elementId:el.id,path:["data","backgroundPhotos",chapter,0],label:`Foto latar · ${chapter}`,kind:"image",value:photos[0] ?? ""}))});
          }
          const sections = el.type === "template-paspor-dua-hati" ? [
 {title:"Sampul paspor",keys:["paper","negara","kodeSeri","visaJenis","visaKet"]},
 {title:"Mempelai",keys:["groom","bride","groomFull","brideFull","groomParents","brideParents","groomPhoto","bridePhoto"]},
 {title:"Tanggal dan lokasi",keys:["dayName","dateLong","targetDate","tempat","alamat","akad","resepsi","calendarUrl","rundown"]},
 {title:"Ayat",keys:["ayat","ayatRef"]},
 {title:"Ketentuan",keys:["dressNote","dresscode","faq"]},
 {title:"Galeri",keys:["gallery","captionMode"]},
 {title:"Hadiah",keys:["accounts","giftAddress"]},
 {title:"Musik dan penutup",keys:["musicSrc","tutup"]}
 ] : ["template-warta-dua-hati", "template-surat-kabar-v16"].includes(el.type)
            ? [
                { title: "Cover", keys: ["paper", "motto", "headline", "kicker", "byline", "heroPhoto", "heroCaption", "deck", "lede"] },
                { title: "Mempelai", keys: ["bride", "groom", "brideFull", "groomFull", "brideParents", "groomParents", "bridePhoto", "groomPhoto", "brideIg", "groomIg"] },
                { title: "Tanggal", keys: ["dayName", "dateLong", "targetDate", "calendarUrl"] },
                { title: "Ayat", keys: ["ayat", "ayatRef"] },
                { title: "Kisah perjalanan", keys: ["kisah", "stories", "pullQuote", "interview"] },
                { title: "Rubrik redaksi", keys: ["ticker", "tajukJudul", "tajuk", "pojok", "ralat", "stats"] },
                { title: "Acara", keys: ["akad", "resepsi", "rundown", "dresscode", "dressNote", "faq"] },
                { title: "Galeri", keys: ["gallery", "captionMode"] },
                { title: "Amplop digital", keys: ["accounts", "giftName", "giftAddress", "giftWhatsApp"] },
                { title: "Musik latar", keys: ["musicSrc"] },
              ]
            : el.type === "template-pinvite-adrian-clara"
              ? [
                  { title: "Cover dan foto", keys: ["coverImage", "heroBgImage", "quoteImage"] },
                  { title: "Mempelai", keys: ["bride", "groom", "brideFull", "groomFull", "brideParents", "groomParents", "bridePhoto", "groomPhoto"] },
                  { title: "Tanggal", keys: ["dateLong", "targetDate"] },
                  { title: "Kisah perjalanan", keys: ["stories", "storyPhotos"] },
                  { title: "Akad nikah", keys: ["akad"] },
                  { title: "Resepsi", keys: ["resepsi"] },
                  { title: "Galeri", keys: ["gallery"] },
                  { title: "Kutipan", keys: ["quote", "saveTheDateQuote", "galleryQuote"] },
                  { title: "Penutup", keys: ["closingText", "brand"] },
                  { title: "Musik", keys: ["musicSrc", "musicTitle"] },
                ]
            : el.type === "template-pinvite-joglo" || el.type === "template-pinvite-diani-putih"
              ? [...PINVITE_SECTIONS, { title: "Teks tambahan", keys: ["monogram", "bismillah", "salam", "turutMengundang", "info", "t"] }]
              : PINVITE_SECTIONS;
          for (const sec of sections) {
            const out: ContentField[] = [];
            for (const k of sec.keys) {
              if (!(k in data)) continue;
              if (sec.title === "Tanggal" && typeof data.targetDate === "string" && ["dateLong","dateShort","year"].includes(k)) continue;
              const v = data[k] ?? "";
              if (k === "targetDate") {
                out.push({key:`${el.id}:data.targetDate`,elementId:el.id,path:["data","targetDate"],label:"Tanggal dan waktu",kind:"datetime",value:String(v),displayValue:data.dateLong,timeZone:data.timeZone});
              } else if (PINVITE_KINDS[k]) {
                out.push({ key: `${el.id}:data.${k}`, elementId: el.id, path: ["data", k], label: labelFor(["data", k]), kind: PINVITE_KINDS[k], value: String(v) });
              } else if ((k === "gallery" || k === "storyPhotos") && Array.isArray(v) && v.every((item) => typeof item === "string")) {
                (v as string[]).forEach((url, i) => out.push({ key: `${el.id}:data.${k}.${i}`, elementId: el.id, path: ["data", k, i], label: `${k === "storyPhotos" ? "Foto bab" : "Foto"} #${i + 1}`, kind: "image", value: url }));
              } else if (typeof v === "string") {
                out.push({ key: `${el.id}:data.${k}`, elementId: el.id, path: ["data", k], label: labelFor(["data", k]), kind: v.length > 80 || /Parents|ayat|quote|Address/.test(k) ? "textarea" : "text", value: v });
              } else {
                walk(v, ["data", k], el, out);
              }
            }
            if (out.length) groups.push({ id: `${el.id}:${sec.title}`, title: sec.title, fields: out });
          }
          continue;
        } else if (el.type === "countdown") {
          // date handled separately as text value
          if (typeof el.props.targetDate === "string")
            fields.push({ key: `${el.id}:targetDate`, elementId: el.id, path: ["targetDate"], label: "Tanggal & jam acara", kind: "text", value: el.props.targetDate });
        } else {
          walk(el.props, [], el, fields);
        }
        if (el.type === "frame") {
          // only background photo of a page
          const bg = fields.filter((f) => f.path[0] === "bgImage" && f.value);
          if (bg.length) groups.push({ id: el.id, title: GROUP_TITLES.frame ?? "Halaman", fields: bg });
        } else if (fields.length) {
          groups.push({ id: el.id, title: GROUP_TITLES[el.type] ?? el.type, fields });
        }
      }
      if (el.children?.length) visit(el.children);
    }
  };
  visit(page.elements);
  return groups;
}

function setIn(obj: any, path: (string | number)[], value: string): any {
  if (!path.length) return value;
  const [head, ...rest] = path;
  const clone = Array.isArray(obj) || (obj == null && typeof head === "number") ? [...(obj ?? [])] : { ...(obj ?? {}) };
  clone[head as any] = setIn(obj?.[head as any], rest, value);
  return clone;
}

/** Returns a new page with exactly one content value changed. */
export function applyField(page: PageDoc, elementId: string, path: (string | number)[], value: string, options?: {timeZone?:string}): PageDoc {
  const field=extractGroups(page).flatMap(group=>group.fields).find(f=>f.elementId===elementId && JSON.stringify(f.path)===JSON.stringify(path));
  if (!field || path.some(p=>["__proto__","constructor","prototype"].includes(String(p)))) throw new Error("Isian tidak diizinkan.");
  if (field.options && !field.options.some(option=>option.value===value)) throw new Error("Palet tidak tersedia.");
  const map = (nodes: ElementNode[]): ElementNode[] =>
    nodes.map((el) => {
      if (el.id === elementId) {
        const base = isPinviteTemplate(el.type) ? { ...el.props, data: { ...el.props.data } } : el.props;
        // Preserve sibling array/object values without freezing every demo default into a customer document.
        if (isPinviteTemplate(el.type) && path[0]==="data" && path.length>2) base.data[path[1]]=pinviteData(el)[path[1]];
        let props=setIn(base,path,value);
        if(isPinviteTemplate(el.type) && path.join(".")==="data.targetDate") props={...props,data:{...props.data,...weddingDatePatch(value,pinviteData(el),options?.timeZone)}};
        if (isPinviteTemplate(el.type) && path.length===2) {
          const key=String(path[1]);
          const defaults=pinviteData({...el,props:{...el.props,data:{}}});
          const linked:Record<string,string>={coverImage:"coverPortraitImage",heroImage:"heroPortraitImage",groom:"groomFull",bride:"brideFull"};
          const target=linked[key];
          if (target && target in defaults && (!el.props.data?.[target] || el.props.data[target]===defaults[target] || el.props.data[target]===el.props.data[key])) props=setIn(props,["data",target],value);
        }
        return { ...el, props };
      }
      if (el.children?.length) return { ...el, children: map(el.children) };
      return el;
    });
  return { ...page, elements: map(page.elements), updatedAt: Date.now() };
}
