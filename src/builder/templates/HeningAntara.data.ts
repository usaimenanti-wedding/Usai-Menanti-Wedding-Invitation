import type { AyuDimasProps } from "./AyuDimas";
export interface HeningAntaraProps extends AyuDimasProps {
  ayatArab?: string;
  closingText?: string;
  closingPhoto?: string;
}
const media = "/template-media/hening-antara/";
export const defaultHeningAntaraProps: HeningAntaraProps = {
  guestName: "Tamu Undangan",
  groom: "Rasyid",
  bride: "Humaira",
  groomFull: "Rasyid Fathurrahman",
  brideFull: "Humaira Zahra Nabilah",
  groomParents: "Putra Bapak Hendra Fathurrahman\ndan Ibu Yusnita Safitri",
  brideParents: "Putri Bapak Lukman Nabil\ndan Ibu Farida Nurhasanah",
  groomIg: "",
  brideIg: "",
  coverImage: media + "humaira-courtyard-walk-v1.jpg",
  heroBgImage: media + "rasyid-hills-walk-v1.jpg",
  quoteImage: media + "humaira-courtyard-walk-v1.jpg",
  groomPhoto: media + "rasyid-v1.jpg",
  bridePhoto: media + "humaira-courtyard-v1.jpg",
  dateLong: "10 Oktober 2027",
  targetDate: "2027-10-10T08:00:00+07:00",
  quote: "Di antara banyak jalan, kita memilih pulang ke arah yang sama.",
  ayatArab: "وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
  ayat: "Dan Dia menjadikan di antaramu rasa kasih dan sayang.",
  ayatRef: "Penggalan Q.S. Ar-Rum: 21",
  stories: [
    {
      chapter: "01 / Pertemuan",
      title: "Sebuah sapa yang tinggal.",
      text: "Berawal dari perkenalan yang sederhana melalui sahabat. Kami menemukan percakapan yang tenang, tentang keluarga, harapan, dan hal-hal kecil yang ingin dijaga.",
    },
    {
      chapter: "02 / Keyakinan",
      title: "Pelan, tetapi menuju.",
      text: "Dengan niat yang baik, kami saling mengenal bersama keluarga. Bukan untuk mencari yang sempurna, melainkan seseorang yang mau belajar dan bertumbuh bersama.",
    },
    {
      chapter: "03 / Janji",
      title: "Kini, kita melangkah.",
      text: "Atas izin Allah ﷻ dan restu kedua orang tua, kami memilih melanjutkan perjalanan ini dalam ikatan pernikahan. Satu niat, satu arah, dan doa yang sama.",
    },
  ],
  akad: {
    date: "Minggu, 10 Oktober 2027",
    time: "08.00–10.00 WIB",
    venue: "Masjid Istiqamah Bandung",
    address: "Jl. Taman Citarum, Cihapit, Bandung Wetan, Kota Bandung",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Masjid+Istiqamah+Bandung",
  },
  resepsi: {
    date: "Minggu, 10 Oktober 2027",
    time: "11.00–14.00 WIB",
    venue: "Lokasi resepsi",
    address: "Bandung, Jawa Barat · Alamat lengkap akan diinformasikan",
    mapsUrl: "",
  },
  calendarUrl: "",
  musicSrc: "/template-audio/hening-antara/di-sepertiga-malam.mp3",
  musicTitle: "Rey Mbayang — Di Sepertiga Malam",
  gallery: [
    media + "humaira-courtyard-walk-v1.jpg",
    media + "rasyid-hills-walk-v1.jpg",
    media + "humaira-courtyard-v1.jpg",
    media + "rasyid-v1.jpg",
    media + "landscape-solo-v1.jpg",
  ],
  galleryQuote: "Yang sederhana, yang ingin kita ingat selamanya.",
  wishes: [
    {
      name: "Keluarga & sahabat",
      time: "Contoh ucapan",
      text: "Barakallahu lakuma. Semoga Allah ﷻ melimpahkan keberkahan dan ketenteraman dalam setiap langkah kalian.",
    },
  ],
  accounts: [{ bank: "", number: "", name: "" }],
  giftAddress: "",
  closingPhoto: media + "landscape-solo-v1.jpg",
  closingText:
    "Terima kasih telah menjadi bagian dari cerita kami. Kehadiran dan doa restu Anda adalah hal yang akan selalu kami kenang.",
  brand: "Usai Menanti",
};
