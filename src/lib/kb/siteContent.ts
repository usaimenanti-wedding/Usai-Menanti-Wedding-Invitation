import { createContext, useContext } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { applicationApi } from "@/lib/data/application-api";
import { dataClient, demoStore } from "@/lib/data/client";

export interface LandingCatalogEntry {
  prices?: { template: number; guestbook: number };
  slug: string;
  name: string;
  category: string;
  cover: string;
  description: string;
  visible: boolean;
  featured: boolean;
}
export interface LandingContent {
  brand: { name: string; logo: string; logoLight: string };
  navigation: { templates: string; about: string; testimonials: string; login: string };
  appearance: { background: string; ink: string; accent: string };
  about: {
    eyebrow: string;
    title: string;
    description: string;
    button: string;
    image: string;
    caption: string;
    features: string[];
  };
  collection: {
    eyebrow: string;
    title: string;
    description: string;
    previewLabel: string;
    useLabel: string;
    bundleTitle: string;
    bundleDescription: string;
    bundleButton: string;
  };
  testimonials: {
    eyebrow: string;
    title: string;
    items: { name: string; text: string; rating: number }[];
  };
  cta: { title: string; highlight: string; description: string; button: string; image: string };
  footer: {
    description: string;
    navigationLabel: string;
    contactLabel: string;
    email: string;
    instagram: string;
    tiktok: string;
    copyright: string;
  };
  product: {
    couple: string;
    date: string;
    dateLong: string;
    caption: string;
    recipient: string;
    openLabel: string;
  };
  sectionOrder: ("about" | "templates" | "testimonials" | "cta")[];
  catalog: LandingCatalogEntry[];

  eyebrow: string;
  titleTop: string;
  titleBottom: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  heroImage: string;
  demoSlug: string;
  stats: { value: string; label: string }[];
  announcement: string;
  whatsapp: string;
  sections: {
    about: boolean;
    templates: boolean;
    pricing: boolean;
    testimonials: boolean;
    cta: boolean;
  };
}

export const DEFAULT_LANDING: LandingContent = {
  brand: { name: "Usai Menanti", logo: "", logoLight: "" },
  navigation: {
    templates: "Template",
    about: "Pengalaman",
    testimonials: "Testimoni",
    login: "Masuk",
  },
  appearance: { background: "#f7f3ea", ink: "#14120f", accent: "#b38e62" },
  about: {
    eyebrow: "Dari kalian, untuk tamu istimewa",
    title: "Indah saat dibuka.\nMudah saat digunakan.",
    description: "Satu tautan untuk cerita, detail acara, dan konfirmasi kehadiran.",
    button: "Jelajahi pengalaman undangan",
    image: "",
    caption: "Contoh tampilan undangan & dashboard",
    features: ["Nama tamu personal", "Detail acara", "Konfirmasi kehadiran"],
  },
  collection: {
    eyebrow: "Template pilihan",
    title: "Beragam Desain\nuntuk Setiap Cerita",
    description: "Pilih desain favoritmu — semua mudah dikustom dalam hitungan menit.",
    previewLabel: "Preview",
    useLabel: "Gunakan",
    bundleTitle: "Template + Guestbook QR · Rp125.000 total",
    bundleDescription:
      "Sudah termasuk template Rp99.000. Tamu yang memilih Hadir menerima QR-Code untuk check-in saat tiba di acara.",
    bundleButton: "Pilih template",
  },
  testimonials: {
    eyebrow: "Testimoni",
    title: "Apa kata mereka?",
    items: [
      {
        name: "Rania & Adit",
        text: "Desainnya mewah banget! Tamu kami semua kagum dengan tampilan undangannya.",
        rating: 5,
      },
      {
        name: "Nadia & Reza",
        text: "Praktis dan mudah dibagikan. Hemat waktu dan biaya cetak tanpa kompromi kualitas.",
        rating: 5,
      },
      {
        name: "Salma & Fikri",
        text: "Fitur RSVP sangat membantu mengelola tamu. Highly recommended!",
        rating: 5,
      },
      {
        name: "Dina & Iqbal",
        text: "Animasi dan musiknya membuat undangan kami terasa personal.",
        rating: 5,
      },
    ],
  },
  cta: {
    title: "Buat momen pernikahanmu",
    highlight: "lebih berkesan",
    description: "Semua template Rp99.000. Lengkap dengan Guestbook QR Rp125.000 total.",
    button: "Mulai Buat Undangan",
    image: "",
  },
  footer: {
    description: "Undangan pernikahan digital premium yang merayakan setiap detail cinta.",
    navigationLabel: "Navigasi",
    contactLabel: "Terhubung",
    email: "hello@kisahberdua.com",
    instagram: "",
    tiktok: "",
    copyright: "Dibuat dengan cinta.",
  },
  product: {
    couple: "Alya & Raka",
    date: "24 · 10 · 2027",
    dateLong: "24 OKTOBER 2027",
    caption: "Sebuah awal, untuk selamanya.",
    recipient: "Tamu Undangan",
    openLabel: "Buka Undangan",
  },
  sectionOrder: ["about", "templates", "testimonials", "cta"],
  catalog: [],
  eyebrow: "Usai Menanti",
  titleTop: "Undangan digital,",
  titleBottom: "untuk cerita kalian.",
  subtitle: "Desain yang berkesan. Pengalaman yang sederhana.",
  primaryCta: "Lihat Template",
  secondaryCta: "Coba Demo",
  heroImage: "",
  demoSlug: "pinvite-cinematic",
  stats: [
    { value: "1.000+", label: "Pasangan bahagia" },
    { value: "4.9/5", label: "Rating" },
    { value: "Mudah", label: "Dibagikan" },
  ],
  announcement: "",
  whatsapp: "",
  sections: { about: true, templates: true, pricing: false, testimonials: true, cta: true },
};

