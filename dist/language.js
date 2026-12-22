(() => {
  const translations = {
    "Karya": "Work",
    "Tentang": "About",
    "Keahlian": "Skills",
    "Hubungi saya": "Contact me",
    "Kontak": "Contact",
    "Web developer & wirausaha · Sebatu, Bali": "Web developer & entrepreneur · Sebatu, Bali",
    "Saya merancang": "I design",
    "web yang terasa.": "websites that feel right.",
    "Saya Made Oka, web developer yang mengubah ide menjadi pengalaman digital yang cepat, rapi, dan nyaman digunakan.": "I'm Made Oka, a web developer turning ideas into fast, polished, and intuitive digital experiences.",
    "Lihat karya": "View work",
    "Mari bicara": "Let's talk",
    "Unduh CV": "Download CV",
    "Mengelola usaha kos · usaha toko berjalan": "Managing a rental business · retail store operating",
    "Scroll untuk melihat karya": "Scroll to explore my work",
    "01 / KARYA": "01 / WORK",
    "Proyek nyata, dibangun untuk kebutuhan yang nyata.": "Real projects, built for real needs.",
    "Website lembaga · CMS · Development": "Institutional website · CMS · Development",
    "Website resmi lembaga perkreditan desa dengan CMS, pengelolaan konten dan alur persetujuan, simulasi keuangan, informasi Virtual Account nasabah, serta galeri. Proyek telah diserahterimakan dan saya menangani pemeliharaan teknisnya.": "Official website for a village credit institution, featuring a CMS, content management and approval workflows, financial calculators, customer virtual account information, and a gallery. The project has been handed over, and I provide technical maintenance.",
    "Website e-commerce furnitur dengan pencarian dan filter produk, keranjang, akun pelanggan, pemesanan, ulasan produk, pilihan warna, serta pengelolaan stok untuk setiap varian warna.": "Furniture e-commerce website with product search and filters, a shopping cart, customer accounts, ordering, product reviews, color options, and inventory management for each color variant.",
    "Kunjungi website": "Visit website",
    "Lihat kode": "View source",
    "02 / TENTANG": "02 / ABOUT",
    "Kode yang bersih. Pengalaman yang manusiawi.": "Clean code. Human experiences.",
    "Saya percaya website terbaik lahir dari perpaduan logika, empati, dan perhatian pada detail.": "I believe the best websites combine logic, empathy, and attention to detail.",
    "Selain mengembangkan kemampuan sebagai web developer, saya juga mengelola usaha kos dan usaha toko. Pengalaman tersebut membantu saya memahami kebutuhan bisnis secara langsung dan membangun solusi digital yang praktis, mudah digunakan, serta relevan bagi penggunanya.": "Alongside my work as a web developer, I manage a rental business and a retail store. This experience helps me understand business needs firsthand and build practical, user-friendly digital solutions.",
    "Proyek publik": "Public projects",
    "Berjalan": "Active",
    "Usaha kos": "Rental business",
    "Usaha toko": "Retail store",
    "03 / KEAHLIAN": "03 / SKILLS",
    "Dari konsep hingga website yang siap digunakan.": "From concept to a website ready to use.",
    "Membangun website responsif menggunakan HTML, CSS, dan JavaScript.": "Building responsive websites using HTML, CSS, and JavaScript.",
    "UI/UX Dasar": "UI/UX Fundamentals",
    "Menyusun tampilan yang jelas, nyaman digunakan, dan konsisten pada desktop maupun mobile.": "Designing clear, intuitive, and consistent interfaces for desktop and mobile.",
    "Mempublikasikan dan memperbarui website menggunakan Git Bash serta Cloudflare.": "Publishing and updating websites using Git Bash and Cloudflare.",
    "Punya ide menarik?": "Have an interesting idea?",
    "Mari bangun sesuatu yang berarti.": "Let's build something meaningful.",
    "Berbasis di Sebatu, Tegallalang, Gianyar. Saya terbuka untuk kolaborasi digital, pengembangan website, dan peluang bisnis yang relevan.": "Based in Sebatu, Tegallalang, Gianyar. I'm open to digital collaboration, web development, and relevant business opportunities.",
    "madeoka1stone. Dibuat dengan perhatian pada detail.": "madeoka1stone. Built with attention to detail."
  };

  const attributeTranslations = {
    "Pilihan bahasa": "Language selection",
    "Buka website LPD Desa Adat Sebatu": "Open LPD Desa Adat Sebatu website",
    "Tampilan beranda website LPD Desa Adat Sebatu": "LPD Desa Adat Sebatu homepage",
    "Buka website RuangRupa": "Open RuangRupa website",
    "Tampilan RuangRupa Furniture": "RuangRupa Furniture website"
  };

  const textNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement.closest('script, style')) continue;
    const original = node.nodeValue;
    const translation = node.parentElement.dataset.en || translations[original.trim()];
    if (translation) textNodes.push({ node, original, english: original.replace(original.trim(), translation) });
  }

  const attributes = [];
  for (const element of document.querySelectorAll('[aria-label], [alt]')) {
    for (const name of ['aria-label', 'alt']) {
      const original = element.getAttribute(name);
      if (attributeTranslations[original]) attributes.push({ element, name, original, english: attributeTranslations[original] });
    }
  }

  const buttons = document.querySelectorAll('[data-language]');
  function setLanguage(language) {
    const english = language === 'en';
    document.documentElement.lang = english ? 'en' : 'id';
    document.title = english ? 'madeoka1stone — Web Developer & Entrepreneur' : 'madeoka1stone — Web Developer & Wirausaha';
    for (const item of textNodes) item.node.nodeValue = english ? item.english : item.original;
    for (const item of attributes) item.element.setAttribute(item.name, english ? item.english : item.original);
    for (const button of buttons) {
      if (button.dataset.language === language) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
    for (const link of document.querySelectorAll('a[download]')) {
      if (!link.getAttribute('href').startsWith('assets/cv-made-oka')) continue;
      link.href = english ? 'assets/cv-made-oka-en.pdf' : 'assets/cv-made-oka.pdf';
      link.download = english ? 'CV-I-Made-Oka-Vivikananda-EN.pdf' : 'CV-I-Made-Oka-Vivikananda.pdf';
    }
  }

  // The Indonesian HTML is the source for the static English build.
  if (new URLSearchParams(location.search).get('build-language') === 'en' && location.protocol === 'file:') setLanguage('en');
})();
