import { chromium } from 'file:///C:/Users/Deoka/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import { mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  for (const language of ['id', 'en']) {
  await page.goto(new URL(language === 'en' ? 'dist/index.html?build-language=en' : 'dist/index.html', root).href);
  const data = await page.evaluate(() => ({
    projects: [...document.querySelectorAll('.project-copy')].map(card => ({
      name: card.querySelector('h3').textContent.trim(),
      description: card.querySelector('p').textContent.trim(),
      links: [...card.querySelectorAll('.project-links a')].map(a => ({ text: a.textContent, href: a.href })),
      technologies: [...card.querySelectorAll('.tag')].map(tag => tag.textContent.trim()).join(', ')
    })),
    businesses: [...document.querySelectorAll('.stats .stat')].filter(stat => ['Berjalan', 'Active'].includes(stat.querySelector('b').textContent.trim())).map(stat => stat.querySelector('span').textContent.trim())
  }));
  await page.goto(new URL('scripts/cv-template.html', root).href);
  await page.evaluate(({ projects, businesses, language }) => {
    const english = language === 'en';
    if (english) {
      document.documentElement.lang = 'en';
      const translations = {
        'Saya merancang pengalaman digital yang cepat, rapi, dan nyaman digunakan.': 'I design fast, polished, and intuitive digital experiences.',
        'Kontak': 'Contact', 'Lokasi': 'Location', 'Tautan': 'Links',
        'Keahlian': 'Skills', 'Sertifikasi': 'Certifications', 'Profil': 'Profile',
        'Proyek Pilihan': 'Selected Projects', 'Pengalaman': 'Experience',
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
      entry.append(links);
      const list = el('ul');
      list.append(el('li', project.description), el('li', project.technologies));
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
  await page.pdf({ path: output, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await copyFile(output, fileURLToPath(new URL(language === 'en' ? 'dist/assets/cv-made-oka-en.pdf' : 'dist/assets/cv-made-oka.pdf', root)));
  console.log(`CV ${language.toUpperCase()} diperbarui: ${data.projects.length} proyek publik.`);
  }
} finally {
  await browser.close();
}
