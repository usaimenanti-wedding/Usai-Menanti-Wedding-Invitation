import { nanoid } from "nanoid";
import { ELEMENT_REGISTRY } from "./registry";
import type { ElementNode, ElementType } from "./types";
import { withGuestCover } from "@/lib/kb/guestCover";

function make(
  type: ElementType,
  propsOverride: Record<string, any> = {},
  styleOverride = {},
  advancedOverride: Partial<ElementNode["advanced"]> = {},
  extras: Partial<ElementNode> = {},
): ElementNode {
  const def = ELEMENT_REGISTRY[type];
  return {
    id: nanoid(8),
    type,
    props: { ...def.defaultProps(), ...propsOverride },
    style: { ...def.defaultStyle(), ...styleOverride },
    advanced: { animation: "fade-up", duration: "normal", delay: 0, ...advancedOverride },
    ...extras,
  };
}

function child(
  type: ElementType,
  pos: { x: number; y: number; w: number; h?: number; z?: number; rotate?: number },
  propsOverride: Record<string, any> = {},
  styleOverride: Record<string, any> = {},
  advancedOverride: Partial<ElementNode["advanced"]> = {},
): ElementNode {
  const node = make(type, propsOverride, styleOverride, advancedOverride);
  node.pos = {
    x: pos.x,
    y: pos.y,
    w: pos.w,
    h: pos.h ?? 0,
    z: pos.z ?? 2,
    rotate: pos.rotate ?? 0,
  };
  return node;
}

export interface TemplateDef {
  id: string;
  name: string;
  category:
    | "Elegant"
    | "Luxury"
    | "Modern"
    | "Islamic"
    | "Cinematic"
    | "Minimalis"
    | "Botanical"
    | "Heritage"
    | "Islamic Luxury"
    | "Editorial";
  cover: string;
  build: () => ElementNode[];
}

