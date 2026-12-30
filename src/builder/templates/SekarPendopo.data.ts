import type { AyuDimasProps } from "./AyuDimas";

export interface SekarPendopoProps extends AyuDimasProps {
  ayatArab?: string;
  closingText?: string;
}
const media = "/template-media/sekar-pendopo/";
export const defaultSekarPendopoProps: SekarPendopoProps = {
  guestName: "Tamu Undangan",
  groom: "Wiratama",
  bride: "Dyah",
  groomFull: "Wiratama Pradipta",
  brideFull: "Dyah Ayuningtyas",
  groomParents: "Putra Bapak Suryabrata Santosa\ndan Ibu Kusumawati",
  brideParents: "Putri Bapak Sastradipura\ndan Ibu Sekarini",
  groomPhoto: media + "wiratama-v1.jpg",
  bridePhoto: media + "dyah-v1.jpg",
  groomIg: "",
  brideIg: "",
  coverImage: media + "pendopo-v1.jpg",
  heroBgImage: media + "pendopo-v1.jpg",
  dateLong: "14 November 2027",
  targetDate: "2027-11-14T08:00:00+07:00",
  quote: "Dua hati, satu niat baik. Tumbuh dalam kasih, berakar pada doa dan restu.",
  ayatArab: "وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
  ayat: "Dan Dia menjadikan di antaramu rasa kasih dan sayang.",
  ayatRef: "Penggalan Q.S. Ar-Rum: 21",
  stories: [
    {
      chapter: "Awal cerita",
      title: "Sapa yang menjadi dekat.",
      text: "Kami dipertemukan melalui keluarga. Dari percakapan sederhana, tumbuh rasa nyaman dan niat untuk saling mengenal dengan baik.",
    },
    {
      chapter: "Menjaga niat",
      title: "Bersama doa dan restu.",
      text: "Kami melangkah pelan, melibatkan keluarga, dan menyatukan harapan. Restu orang tua menjadi penguat setiap langkah kami.",
    },
    {
      chapter: "Menuju hari baik",
      title: "Satu janji untuk bertumbuh.",
      text: "Atas izin Allah ﷻ, kami memilih mengikat janji. Menjaga kasih, menghormati akar, dan menyambut cerita baru bersama.",
    },
  ],
  akad: {
    date: "Minggu, 14 November 2027",
    time: "08.00–09.30 WIB",
    venue: "Pendopo keluarga",
    address: "Yogyakarta · Alamat lengkap akan diinformasikan",
    mapsUrl: "",
  },
  resepsi: {
    date: "Minggu, 14 November 2027",
    time: "11.00–14.00 WIB",
    venue: "Pendopo keluarga",
    address: "Yogyakarta · Alamat lengkap akan diinformasikan",
    mapsUrl: "",
  },
  calendarUrl: "",
  musicSrc: "",
  musicTitle: "Musik pilihan mempelai",
  gallery: [media + "dyah-v1.jpg", media + "wiratama-v1.jpg", media + "pendopo-v1.jpg"],
  galleryQuote: "Setiap kenangan punya tempat untuk pulang.",
  wishes: [],
  accounts: [{ bank: "", number: "", name: "" }],
  giftAddress: "",
  closingText:
    "Menjadi kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Matur nuwun.",
  brand: "Usai Menanti",
};
