/**
 * SEO Quality Gate
 *
 * Tujuan: mencegah halaman kota yang tipis, duplikat, atau tanpa bukti nyata
 * ikut ter-index. Script ini TIDAK menulis konten. Hanya memeriksa.
 *
 * Pakai:
 *   node scripts/seo-quality-gate.mjs
 *   node scripts/seo-quality-gate.mjs --strict
 *
 * Jalankan setelah `npm run build` karena beberapa pengecekan membaca HTML
 * hasil build di folder dist/.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const STRICT = process.argv.includes('--strict');

const LIMITS = {
  minWords: 1500,
  minFaq: 8,
  minProjects: 1,
  minLocalWords: 250,
  maxLocalSimilarity: 0.35,
  maxPageSimilarity: 0.9,
  minDescription: 100,
  minSoilDescription: 150,
  minInternalLinks: 10,
  minImages: 3,
  minMetaDescription: 110,
  maxMetaDescription: 170,
  maxTitle: 65,
};

const cities = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/cities.json'), 'utf8')
);

const projects = parseProjects(
  fs.readFileSync(path.join(ROOT, 'src/data/projects.ts'), 'utf8')
);

const active = cities.filter((c) => !c.draft);
const drafts = cities.filter((c) => c.draft);

const rows = [];
const failures = [];
const warnings = [];

for (const city of cities) {
  const isDraft = Boolean(city.draft);
  const cityProjects = (projects[city.slug] || []).filter(
    (p) => (p.service || 'borepile') === 'borepile'
  );

  const data = readCityPage(city.slug);
  const localWords = countWords(localText(city, cityProjects));

  const row = {
    slug: city.slug,
    name: city.name,
    draft: isDraft,
    words: data?.words || 0,
    faq: data?.faq || countFaq(city),
    projects: cityProjects.length,
    localWords,
    title: data?.title || '',
    description: data?.description || '',
    localSim: 0,
    pageSim: 0,
    status: isDraft ? 'DRAFT' : 'PASS',
    issues: [],
  };

  if (isDraft) {
    rows.push(row);
    continue;
  }

  // ---------- Data wajib per kota ----------
  checkField(city.description, LIMITS.minDescription, 'description', row);
  checkText(city.terrain, 'terrain', row);
  checkText(city.soilType, 'soilType', row);
  checkField(city.soilDescription, LIMITS.minSoilDescription, 'soilDescription', row);
  checkLocalFaq(city.localFaqs, LIMITS.minFaq - 5, 'localFaqs', row);
  checkCaseStudy(city.caseStudy, 'caseStudy', row);

  if (localWords < LIMITS.minLocalWords) {
    addIssue(
      row,
      `data lokal cuma ${localWords} kata (min ${LIMITS.minLocalWords})`
    );
  }

  // ---------- Proyek & foto ----------
  if (!data) {
    addIssue(row, `halaman build tidak ditemukan: dist/area-layanan/bore-pile/${city.slug}/index.html`);
  }

  if (cityProjects.length < LIMITS.minProjects) {
    addIssue(row, `belum ada proyek bore pile (min ${LIMITS.minProjects})`);
  }

  for (const project of cityProjects) {
    if (!project.img) addIssue(row, `proyek "${project.area || '?'}" tanpa foto`);
    if (!project.alt) addIssue(row, `proyek "${project.area || '?'}" tanpa alt text`);
    if (!project.area) addIssue(row, `proyek tanpa nama area`);
    if (!project.method) addIssue(row, `proyek "${project.area || '?'}" tanpa metode`);
    if (!project.diameterCm && !project.customSpec) {
      addIssue(row, `proyek "${project.area || '?'}" tanpa diameter`);
    }
    if (!project.depthM && !project.customSpec) {
      addIssue(row, `proyek "${project.area || '?'}" tanpa kedalaman`);
    }
    if (project.img) {
      const file = path.join(ROOT, 'public', project.img.replace(/^\//, ''));
      if (!fs.existsSync(file)) {
        addIssue(row, `foto proyek tidak ada: ${project.img}`);
      }
    }
  }

  checkCaseStudyMatchesProject(city, cityProjects, row);

  // Foto proyek tidak boleh dipakai ulang di kota lain.
  for (const [otherSlug, otherProjects] of Object.entries(projects)) {
    if (otherSlug === city.slug) continue;
    for (const project of cityProjects) {
      const duplicate = otherProjects.some(
        (p) => p.img && p.img === project.img
      );
      if (duplicate) {
        addIssue(
          row,
          `foto ${project.img} juga dipakai di kota ${otherSlug}`
        );
      }
    }
  }

  // ---------- Halaman hasil build ----------
  if (data) {
    if (data.words < LIMITS.minWords) {
      addIssue(row, `isi halaman ${data.words} kata (min ${LIMITS.minWords})`);
    }
    if (data.internalLinks < LIMITS.minInternalLinks) {
      addIssue(
        row,
        `link internal ${data.internalLinks} (min ${LIMITS.minInternalLinks})`
      );
    }
    if (data.images < LIMITS.minImages) {
      addIssue(row, `foto di halaman ${data.images} (min ${LIMITS.minImages})`);
    }
    if (data.imagesWithoutAlt > 0) {
      addIssue(row, `${data.imagesWithoutAlt} foto tanpa alt text`);
    }
    if (!data.h1) addIssue(row, 'H1 tidak ditemukan');
    if (data.h1Count > 1) addIssue(row, `H1 lebih dari satu (${data.h1Count})`);

    if (data.title.length > LIMITS.maxTitle) {
      warn(row, `title ${data.title.length} karakter (ideal maks ${LIMITS.maxTitle})`);
    }
    if (
      data.description.length < LIMITS.minMetaDescription ||
      data.description.length > LIMITS.maxMetaDescription
    ) {
      warn(
        row,
        `meta description ${data.description.length} karakter (ideal ${LIMITS.minMetaDescription}-${LIMITS.maxMetaDescription})`
      );
    }
  }

  row.description = data?.description || city.description || '';
  row.title = data?.title || '';
  rows.push(row);
}

// ---------- Kemiripan antar kota ----------
const activeRows = rows.filter((r) => !r.draft);

for (const row of activeRows) {
  const city = cities.find((c) => c.slug === row.slug);
  const cityProjects = (projects[city.slug] || []).filter(
    (p) => (p.service || 'borepile') === 'borepile'
  );

  const localShingles = shingles(normalize(localText(city, cityProjects), city));
  const pageShingles = shingles(
    normalize(readCityText(city.slug) || '', city)
  );

  let maxLocal = 0;
  let maxPage = 0;

  for (const other of activeRows) {
    if (other.slug === row.slug) continue;
    const otherCity = cities.find((c) => c.slug === other.slug);
    const otherProjects = (projects[otherCity.slug] || []).filter(
      (p) => (p.service || 'borepile') === 'borepile'
    );

    const otherLocal = shingles(
      normalize(localText(otherCity, otherProjects), otherCity)
    );
    const otherPage = shingles(
      normalize(readCityText(otherCity.slug) || '', otherCity)
    );

    maxLocal = Math.max(maxLocal, jaccard(localShingles, otherLocal));
    maxPage = Math.max(maxPage, jaccard(pageShingles, otherPage));
  }

  row.localSim = maxLocal;
  row.pageSim = maxPage;

  if (maxLocal > LIMITS.maxLocalSimilarity) {
    addIssue(
      row,
      `data lokal terlalu mirip kota lain: ${pct(maxLocal)} (maks ${pct(
        LIMITS.maxLocalSimilarity
      )})`
    );
  }

  if (maxPage > LIMITS.maxPageSimilarity) {
    addIssue(
      row,
      `halaman terlalu mirip kota lain: ${pct(maxPage)} (maks ${pct(
        LIMITS.maxPageSimilarity
      )})`
    );
  } else if (maxPage > 0.8) {
    warn(
      row,
      `halaman ${pct(maxPage)} mirip kota lain. Bagian wajib boleh sama, tapi tambah bukti lokal.`
    );
  }

  if (row.issues.length > 0) row.status = 'FAIL';
}

// ---------- Duplikat title & meta ----------
checkDuplicates(activeRows, 'title', 'title');
checkDuplicates(activeRows, 'description', 'meta description');

// ---------- Output ----------
console.log('\nSEO QUALITY GATE');
console.log(
  `Aktif: ${active.length} kota | Draft: ${drafts.length} kota | Mode: ${
    STRICT ? 'STRICT' : 'NORMAL'
  }\n`
);

const header = [
  'Kota'.padEnd(20),
  'Kata'.padStart(6),
  'FAQ'.padStart(4),
  'Proyek'.padStart(6),
  'Data'.padStart(6),
  'MiripLokal'.padStart(11),
  'MiripHalaman'.padStart(13),
  'Status'.padStart(7),
];
console.log(header.join(' '));
console.log('-'.repeat(header.join(' ').length));

for (const row of rows) {
  const line = [
    row.slug.padEnd(20),
    String(row.words).padStart(6),
    String(row.faq).padStart(4),
    String(row.projects).padStart(6),
    String(row.localWords).padStart(6),
    pct(row.localSim).padStart(11),
    pct(row.pageSim).padStart(13),
    row.status.padStart(7),
  ];
  console.log(line.join(' '));
}

if (failures.length > 0) {
  console.log('\nGAGAL:');
  for (const item of failures) console.log(`  - ${item}`);
}

if (warnings.length > 0) {
  console.log('\nPERINGATAN:');
  for (const item of warnings) console.log(`  - ${item}`);
}

if (drafts.length > 0) {
  console.log('\nDraft (tidak di-index, tidak dihitung gagal):');
  console.log(`  ${drafts.map((c) => c.slug).join(', ')}`);
}

console.log('');

const shouldFail = failures.length > 0 || (STRICT && warnings.length > 0);
if (shouldFail) {
  console.error(
    `SEO QUALITY GATE GAGAL: ${failures.length} masalah, ${warnings.length} peringatan.`
  );
  process.exit(1);
}

console.log(
  `SEO QUALITY GATE LULUS: ${active.length} halaman kota aktif memenuhi syarat.`
);

// ============================================================
// Helper
// ============================================================

function readCityPage(slug) {
  const file = path.join(
    DIST,
    'area-layanan',
    'bore-pile',
    slug,
    'index.html'
  );
  if (!fs.existsSync(file)) return null;

  const html = fs.readFileSync(file, 'utf8');
  const main = (html.match(/<main[\s\S]*?<\/main>/i) || [html])[0];
  const text = htmlToText(main);

  const title = decode(
    (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || ''
  ).trim();
  const description = decode(
    (html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1] ||
      ''
  ).trim();

  const h1s = [...main.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  const imageTags = [...main.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);

  return {
    words: countWords(text),
    faq: (html.match(/"@type"\s*:\s*"Question"/g) || []).length,
    title,
    description,
    h1: h1s.length ? htmlToText(h1s[0][1]) : '',
    h1Count: h1s.length,
    internalLinks: (main.match(/href="\//g) || []).length,
    images: imageTags.length,
    imagesWithoutAlt: imageTags.filter(
      (tag) => !/\balt="[^"]+"/i.test(tag)
    ).length,
    text,
  };
}

function readCityText(slug) {
  return readCityPage(slug)?.text || '';
}

function htmlToText(html) {
  return decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function decode(text) {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&[a-z]+;/gi, ' ');
}

function countWords(text) {
  return text.split(/\s+/).filter(Boolean).length;
}

function countFaq(city) {
  return (
    5 + // FAQ global di seo-data.ts
    (city.localFaqs || []).length
  );
}

function localText(city, cityProjects) {
  return [
    city.description,
    city.terrain,
    city.soilType,
    city.soilDescription,
    ...(city.localFaqs || []).map((f) => `${f.question} ${f.answer}`),
    ...(city.localFaqsBore || []).map((f) => `${f.question} ${f.answer}`),
    ...(cityProjects || []).map((p) => `${p.area} ${p.alt}`),
  ]
    .filter(Boolean)
    .join(' ');
}

function normalize(text, city) {
  let value = ` ${String(text).toLowerCase()} `;
  const names = [
    city.name,
    city.slug.replace(/-/g, ' '),
    ...(city.subAreas || []).map((a) => a.name),
    ...(city.groupedAreas || []).map((g) => g.groupName),
  ];

  for (const name of names) {
    if (!name) continue;
    value = value.split(` ${name.toLowerCase()} `).join(' area ');
    value = value.split(name.toLowerCase()).join(' area ');
  }

  return value
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function shingles(text, size = 5) {
  const words = text.split(/\s+/).filter(Boolean);
  const set = new Set();
  for (let i = 0; i + size <= words.length; i++) {
    set.add(words.slice(i, i + size).join(' '));
  }
  return set;
}

function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) if (b.has(item)) intersection++;
  return intersection / (a.size + b.size - intersection);
}

function parseProjects(source) {
  const result = {};
  const start = source.indexOf('export const PROJECTS');
  const body = source.slice(start);
  const blocks = [...body.matchAll(/^\s{2}'?([a-z0-9-]+)'?:\s*\[/gm)];

  for (let i = 0; i < blocks.length; i++) {
    const slug = blocks[i][1];
    const blockStart = blocks[i].index + blocks[i][0].length;
    const blockEnd =
      i + 1 < blocks.length ? blocks[i + 1].index : body.lastIndexOf('};');
    const chunk = body.slice(blockStart, blockEnd);
    const items = [...chunk.matchAll(/\{([\s\S]*?)\}/g)].map((match) => {
      const object = match[1];
      const text = (key) => {
        const found = object.match(
          new RegExp(`${key}:\\s*'([^']*)'`)
        );
        return found ? found[1] : undefined;
      };
      const number = (key) => {
        const found = object.match(new RegExp(`${key}:\\s*(\\d+)`));
        return found ? Number(found[1]) : undefined;
      };

      return {
        img: text('img'),
        alt: text('alt'),
        area: text('area'),
        method: text('method'),
        customSpec: text('customSpec'),
        service: text('service'),
        diameterCm: number('diameterCm'),
        depthM: number('depthM'),
      };
    });

    result[slug] = items.filter((item) => item.img || item.area);
  }

  return result;
}

function checkText(value, label, row) {
  if (!value || String(value).trim().length === 0) {
    addIssue(row, `${label} kosong`);
  }
}

function checkField(value, minLength, label, row) {
  if (!value || String(value).trim().length < minLength) {
    addIssue(
      row,
      `${label} cuma ${String(value || '').trim().length} karakter (min ${minLength})`
    );
  }
}

function checkLocalFaq(faqs, min, label, row) {
  const count = Array.isArray(faqs) ? faqs.length : 0;
  if (count < min) {
    addIssue(row, `${label} cuma ${count} (min ${min})`);
  }
}

function checkCaseStudy(caseStudy, label, row) {
  if (!caseStudy || caseStudy.isReal !== true) {
    addIssue(row, `${label} belum berisi proyek nyata (isReal: true)`);
    return;
  }

  const items = Array.isArray(caseStudy.items)
    ? caseStudy.items
    : [caseStudy];

  for (const item of items) {
    const diameter = item.diameterCm ?? item.diameter;
    if (!diameter) addIssue(row, `${label} tanpa diameter`);
    if (!item.depthM) addIssue(row, `${label} tanpa kedalaman`);
    if (!item.points) addIssue(row, `${label} tanpa jumlah titik`);
  }
}

function checkCaseStudyMatchesProject(city, cityProjects, row) {
  const caseStudy = city.caseStudy;
  if (!caseStudy || caseStudy.isReal !== true) return;

  const items = Array.isArray(caseStudy.items) ? caseStudy.items : [caseStudy];

  for (const item of items) {
    const diameter = Number(item.diameterCm ?? item.diameter);
    const depth = Number(item.depthM);
    const points = Number(item.points);

    const match = cityProjects.some((project) => {
      const projectDiameter =
        project.diameterCm ?? numberFromSpec(project.customSpec, /(\d+)\s*cm/i);
      const projectDepth =
        project.depthM ??
        numberFromSpec(project.customSpec, /Kedalaman\s+(\d+)\s*m/i);
      const projectPoints = numberFromSpec(
        project.customSpec,
        /(\d+)\s*titik/i
      );

      return (
        projectDiameter === diameter &&
        projectDepth === depth &&
        projectPoints === points
      );
    });

    if (!match) {
      warn(
        row,
        `studi kasus ${diameter} cm / ${depth} m / ${points} titik tidak cocok dengan proyek terdokumentasi`
      );
    }
  }
}

function numberFromSpec(spec, pattern) {
  if (!spec) return undefined;
  const found = spec.match(pattern);
  return found ? Number(found[1]) : undefined;
}

function checkDuplicates(rows, field, label) {
  const seen = new Map();
  for (const row of rows) {
    const value = String(row[field] || '').trim().toLowerCase();
    if (!value) continue;
    if (seen.has(value)) {
      addIssue(row, `${label} sama dengan ${seen.get(value)}`);
      row.status = 'FAIL';
    } else {
      seen.set(value, row.slug);
    }
  }
}

function addIssue(row, message) {
  row.issues.push(message);
  failures.push(`${row.slug}: ${message}`);
}

function warn(row, message) {
  row.issues.push(message);
  warnings.push(`${row.slug}: ${message}`);
}

function pct(value) {
  return `${(value * 100).toFixed(0)}%`;
}
