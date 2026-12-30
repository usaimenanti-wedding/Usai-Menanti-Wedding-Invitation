import { useId, useRef } from "react";
import { CUSTOM_MESSAGE_FIELDS } from "@/lib/kb/messages";

export function CustomMessageEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const id = useId();
  const input = useRef<HTMLTextAreaElement>(null);
  const insert = (token: string) => {
    const el = input.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? start;
    onChange(value.slice(0, start) + token + value.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + token.length, start + token.length);
    });
  };
  return <div className="mt-5 space-y-3 rounded-xl border border-border bg-background p-4">
    <div>
      <label htmlFor={id} className="text-sm font-semibold">Tulis pesanmu sendiri</label>
      <p id={id + '-help'} className="mt-1 text-xs leading-relaxed text-muted-foreground">Gunakan bahasa dan sapaan pilihanmu. Klik isian otomatis untuk menyisipkannya ke pesan.</p>
    </div>
    <div className="flex flex-wrap gap-2" aria-label="Sisipkan isian otomatis">
      {CUSTOM_MESSAGE_FIELDS.map(field => <button type="button" key={field.token} onClick={() => insert(field.token)} className="min-h-9 rounded-full border border-border px-3 py-1.5 text-xs transition hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">+ {field.label}</button>)}
    </div>
    <textarea ref={input} id={id} aria-describedby={id + '-help'} value={value} onChange={e => onChange(e.target.value)} rows={12} placeholder="Tulis pesan undanganmu di sini…" className="min-h-64 w-full resize-y rounded-xl border border-input bg-background p-3 text-sm leading-relaxed outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
    <p className="text-xs leading-relaxed text-muted-foreground">Nama tamu dan tautan akan disesuaikan untuk setiap penerima. Jika isian tautan dihapus, tautan personal tetap ditambahkan di akhir pesan.</p>
    <p className="text-xs text-muted-foreground">Draf disimpan di browser ini untuk undangan yang dipilih.</p>
  </div>;
}
