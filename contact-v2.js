(() => {
  const form = document.querySelector('.skb-contact .contact-form');
  if (!form || form.dataset.initialized) return;
  form.dataset.initialized = 'true';
  const { name, company, phone, email, callback, proposal } = form.elements;
  const status = form.querySelector('.contact-status');

  form.addEventListener('input', () => {
    phone.required = callback.checked;
    email.required = proposal.checked;
    name.setCustomValidity('');
    company.setCustomValidity('');
    phone.setCustomValidity('');
    status.textContent = '';
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const phoneNumber = phone.value.trim();
    const emailAddress = email.value.trim();
    const phoneDigits = phoneNumber.replace(/\D/g, '');
    name.setCustomValidity(name.value.trim() ? '' : 'Укажите имя.');
    company.setCustomValidity(company.value.trim() ? '' : 'Укажите название компании.');

    if (!phoneNumber && !emailAddress) {
      phone.setCustomValidity('Укажите телефон или email.');
    } else if (phoneNumber && (!/^\+?[\d\s().-]+$/.test(phoneNumber) || phoneDigits.length < 7 || phoneDigits.length > 15)) {
      phone.setCustomValidity('Введите телефон с\u00a0кодом города или страны.');
    }
    if (!form.reportValidity()) return;

    const lines = [
      `Имя: ${name.value.trim()}`,
      `Компания: ${company.value.trim()}`,
    ];
    if (phoneNumber) lines.push(`Телефон: ${phoneNumber}`);
    if (emailAddress) lines.push(`Email: ${emailAddress}`);
    if (callback.checked) lines.push('Позвоните мне');
    if (proposal.checked) lines.push('Отправьте КП на почту');

    const subject = encodeURIComponent('Заявка на демо СКБ Техно');
    const body = encodeURIComponent(lines.join('\r\n'));
    status.textContent = 'Проверьте черновик письма и отправьте его из\u00a0почтового приложения.';
    window.location.href = `${form.action}?subject=${subject}&body=${body}`;
  });
})();