export const LANDING_KEY = ["site_content", "landing"] as const;

export function mergeLanding(value: unknown): LandingContent {
  const v = (value && typeof value === "object" ? value : {}) as Partial<LandingContent>;
  const merged = { ...DEFAULT_LANDING, ...v };
  for (const key of [
    "brand",
    "navigation",
    "appearance",
    "about",
    "collection",
    "testimonials",
    "cta",
    "footer",
    "product",
    "sections",
  ] as const) {
    Object.assign(merged, {
      [key]: { ...DEFAULT_LANDING[key], ...(v[key] && typeof v[key] === "object" ? v[key] : {}) },
    });
  }
  // Upgrade the former default brand in saved landing settings while preserving custom brands.
  if (/^kisah\s+berdua(?:\s+qaddarallah)?$/i.test(merged.brand.name.trim())) {
    merged.brand = { ...merged.brand, name: DEFAULT_LANDING.brand.name };
  }
  merged.testimonials.items = Array.isArray(merged.testimonials.items)
    ? merged.testimonials.items
    : DEFAULT_LANDING.testimonials.items;
  merged.about.features = Array.isArray(merged.about.features)
    ? merged.about.features
    : DEFAULT_LANDING.about.features;
  merged.catalog = Array.isArray(v.catalog) ? v.catalog : [];
  const order = Array.isArray(v.sectionOrder) ? v.sectionOrder : [];
  merged.sectionOrder = [...new Set([...order, ...DEFAULT_LANDING.sectionOrder])].filter((k) =>
    DEFAULT_LANDING.sectionOrder.includes(k),
  );
  return merged;
}

export const LandingDraftContext = createContext<LandingContent | null>(null);
export function useLandingContent() {
  const draft = useContext(LandingDraftContext);
  const query = useQuery({
    enabled: !draft,
    queryKey: LANDING_KEY,
    queryFn: async () => {
      try {
        const published = await applicationApi.publicLanding();
        if (published || !import.meta.env.DEV) return mergeLanding(published);
      } catch (error) {
        if (!import.meta.env.DEV) throw error;
      }

      const { data } = await dataClient
        .from("site_content")
        .select("value")
        .eq("key", "landing")
        .maybeSingle();
      return mergeLanding(data?.value);
    },
    staleTime: 60_000,
  });
  return { ...query, data: draft ?? query.data };
}

export function useSaveLanding() {
  const qc = useQueryClient();
  return async (value: LandingContent) => {
    const actor = demoStore.identity();
    if (actor && !actor.id.startsWith("demo-")) {
      await applicationApi.publishLanding(value as unknown as Record<string, unknown>);
    } else {
      const { error } = await dataClient
        .from("site_content")
        .upsert({ key: "landing", value: value as never, updated_at: new Date().toISOString() });
      if (error) throw error;
    }
    qc.setQueryData(LANDING_KEY, value);
  };
}
