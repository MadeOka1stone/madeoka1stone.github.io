import { chromium } from 'playwright';
import { mkdir, copyFile, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PDFDocument, PDFString } from 'pdf-lib';

const root = new URL('../', import.meta.url);
const photo = process.env.CV_USE_PRIVATE_PHOTO === '1'
  ? await readFile(new URL('private/cv.jpg', root), 'base64')
  : null;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  for (const language of ['id', 'en']) {
  await page.goto(new URL(language === 'en' ? 'dist/index.html?build-language=en' : 'dist/index.html', root).href);
  const data = await page.evaluate(() => ({
    projects: [...document.querySelectorAll('.project-copy')].map(card => ({
      name: card.querySelector('h3').textContent.trim(),
      internal: card.closest('.project').dataset.visibility === 'internal',
      description: card.querySelector('p').textContent.trim(),
      links: [...card.querySelectorAll('.project-links a')].map(a => ({ text: a.textContent, href: a.href })),
      technologies: [...card.querySelectorAll('.tag')].map(tag => tag.textContent.trim()).join(', ')
    })),
    businesses: [...document.querySelectorAll('.stats .stat')].filter(stat => ['Berjalan', 'Active'].includes(stat.querySelector('b').textContent.trim())).map(stat => stat.querySelector('span').textContent.trim())
  }));
  await page.goto(new URL('scripts/cv-template.html', root).href);
  await page.evaluate(async ({ photo, language }) => {
    const image = document.querySelector('.photo');
    if (photo) image.src = 'data:image/jpeg;base64,' + photo;
    image.alt = language === 'en' ? 'Portrait of I Made Oka Vivikananda' : 'Foto I Made Oka Vivikananda';
    await image.decode();
  }, { photo, language });
  await page.evaluate(({ projects, businesses, language }) => {
    const english = language === 'en';
    if (english) document.querySelector('.links a').href = 'https://madeoka1stone.com/en/';
    if (english) {
      document.documentElement.lang = 'en';
      const translations = {
        'Saya merancang pengalaman digital yang cepat, rapi, dan nyaman digunakan.': 'I design fast, polished, and intuitive digital experiences.',
        'Kontak': 'Contact', 'Lokasi': 'Location', 'Tautan': 'Links',
        'Keahlian': 'Skills', 'Sertifikasi': 'Certifications', 'Profil': 'Profile',
        'Proyek Pilihan': 'Selected Projects', 'Pengalaman': 'Experience',
        'Maret 2022 – Sekarang': 'March 2022 – Present',
        'LPD Desa Adat Sebatu: membangun CMS, alur persetujuan konten, dan simulasi keuangan serta memelihara situs resmi.': 'LPD Desa Adat Sebatu: built the CMS, content approval workflow and financial calculators, and maintain the official website.',
        'RuangRupa Furniture: mengembangkan katalog, pemesanan, dan pengelolaan stok per varian warna.': 'RuangRupa Furniture: developed the product catalog, ordering system and inventory tracking by color variant.',
        'Pendidikan': 'Education', 'Kekuatan Profesional': 'Professional Strengths',
        'Dasar CSS': 'CSS Fundamentals', 'Dasar HTML': 'HTML Fundamentals',
        'Algoritma dan Pemrograman Dasar': 'Algorithms and Programming Fundamentals',
        'Panduan Awal Fullstack Web Developer': 'Introduction to Full-Stack Web Development',
        'Website Company Profile': 'Company Profile Website',
        'CODEPOLITAN · Agu 2025': 'CODEPOLITAN · Aug 2025',
        'CODEPOLITAN · Okt 2024': 'CODEPOLITAN · Oct 2024',
        'Lulusan S1 Sistem Informasi yang berfokus pada pengembangan web responsif dan mudah digunakan.': 'Information Systems graduate focused on responsive, user-friendly web development.',
        'Pengelola Usaha Kos': 'Rental Business Operator', 'Saat ini': 'Present',
        'Kota Denpasar': 'Denpasar City',
        'Mengelola kebutuhan operasional dan berkomunikasi dengan penghuni terkait kebutuhan sehari-hari.': 'Manage daily operations and communicate with residents.',
        'Memahami kebutuhan pengguna melalui pengalaman langsung dalam pengelolaan usaha.': 'Understand user needs through hands-on business management.',
        'Praktik Kerja Lapangan': 'Internship', '3 Bulan': '3 months',
        'TVRI Bali · Penataan Lampu Studio': 'TVRI Bali · Studio Lighting',
        'Membantu menyiapkan pencahayaan studio untuk kebutuhan produksi.': 'Assisted with studio lighting setup for production.',
        'Mendukung tim teknis serta menjaga kesiapan dan kerapian peralatan.': 'Supported the technical team and maintained equipment readiness.',
        'S1 Sistem Informasi · Sarjana Komputer': 'Bachelor’s Degree in Information Systems',
        'Ketelitian pada detail': 'Attention to detail',
        'Komunikasi dan kerja tim': 'Communication and teamwork',
        'Pengelolaan operasional': 'Operations management',
        'Pemecahan masalah praktis': 'Practical problem-solving'
      };
      for (const element of document.querySelectorAll('.tagline, .side-title, .label, .cert strong, .cert span, .section-title, .profile, .entry h3, .date, .meta, .entry li, .strength')) {
        const translated = translations[element.textContent.trim()];
        if (translated) element.textContent = translated;
      }
    }
    const el = (tag, text, className) => {
      const node = document.createElement(tag);
      if (text) node.textContent = text;
      if (className) node.className = className;
      return node;
    };
    const destination = document.querySelector('#cv-projects');
    for (const project of projects) {
      const entry = el('article', '', 'entry');
      entry.append(el('h3', project.name));
      const links = el('div', '', 'meta');
      project.links.forEach((link, index) => {
        if (index) links.append(' · ');
        const a = el('a', link.text, 'project-link');
        a.href = link.href;
        links.append(a);
      });
      if (project.internal) {
        entry.classList.add('compact-project');
        entry.append(el('p', project.description + (english ? ' (Private access)' : ' (Akses privat)'), 'compact-description'));
        destination.append(entry);
        continue;
      }
      entry.append(links);
      const list = el('ul');
      list.append(el('li', project.description));
      if (!project.internal && project.technologies) list.append(el('li', project.technologies));
      entry.append(list);
      destination.append(entry);
    }
    if (businesses.length) {
      const names = businesses.map(name => name.toLowerCase()).join(english ? ' and ' : ' dan ');
      document.querySelector('.profile').append(english ? ` I also manage a ${names}.` : ` Saya juga mengelola ${names}.`);
      document.querySelector('#cv-business h3').textContent = english ? 'Business Operator' : `Pengelola ${businesses.join(' dan ')}`;
      document.querySelector('#cv-business .meta').textContent = english ? businesses.join(' · ') : 'Usaha mandiri';
      if (businesses.length > 1) document.querySelector('#cv-business li').textContent = english ? 'Manage day-to-day business operations.' : 'Mengelola kegiatan operasional usaha sehari-hari.';
    }
  }, { ...data, language });
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => Math.max(...[...document.querySelectorAll('main > section, aside > section')].map(section => section.getBoundingClientRect().bottom)) > document.querySelector('.footer').getBoundingClientRect().top);
  if (overflow) throw new Error('Konten CV melebihi batas satu halaman. Sesuaikan desain CV sebelum deploy.');
  const output = fileURLToPath(new URL(language === 'en' ? 'output/pdf/CV_Made_Oka_Portfolio_EN.pdf' : 'output/pdf/CV_Made_Oka_Portfolio.pdf', root));
  await mkdir(fileURLToPath(new URL('output/pdf/', root)), { recursive: true });
  const bytes = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
  const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  pdf.catalog.set(pdf.context.obj('Lang'), PDFString.of(language));
  await writeFile(output, await pdf.save());
  await copyFile(output, fileURLToPath(new URL(language === 'en' ? 'dist/assets/cv-made-oka-en.pdf' : 'dist/assets/cv-made-oka.pdf', root)));
  console.log(`CV ${language.toUpperCase()} diperbarui: ${data.projects.filter(p => !p.internal).length} proyek publik, ${data.projects.filter(p => p.internal).length} proyek internal.`);
  }
} finally {
  await browser.close();
}
