import { track } from './marketing';

type Field = HTMLInputElement | HTMLSelectElement;

const leadLabels: Record<string, string> = {
  primeiro_seguro: 'Primeiro seguro',
  renovacao: 'Renovação',
  pesquisa: 'Estou pesquisando opções',
};

function phoneDigits(value: string) {
  const digits = value.replace(/\D/g, '');
  return /^55\d{10,11}$/.test(digits) ? digits.slice(2) : digits;
}

function formattedPhone(value: string) {
  const local = phoneDigits(value);
  return `(${local.slice(0, 2)}) ${local.slice(2, -4)}-${local.slice(-4)}`;
}

function errorFor(field: Field, yearLimit: number) {
  const value = field.value.trim();
  switch (field.name) {
    case 'name': return value.length >= 2 && /\p{L}/u.test(value) ? '' : 'Informe seu nome.';
    case 'vehicle': return value.length >= 2 ? '' : 'Informe a marca e o modelo do veículo.';
    case 'phone': return /^[+\d\s().-]+$/.test(value) && /^[1-9]{2}(?:9\d{8}|[2-5]\d{7})$/.test(phoneDigits(value)) ? '' : 'Informe um número com DDD, como (11) 91234-5678.';
    case 'year': return /^\d{4}$/.test(value) && Number(value) >= 1900 && Number(value) <= yearLimit ? '' : `Informe um ano entre 1900 e ${yearLimit}.`;
    case 'type': return Object.hasOwn(leadLabels, value) ? '' : 'Selecione o tipo de contratação.';
    default: return '';
  }
}

function showError(field: Field, error: string) {
  if (error) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  const message = document.getElementById(`${field.id}-error`);
  if (message) {
    message.textContent = error;
    message.hidden = !error;
  }
}

export function initQuote() {
  const form = document.querySelector<HTMLFormElement>('#quote-form');
  const fieldset = form?.querySelector<HTMLFieldSetElement>('fieldset');
  if (!form || !fieldset) return;
  const fields = Array.from(fieldset.querySelectorAll<Field>('input, select'));
  const status = fieldset.querySelector('[data-quote-status]');
  const yearLimit = Number(form.dataset.yearLimit);
  const recipient = form.dataset.whatsappNumber;
  const preview = document.querySelector<HTMLDialogElement>('#quote-preview');
  const messageField = document.querySelector<HTMLTextAreaElement>('#quote-message');
  const copyStatus = preview?.querySelector<HTMLElement>('[data-copy-status]');
  let started = false;

  function checkChanged(event: Event) {
    const field = event.target;
    if (status) status.textContent = '';
    if ((field instanceof HTMLInputElement || field instanceof HTMLSelectElement) && field.hasAttribute('aria-invalid')) {
      showError(field, errorFor(field, yearLimit));
    }
    if (!started) {
      started = true;
      track('quote_form_start', { cta_location: 'quote_form' });
    }
  }

  form.addEventListener('input', checkChanged);
  form.addEventListener('change', checkChanged);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let firstInvalid: Field | undefined;
    for (const field of fields) {
      const error = errorFor(field, yearLimit);
      showError(field, error);
      if (error) firstInvalid ??= field;
    }
    if (firstInvalid) {
      if (status) status.textContent = 'Confira os campos sinalizados para continuar.';
      firstInvalid.focus();
      return;
    }
    if (status) status.textContent = '';

    const values = new FormData(form);
    const value = (key: string) => String(values.get(key) ?? '').trim();
    const leadType = value('type');
    const message = [
      'Olá! Gostaria de solicitar uma cotação de seguro auto com a MM Protect.',
      '',
      `Nome: ${value('name')}`,
      `WhatsApp: ${formattedPhone(value('phone'))}`,
      `Veículo: ${value('vehicle')}`,
      `Ano: ${value('year')}`,
      `Tipo de contratação: ${leadLabels[leadType]}`,
    ].join('\n');

    if (recipient) {
      const details = { cta_location: 'quote_form', lead_type: leadType };
      track('quote_form_submit', details);
      track('whatsapp_click', details);
      window.location.assign(`https://wa.me/${recipient}?text=${encodeURIComponent(message)}`);
    } else if (preview && messageField) {
      messageField.value = message;
      preview.showModal();
    }
  });

  preview?.querySelector('[data-copy-quote]')?.addEventListener('click', async () => {
    if (!messageField || !copyStatus) return;
    try {
      await navigator.clipboard.writeText(messageField.value);
      copyStatus.textContent = 'Mensagem copiada.';
    } catch {
      messageField.focus();
      messageField.select();
      copyStatus.textContent = 'Mensagem selecionada. Use o comando de copiar do seu dispositivo.';
    }
  });
  preview?.addEventListener('close', () => {
    if (messageField) messageField.value = '';
    if (copyStatus) copyStatus.textContent = '';
  });

  form.noValidate = true;
  fieldset.disabled = false;
}
