export interface CityService {
  slug: string;
  name: string;
  description: string;
  image: string;
  imageAlt: string;
  cityUrlPattern: string;
  serviceUrl: string;
  available: boolean;
}

export const CITY_SERVICES: CityService[] = [
  {
    slug: "bore-pile",
    name: "Bore Pile Mesin",
    description: "Pondasi dalam kapasitas tinggi untuk bangunan besar, ruko, gedung, hingga pabrik. Pilihan armada Mini Crane dan Gawangan dengan metode bor basah & bor kering.",
    image: "/imgs/header-beranda-bore-pile-aseven-2.webp",
    imageAlt: "Pekerjaan Bore Pile Mesin",
    cityUrlPattern: "/area-layanan/bore-pile/{city}",
    serviceUrl: "/layanan/bore-pile-mesin",
    available: true,
  },
  {
    slug: "strauss-pile",
    name: "Strauss Pile Manual",
    description: "Bor pondasi manual tanpa suara bising dan getaran bertenaga manusia murni. Sangat aman dan ramah lingkungan dikerjakan di lokasi perumahan padat penduduk.",
    image: "/imgs/proses-strauss-pile-jakarta-aseven-pile.webp",
    imageAlt: "Pekerjaan Strauss Pile Manual",
    cityUrlPattern: "/area-layanan/strauss-pile/{city}",
    serviceUrl: "/layanan/strauss-pile-manual",
    available: true,
  }
];
