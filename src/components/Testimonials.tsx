import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";

import { DEFAULT_LANDING, useLandingContent } from "@/lib/kb/siteContent";
export function Testimonials() {
  const c = (useLandingContent().data ?? DEFAULT_LANDING).testimonials;
  const data = c.items;
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIdx((i) => (i + 1) % Math.max(1, data.length)), 5000);
    return () => clearInterval(id);
  }, [data.length]);

  const current = data[idx % Math.max(1, data.length)];
  if (!current) return null;

  return (
    <section id="testimonial" className="relative border-y border-border bg-card px-5 py-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-primary">
          {c.eyebrow}
        </p>
        <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">{c.title}</h2>

        <div className="relative mt-14 h-64 sm:h-56">
          <AnimatePresence mode="wait">
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0 flex flex-col items-center justify-center border-y border-border p-8"
            >
              <div className="flex gap-1 text-gold">
                {Array.from({ length: Math.max(0, Math.min(5, current.rating)) }).map((_, i) => (
                  <Star key={i} size={16} fill="currentColor" strokeWidth={0} />
                ))}
              </div>
              <p className="mt-5 text-2xl font-medium leading-snug sm:text-3xl">"{current.text}"</p>
              <p className="mt-5 text-sm tracking-widest uppercase text-foreground/60">
                — {current.name}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex justify-center gap-2">
          {data.map((_, i) => (
            <button
              key={i}
              aria-label={`Testimoni ${i + 1}`}
              onClick={() => setIdx(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === idx ? "w-8 bg-foreground" : "w-1.5 bg-foreground/30"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
