import { MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useLandingContent } from "@/lib/kb/siteContent";

export function FloatingWA() {
  const { data } = useLandingContent();
  const wa = (data?.whatsapp || "").replace(/\D/g, "");
  if (!wa) return null;
  return (
    <motion.a
      href={`https://wa.me/${wa}?text=Halo%20Kisah%20Berdua%2C%20saya%20tertarik%20dengan%20undangan%20digital`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1.2, type: "spring", stiffness: 200, damping: 18 }}
      className="fixed bottom-6 right-6 z-50 grid h-14 w-14 place-items-center rounded-full bg-foreground text-background shadow-luxe transition hover:scale-110"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-foreground opacity-20" />
      <MessageCircle size={22} className="relative" />
    </motion.a>
  );
}
