// Halaman wilayah (kota administrasi / kabupaten / kecamatan) yang punya
// halaman sendiri, terpisah dari halaman kota induk.
//
// Aturan daftar:
// 1. Satu wilayah hanya boleh punya halaman bila punya minimal 2 fakta yang
//    TIDAK ada di halaman induk (mis. proyek nyata + catatan akses/tanah).
// 2. Halaman wilayah tidak memiliki harga, metode, atau SOP. Semua itu milik
//    halaman kota dan hanya ditautkan.
// 3. Daftarkan di sini SETELAH halaman siap, supaya halaman induk otomatis
//    menautkannya dan tidak ada link ke halaman yang belum ada.

export interface WilayahFaq {
  question: string;
  answer: string;
}

export interface WilayahContent {
  slug: string;
  name: string;
  /** Slug kota induk (harus ada di cities.json). */
  parent: string;
  parentName: string;
  service: 'bore-pile' | 'strauss-pile';
  title: string;
  h1: string;
  description: string;
  /** Jawaban cepat 2-3 kalimat di bawah H1. */
  intro: string;
  /** Strip fakta yang bisa dipindai. */
  facts: { label: string; value: string }[];
  /** Potongan nama area yang dipakai untuk mengambil proyek nyata dari projects.ts. */
  projectArea: string;
  /** Catatan lapangan khusus proyek di wilayah ini. */
  projectNote: string;
  /** Paragraf akses & mobilisasi. */
  access: string[];
  /** Karakteristik tanah (HTML, boleh berisi tautan studi). */
  soil: string;
  /** Daftar kecamatan/kelurahan yang dilayani. */
  areas: string[];
  faqs: WilayahFaq[];
  waMessage: string;
}

export const WILAYAH_PAGES: WilayahContent[] = [
  {
    slug: 'jakarta-barat',
    name: 'Jakarta Barat',
    parent: 'jakarta',
    parentName: 'Jakarta',
    service: 'bore-pile',
    title: 'Jasa Bore Pile Jakarta Barat 2026 | Harga & Proyek',
    h1: 'Jasa Bore Pile Jakarta Barat',
    description:
      'Jasa bore pile Jakarta Barat untuk 8 kecamatan. Mini crane dan gawangan, diameter 30 sampai 80 cm, harga jasa bor mulai Rp 139.000/m.',
    intro:
      'Melayani pengeboran pondasi bore pile di delapan kecamatan Jakarta Barat, dari Grogol Petamburan sampai Cengkareng. Alat mini crane dan gawangan, diameter 30 sampai 80 cm. Harga jasa bor mengikuti tarif Jakarta, mulai Rp 139.000 per meter.',
    facts: [
      { label: 'Harga jasa bor', value: 'Rp 139.000/m' },
      { label: 'Diameter', value: '30 sampai 80 cm' },
      { label: 'Kedalaman', value: '20 sampai 30 m' },
      { label: 'Metode', value: 'Bor basah / kering' },
      { label: 'Cakupan', value: '8 kecamatan' },
    ],
    projectArea: 'Jelambar',
    projectNote:
      'Lokasi proyek di Jelambar tergolong sempit. Alat kerja disesuaikan dengan ruang yang tersedia, dan pengeboran dikerjakan dengan metode bor basah.',
    access: [
      'Alat bore pile diangkut memakai truk engkel, lalu dirakit di titik kerja. Karena itu, lebar jalan masuk dan ruang manuver perlu dicek lebih dulu sebelum pekerjaan dimulai.',
      'Kalau ruang tidak cukup untuk mesin, pekerjaan bisa dialihkan ke strauss pile manual. Metode ini tidak memakai rig dan getarannya kecil, sehingga lebih aman untuk gang sempit atau bangunan yang berdempetan.',
      'Mobilisasi dan demobilisasi alat untuk Jakarta Barat masuk zona Jabodetabek, dengan estimasi Rp 1,5 sampai 4 juta. Besarannya tergantung volume titik dan kondisi akses, dan dihitung terpisah dari harga jasa bor per meter.',
    ],
    soil: 'Tanah di Jakarta Barat tidak seragam. Penelitian di <strong>Cengkareng</strong> mencatat risiko <a href="https://journal.untar.ac.id/index.php/jstupa/article/view/12876" target="_blank" rel="noopener">penurunan tanah (land subsidence)</a>. Penelitian lain di Jakarta dan sekitarnya membahas tanah lempung <a href="https://journal.untar.ac.id/index.php/jmts/article/view/28010" target="_blank" rel="noopener">ekspansif</a>, yang mengembang saat basah dan menyusut saat kering. Karena sifat tanahnya bisa berbeda antar kecamatan, hasil sondir di tiap lokasi tetap menjadi acuan desain pondasi.',
    areas: [
      'Grogol Petamburan',
      'Kembangan',
      'Kalideres',
      'Cengkareng',
      'Kebon Jeruk',
      'Palmerah',
      'Tambora',
      'Taman Sari',
    ],
    faqs: [
      {
        question: 'Apakah bore pile bisa masuk gang sempit di Jakarta Barat?',
        answer:
          'Tergantung lebar gang dan ruang manuver. Alat diangkut truk engkel dan dirakit di lokasi, jadi jalan masuk perlu dicek lebih dulu. Kalau ruang tidak cukup untuk mesin, pekerjaan bisa memakai strauss pile manual.',
      },
      {
        question: 'Apakah harga bore pile di Jakarta Barat sama dengan di Jakarta?',
        answer:
          'Tarif jasa bor per meter sama, mulai Rp 139.000 untuk diameter 30 cm. Yang berbeda adalah biaya mobilisasi dan demobilisasi alat, karena dihitung dari lokasi kerja. Untuk Jakarta Barat, estimasinya masuk zona Jabodetabek.',
      },
      {
        question: 'Apakah melayani Cengkareng dan Kalideres?',
        answer:
          'Ya, keduanya masuk wilayah layanan. Untuk area dengan tanah lunak dan muka air tanah tinggi, pengeboran memakai bor basah dengan sirkulasi air, lalu pengecoran memakai pipa tremi dari dasar lubang.',
      },
      {
        question: 'Apakah sudah ada proyek bore pile di Jakarta Barat?',
        answer:
          'Ada. Proyek di Jelambar, Grogol Petamburan, dikerjakan dengan 24 titik, diameter 30 cm, dan kedalaman 13 meter. Lokasinya sempit, sehingga alat kerja disesuaikan dengan ruang yang ada.',
      },
    ],
    waMessage:
      'Halo Aseven Pile, saya dari website ingin menanyakan jasa bore pile di Jakarta Barat.',
  },
];

/** URL halaman wilayah. */
export function wilayahUrl(w: WilayahContent): string {
  return `/area-layanan/${w.service}/wilayah/${w.slug}/`;
}

export function getWilayah(parentSlug: string, name: string): WilayahContent | undefined {
  return WILAYAH_PAGES.find((w) => w.parent === parentSlug && w.name === name);
}
