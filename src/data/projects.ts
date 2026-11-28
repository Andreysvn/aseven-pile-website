export interface Project {
  img: string;
  alt: string;
  area: string;
  diameterCm?: number;
  depthM?: number;
  customSpec?: string;
  method: string;
  service?: 'borepile' | 'strauss';
}

export const PROJECTS: Record<string, Project[]> = {
  jakarta: [
    {
      img: '/imgs/bore-pile-mini-crane-aseven-pile-sunter-september-2026.webp',
      alt: 'Proyek Pondasi Bore Pile Mesin Gawangan di Sunter, Jakarta Utara',
      area: 'Sunter, Jakarta Utara',
      customSpec: 'Diameter 30 cm &bull; 14 titik &bull; Kedalaman 15 m',
      method: 'Bor basah (wash boring)',
      service: 'borepile'
    },
    {
      img: '/imgs/bore-pile-mini-crane-aseven-pile-mangga-dua-agustus-2026.webp',
      alt: 'Proyek Pondasi Bore Pile Mesin Gawangan di Mangga Dua, Jakarta',
      area: 'Mangga Dua, Jakarta',
      diameterCm: 30,
      depthM: 18,
      method: 'Bor basah (wash boring)',
      service: 'borepile'
    },
    {
      img: '/imgs/bore-pile-mini-crane-aseven-pile-pulo-gadung-agustus-2026.webp',
      alt: 'Proyek Pondasi Bore Pile Mesin Gawangan di Pulo Gadung, Jakarta Timur',
      area: 'Pulo Gadung, Jakarta Timur',
      diameterCm: 40,
      depthM: 18,
      method: 'Bor basah (wash boring)',
      service: 'borepile'
    },
    {
      img: '/imgs/proses-strauss-pile-jakarta-aseven-pile.webp',
      alt: 'Proyek Strauss Pile Manual di Jakarta',
      area: 'Jakarta',
        customSpec: 'Diameter 30 cm &bull; 22 titik &bull; Kedalaman 6 m',
        method: 'Strauss pile manual',
      service: 'strauss'
    },
    
  ]
,
  'jakarta-barat': [
    {
      img: '/imgs/bore-pile-mini-crane-aseven-pile-jelambar-september-2026.webp',
      alt: 'Proyek Pondasi Bore Pile Mesin Gawangan untuk Lokasi Sempit di Jelambar, Jakarta Barat',
      area: 'Jelambar, Jakarta Barat',
      customSpec: 'Diameter 30 cm &bull; 24 titik &bull; Kedalaman 13 m',
      method: 'Bor basah (wash boring)',
      service: 'borepile'
    }
  ],
  bekasi: [
    {
      img: '/imgs/bore-pile-mesin-mini-crane-bekasi-aseven-pile.webp',
      alt: 'Proyek Pondasi Bore Pile Mesin untuk Gudang di Bekasi',
      area: 'Bekasi',
      customSpec: 'Diameter 40 cm &bull; 22 titik &bull; Kedalaman 15 m',
      method: 'Bor basah (wash boring)',
      service: 'borepile'
    },
    {
      img: '/imgs/bore-pile-mesin-mini-crane-bekasi-2-aseven-pile.webp',
      alt: 'Pekerjaan Bore Pile Mesin Gawangan Area Perumahan di Bekasi',
      area: 'Bekasi',
      diameterCm: 30,
      depthM: 16,
      customSpec: 'Diameter 30 cm &bull; 18 titik &bull; Kedalaman 16 m',
      method: 'Bor basah (wash boring)',
      service: 'borepile'
    },
    {
      img: '/imgs/proses-strauss-pile-bekasi-aseven-pile.webp',
      alt: 'Proyek Pondasi Strauss Pile Manual di Bekasi',
      area: 'Bekasi',
      diameterCm: 30,
      depthM: 5,
      method: 'Strauss pile manual',
      service: 'strauss'
    }
  ],
  bogor: [
    {
      img: '/imgs/bore-pile-mesin-mini-crane-bogor-2-aseven-pile.webp',
      alt: 'Proyek Pondasi Bore Pile Mesin di Bogor',
      area: 'Bogor',
      customSpec: 'Diameter 40 cm &bull; 16 titik &bull; Kedalaman 17 m',
      method: 'Bor basah (wash boring)',
      service: 'borepile'
    }
  ],
  depok: [
    {
      img: '/imgs/bore-pile-mesin-mini-crane-depok-aseven-pile.webp',
      alt: 'Proyek Pondasi Bore Pile Mesin di Depok',
      area: 'Depok',
      diameterCm: 30,
      depthM: 14,
      method: 'Bor basah (wash boring)',
      service: 'borepile'
    },
    {
      img: '/imgs/bore-pile-mesin-mini-crane-depok-2-aseven-pile.webp',
      alt: 'Pekerjaan Bore Pile Mesin untuk Bangunan Komersial di Depok',
      area: 'Depok',
      customSpec: 'Diameter 40 cm &bull; 20 titik &bull; Kedalaman 14 m',
      method: 'Bor basah (wash boring)',
      service: 'borepile'
    }
  ],
  tangerang: [
    {
      img: '/imgs/bore-pile-mesin-mini-crane-tangerang-aseven-pile.webp',
      alt: 'Proyek Pondasi Bore Pile Mesin Gawangan di Area Padat, Tangerang',
      area: 'Tangerang',
      customSpec: 'Diameter 40 cm &bull; 12 titik &bull; Kedalaman 16 m',
      method: 'Bor basah (wash boring)',
      service: 'borepile'
    }
  ],
  'tangerang-selatan': [
    {
      img: '/imgs/bore-pile-mesin-mini-crane-tangerang-selatan-aseven-pile.webp',
      alt: 'Proyek Pondasi Bore Pile Mesin di Tangerang Selatan',
      area: 'Alam Sutera',
      diameterCm: 40,
      depthM: 18,
      customSpec: 'Diameter 40 cm &bull; 36 titik &bull; Kedalaman 18 m',
      method: 'Bor kering (dry boring)',
      service: 'borepile'
    }
  ],
  'jakarta-selatan': [
    {
      img: '/imgs/persiapan-pipa-tremi-aseven-pile-cipete-juli-2026.webp',
      alt: 'Proyek Pondasi Bore Pile Mesin di Ruko Kawasan Bisnis, Jakarta Selatan',
      area: 'Jakarta Selatan',
      customSpec: 'Diameter 40 cm &bull; 18 titik &bull; Kedalaman 18 m',
      method: 'Bor basah (wash boring)',
      service: 'borepile'
    }
  ]
};

export function getProjects(slug: string, service: 'borepile' | 'strauss'): Project[] {
  return (PROJECTS[slug] || []).filter((p) => (p.service ?? 'borepile') === service);
}

export function getProjectsByDiameter(diameter: number, service: 'borepile' | 'strauss' = 'borepile'): Project[] {
  const allProjects = Object.values(PROJECTS).flat();
  const matched = allProjects.filter((p) => {
    const isService = (p.service ?? 'borepile') === service;
    const isDiameter = p.diameterCm === diameter || (p.customSpec && p.customSpec.includes(`${diameter} cm`));
    return isService && isDiameter;
  });
  if (matched.length > 0) return matched;
  return allProjects.filter((p) => (p.service ?? 'borepile') === service).slice(0, 3);
}







