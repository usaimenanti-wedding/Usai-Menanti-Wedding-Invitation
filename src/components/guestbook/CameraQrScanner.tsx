import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, ScanLine, Square } from "lucide-react";
import { cameraErrorMessage, stopCameraStream } from "@/lib/kb/qrCamera";

export function CameraQrScanner({ onDetected, onStart, disabled = false }: {
  onDetected: (value: string) => void;
  onStart?: () => void;
  disabled?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const generation = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callbacks = useRef({ onDetected, onStart });
  callbacks.current = { onDetected, onStart };
  const [status, setStatus] = useState<"idle" | "starting" | "scanning" | "found" | "error">("idle");
  const [error, setError] = useState("");
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const stop = () => {
    generation.current++;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    stopCameraStream(stream.current);
    stream.current = null;
    if (video.current) video.current.srcObject = null;
  };
  useEffect(() => {
    const hide = () => { if (document.hidden) { stop(); setStatus("idle"); } };
    document.addEventListener("visibilitychange", hide);
    return () => { document.removeEventListener("visibilitychange", hide); stop(); };
  }, []);

  const start = async (direction = facing) => {
    stop();
    const attempt = generation.current;
    setError(""); setFacing(direction); setStatus("starting");
    callbacks.current.onStart?.();
    try {
      if (!window.isSecureContext) throw Object.assign(new Error(), { name: "InsecureContext" });
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: "UnsupportedCamera" });
      const { default: decode } = await import("jsqr");
      if (attempt !== generation.current) return;
      const media = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: direction }, width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      if (attempt !== generation.current) { stopCameraStream(media); return; }
      stream.current = media;
      media.getVideoTracks().forEach(track => track.addEventListener("ended", () => {
        if (attempt === generation.current) { stop(); setError("Kamera terputus. Buka kamera kembali untuk melanjutkan."); setStatus("error"); }
      }, { once: true }));
      const el = video.current;
      if (!el) { stop(); return; }
      el.srcObject = media;
      await el.play();
      if (attempt !== generation.current) return;
      setStatus("scanning");
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("Canvas unavailable");
      const scan = () => {
        if (attempt !== generation.current) return;
        try {
          if (el.readyState >= 2 && el.videoWidth > 0) {
            const scale = Math.min(1, 800 / el.videoWidth);
            canvas.width = Math.round(el.videoWidth * scale);
            canvas.height = Math.round(el.videoHeight * scale);
            context.drawImage(el, 0, 0, canvas.width, canvas.height);
            const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
            const result = decode(pixels.data, pixels.width, pixels.height, { inversionAttempts: "attemptBoth" });
            if (result?.data) {
              stop(); setStatus("found");
              callbacks.current.onDetected(result.data);
              return;
            }
          }
          timer.current = setTimeout(scan, 200);
        } catch (cause) { stop(); setError(cameraErrorMessage(cause)); setStatus("error"); }
      };
      scan();
    } catch (cause) {
      if (attempt !== generation.current) return;
      stop(); setError(cameraErrorMessage(cause)); setStatus("error");
    }
  };
  const active = status === "starting" || status === "scanning";
  return <div className="mt-4 space-y-4 rounded-2xl border border-border bg-background p-4 sm:p-5">
    <div className="relative overflow-hidden rounded-xl bg-black" hidden={!active}>
      <video ref={video} muted playsInline autoPlay aria-label="Pratinjau kamera pemindai QR" className="aspect-[4/3] max-h-[28rem] w-full object-contain" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center"><div className="h-44 w-44 rounded-2xl border-2 border-white/80 shadow-[0_0_0_999px_rgba(0,0,0,0.18)] sm:h-56 sm:w-56" /></div>
    </div>
    <p role="status" className="text-sm leading-relaxed text-muted-foreground">{status === "starting" ? "Menyiapkan kamera. Izinkan akses kamera jika diminta." : status === "scanning" ? "Arahkan QR tamu ke kamera. Jaga tetap stabil dan pastikan cukup cahaya." : status === "found" ? "QR terbaca. Kamera dihentikan; periksa detail tamu di bawah." : "Gunakan kamera belakang ponsel atau webcam untuk memindai QR tamu."}</p>
    {error && <p role="alert" className="text-sm leading-relaxed text-destructive">{error}</p>}
    <div className="flex flex-wrap gap-2">
      {!active ? <button type="button" disabled={disabled} onClick={() => void start()} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm text-background disabled:opacity-50"><Camera size={16}/>{status === "found" ? "Pindai QR berikutnya" : "Buka kamera"}</button> : <>
        <button type="button" onClick={() => { stop(); setStatus("idle"); }} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm"><Square size={14}/>Hentikan kamera</button>
        <button type="button" disabled={status === "starting"} onClick={() => void start(facing === "environment" ? "user" : "environment")} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm disabled:opacity-50"><RefreshCw size={15}/>Ganti kamera</button>
      </>}
    </div>
    <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"><ScanLine size={14} className="mt-0.5 shrink-0"/>Pemindaian diproses di perangkat ini tanpa merekam atau mengunggah video. QR terbaca belum mencatat check-in; tetap perlu konfirmasi petugas.</p>
  </div>;
}