const TEMPLATE_DEFINITIONS: TemplateDef[] = [
  { id: "sekar-pendopo", name: "Sekar Pendopo", category: "Heritage", cover: "/template-thumbnails/sekar-pendopo-v1.svg", build: () => [make("template-sekar-pendopo", { data: {} }, { paddingX: 0, paddingY: 0 }, { animation: "none" })] },
  { id: "hening-antara", name: "Hening di Antara", category: "Cinematic", cover: "/template-thumbnails/hening-di-antara-v2.svg", build: () => [make("template-hening-antara", { data: {} }, { paddingX: 0, paddingY: 0 }, { animation: "none" })] },
  {
    id: "mekar-cerita-gratis",
    name: "Mekar Cerita — Sample",
    category: "Botanical",
    cover: "/template-thumbnails/mekar-cerita-gratis-v1.svg",
    build: () => [
      make(
        "template-taman-cerita",
        { data: {} },
        { paddingX: 0, paddingY: 0 },
        { animation: "none" },
      ),
    ],
  },
  {
    id: "taman-cerita",
    name: "Mekar Cerita",
    category: "Botanical",
    cover: "/template-thumbnails/mekar-cerita-v2.svg",
    build: () => [
      make(
        "template-taman-cerita",
        { data: {} },
        { paddingX: 0, paddingY: 0 },
        { animation: "none" },
      ),
    ],
  },
  {
    id: "pinvite-joglo",
    name: "Janji Joglo",
    category: "Heritage",
    cover: "/template-thumbnails/janji-joglo-v1.svg",
    build: () => [
      make(
        "template-pinvite-joglo",
        { data: {} },
        { paddingX: 0, paddingY: 0 },
        { animation: "none" },
      ),
    ],
  },
  {
    id: "sela",
    name: "Sela Monokrom",
    category: "Editorial",
    cover: "/template-thumbnails/sela-monokrom-v1.svg",
    build: () => [
      make("template-sela", { data: {} }, { paddingX: 0, paddingY: 0 }, { animation: "none" }),
    ],
  },
  {
    id: "satu-tim",
    name: "Janji Satu Tim",
    category: "Cinematic",
    cover: "/template-thumbnails/janji-satu-tim-v1.svg",
    build: () => [
      make("template-satu-tim", { data: {} }, { paddingX: 0, paddingY: 0 }, { animation: "none" }),
    ],
  },
  {
    id: "pinvite-adrian-clara",
    name: "Rona Ivory",
    category: "Editorial",
    cover: "/template-thumbnails/rona-ivory-v1.svg",
    build: () => [
      make(
        "template-pinvite-adrian-clara",
        { data: {} },
        { paddingX: 0, paddingY: 0 },
        { animation: "none" },
      ),
    ],
  },
  {
    id: "pinvite-ultra-mewah",
    name: "Laras Abadi",
    category: "Luxury",
    cover: "/template-thumbnails/laras-abadi-v1.svg",
    build: () => [
      make(
        "template-pinvite-ultra-mewah",
        { data: {} },
        { paddingX: 0, paddingY: 0 },
        { animation: "none" },
      ),
    ],
  },
  {
    id: "pinvite-botanical",
    name: "Rimbun Kasih",
    category: "Botanical",
    cover: "/template-thumbnails/rimbun-kasih-v1.svg",
    build: () => [
      make(
        "template-pinvite-botanical",
        { data: {} },
        { paddingX: 0, paddingY: 0 },
        { animation: "none" },
      ),
    ],
  },
  {
    id: "pinvite-cinematic",
    name: "Senja Sinema",
    category: "Cinematic",
    cover: "/template-thumbnails/senja-sinema-v1.svg",
    build: () => [
      make(
        "template-pinvite-cinematic",
        { data: {} },
        { paddingX: 0, paddingY: 0 },
        { animation: "none" },
      ),
    ],
  },
  {
    id: "heritage",
    name: "Pusaka Cinta",
    category: "Heritage",
    cover: "/template-thumbnails/pusaka-cinta-v1.svg",
    build: () => [
      make("template-heritage", { data: {} }, { paddingX: 0, paddingY: 0 }, { animation: "none" }),
    ],
  },
  {
    id: "islamic-luxury",
    name: "Sakinah Melayu",
    category: "Islamic Luxury",
    cover: "/template-thumbnails/sakinah-melayu-v1.svg",
    build: () => [
      make(
        "template-islamic-luxury",
        { data: {} },
        { paddingX: 0, paddingY: 0 },
        { animation: "none" },
      ),
    ],
  },

  {
    id: "pinvite-minimalis",
    name: "Ruang Berdua",
    category: "Minimalis",
    cover: "/template-thumbnails/ruang-berdua-v1.svg",
    build: () => [
      make(
        "template-pinvite-minimalis",
        { data: {} },
        { paddingX: 0, paddingY: 0 },
        { animation: "none" },
      ),
    ],
  },
  {
    id: "pinvite-delia",
    name: "Bingkai Rasa",
    category: "Cinematic",
    cover: "/template-thumbnails/bingkai-rasa-v1.svg",
    build: () => [
      make("template-pinvite", { data: {} }, { paddingX: 0, paddingY: 0 }, { animation: "none" }),
    ],
  },
  {
    id: "ayu-dimas",
    name: "Cahaya Janji",
    category: "Cinematic",
    cover: "/template-thumbnails/cahaya-janji-v1.svg",
    build: () => [
      make("template-ayu-dimas", { data: {} }, { paddingX: 0, paddingY: 0 }, { animation: "none" }),
    ],
  },
];

export const TEMPLATES: TemplateDef[] = TEMPLATE_DEFINITIONS.map((template) => ({
  ...template,
  build: () =>
    withGuestCover({
      id: template.id,
      slug: template.id,
      title: template.name,
      elements: template.build(),
      published: false,
      updatedAt: 0,
    }).elements,
}));
