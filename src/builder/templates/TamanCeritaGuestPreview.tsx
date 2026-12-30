import { useState, type FormEvent } from "react";
import { Heart, Send } from "lucide-react";

type Wish = { name: string; text: string; time: string };
/** Interactive catalog demo only; published invitations use the platform GuestActions. */
export function TamanCeritaGuestPreview({ wishes }: { wishes: Wish[] }) {
  const [items, setItems] = useState<Wish[]>([]),
    [attendance, setAttendance] = useState("hadir"),
    [rsvpNotice, setRsvpNotice] = useState(""),
    [wishNotice, setWishNotice] = useState("");
  function rsvp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    if (!name) return;
    const pax = Math.min(100, Math.max(1, Number(data.get("pax")) || 1));
    setRsvpNotice(
      attendance === "hadir"
        ? `Contoh konfirmasi: ${name}, hadir ${pax} orang.`
        : `Contoh konfirmasi: ${name}, tidak hadir.`,
    );
  }
  function wish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget,
      data = new FormData(form);
    const name = String(data.get("name") || "").trim(),
      text = String(data.get("message") || "").trim();
    if (!name || !text) return;
    setItems((old) => [{ name, text, time: "Baru saja · Demo" }, ...old].slice(0, 50));
    setWishNotice("Contoh ucapan ditampilkan di bawah. Tidak dikirim ke mempelai.");
    form.reset();
  }
  return (
    <div className="tc-guest-demo" data-demo-guest-actions>
      <p className="tc-demo-note">
        Pratinjau interaktif — coba formulir di sini. Data contoh tidak dikirim ke mempelai.
      </p>
      <div className="tc-guest-grid">
        <article className="tc-guest-card">
          <span className="tc-overline">KABARKAN RENCANAMU</span>
          <h3>Konfirmasi kehadiran</h3>
          <form onSubmit={rsvp}>
            <label>
              Nama kamu
              <input name="name" required maxLength={200} autoComplete="name" />
            </label>
            <label>
              Rencana kehadiran
              <select
                aria-label="Rencana kehadiran"
                value={attendance}
                onChange={(e) => setAttendance(e.target.value)}
                name="attendance"
              >
                <option value="hadir">Insya Allah, hadir</option>
                <option value="tidak_hadir">Maaf, belum bisa hadir</option>
              </select>
            </label>
            {attendance === "hadir" && (
              <label>
                Jumlah orang
                <input name="pax" type="number" min="1" max="100" defaultValue="1" required />
              </label>
            )}
            <button className="tc-button" type="submit">
              <Heart size={15} />
              Konfirmasi kehadiran
            </button>
            {rsvpNotice && (
              <p className="tc-form-status" role="status">
                {rsvpNotice}
              </p>
            )}
          </form>
        </article>
        <article className="tc-guest-card">
          <span className="tc-overline">SEPOTONG DOA DARIMU</span>
          <h3>Ucapan & doa</h3>
          <form onSubmit={wish}>
            <label>
              Nama pengirim ucapan
              <input name="name" required maxLength={200} autoComplete="name" />
            </label>
            <label>
              Ucapan dan doa
              <textarea
                name="message"
                required
                maxLength={2000}
                rows={4}
                placeholder="Tulis doa baikmu untuk kedua mempelai…"
              />
            </label>
            <button className="tc-button" type="submit">
              <Send size={15} />
              Kirim ucapan
            </button>
            {wishNotice && (
              <p className="tc-form-status" role="status">
                {wishNotice}
              </p>
            )}
          </form>
          <div
            className="tc-guest-wishes"
            aria-label="Ucapan tamu"
            aria-live="polite"
            aria-relevant="additions text"
          >
            {[...items, ...wishes].map((w, i) => (
              <article key={`${i}-${w.name}`}>
                <header>
                  <strong>{w.name}</strong>
                  <small>{i < items.length ? w.time : "Contoh"}</small>
                </header>
                <p>{w.text}</p>
              </article>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
