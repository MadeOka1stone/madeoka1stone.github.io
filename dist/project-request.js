(() => {
  const english = document.documentElement.lang === 'en';
  function track(action, source) {
    try {
      if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
      fetch('/_click', {
        method: 'POST',
        body: [action, english ? 'en' : 'id', source].join(':'),
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        keepalive: true,
        redirect: 'error'
      }).catch(() => {});
    } catch {
      // Tracking must never interrupt navigation or form submission.
    }
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    if (link.protocol === 'mailto:') track('email', 'link');
    else if (link.hostname === 'wa.me') track('whatsapp', 'link');
    else if (link.hasAttribute('download') && /\/cv-made-oka(-en)?\.pdf$/.test(link.pathname)) {
      track('cv', 'link');
    }
  }, true);

  const form = document.querySelector('#project-request');
  if (!form) return;
  const status = document.querySelector('#request-status');
  const labels = english
    ? ['Name', 'Email', 'Service', 'Estimated budget', 'Target timeline', 'Project requirements']
    : ['Nama', 'Email', 'Layanan', 'Perkiraan anggaran', 'Target waktu', 'Kebutuhan proyek'];
  const subject = english ? 'Project inquiry — madeoka1stone' : 'Permintaan proyek — madeoka1stone';

  const requiredText = [
    ['name', english ? 'Enter your name.' : 'Masukkan nama Anda.'],
    ['description', english ? 'Describe your project requirements.' : 'Jelaskan kebutuhan proyek Anda.']
  ];
  for (const [name] of requiredText) {
    const field = form.elements.namedItem(name);
    field.addEventListener('input', () => {
      if (!field.value.trim() || !field.hasAttribute('aria-invalid')) return;
      document.getElementById(field.id + '-error').remove();
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const read = name => form.elements.namedItem(name).value.trim();
    const empty = english ? 'To be discussed' : 'Diskusikan bersama';
    const invalid = requiredText.find(([name]) => !read(name));
    if (invalid) {
      const [name, message] = invalid;
      const field = form.elements.namedItem(name);
      const id = field.id + '-error';
      if (!document.getElementById(id)) {
        const error = document.createElement('span');
        error.id = id;
        error.className = 'field-error';
        error.textContent = message;
        field.after(error);
      }
      status.textContent = '';
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', id);
      field.focus({ preventScroll: true });
      field.scrollIntoView({ block: 'center', behavior: 'instant' });
      return;
    }
    const values = [
      read('name'), read('email'), form.elements.service.selectedOptions[0].textContent.trim(),
      read('budget') || empty, read('timeline') || empty, read('description')
    ];
    const body = [
      english ? 'Hello Made Oka, I would like to discuss a project.' : 'Halo Made Oka, saya ingin mendiskusikan sebuah proyek.',
      '',
      ...values.map((value, index) => labels[index] + ': ' + value)
    ].join('\n');
    if (event.submitter?.value === 'email') {
      track('email', 'form');
      window.location.href = 'mailto:deokaxiaoyan@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    } else {
      track('whatsapp', 'form');
      const portfolio = english ? 'https://madeoka1stone.com/en/' : 'https://madeoka1stone.com/';
      const draft = body + '\n\n' + portfolio;
      window.open('https://wa.me/6285157166194?text=' + encodeURIComponent(draft), '_blank', 'noopener,noreferrer');
    }
    status.textContent = english ? 'Message draft prepared. Review it and send it in your chosen app.' : 'Draf pesan telah disiapkan. Periksa dan kirim melalui aplikasi pilihan Anda.';
  });
  for (const button of form.querySelectorAll('button[type="submit"]')) button.disabled = false;
})();
