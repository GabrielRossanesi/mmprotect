function whatsappNumber(value?: string) {
  const number = value?.replace(/[\s()+-]/g, '') ?? '';
  if (number && !/^55[1-9]{2}(?:9\d{8}|[2-5]\d{7})$/.test(number)) {
    throw new Error('PUBLIC_WHATSAPP_NUMBER deve conter 55, DDD e um número brasileiro válido.');
  }
  return number;
}

function socialUrl(value: string | undefined, domain: string) {
  if (!value?.trim()) return '';
  const url = new URL(value.trim());
  if (url.protocol !== 'https:' || ![domain, `www.${domain}`].includes(url.hostname) || url.pathname === '/' || url.username || url.password) {
    throw new Error(`Informe o perfil oficial em ${domain}.`);
  }
  return url.href;
}

function tagId(value: string | undefined, pattern: RegExp, key: string) {
  const id = value?.trim() ?? '';
  if (id && !pattern.test(id)) throw new Error(`Formato inválido para ${key}.`);
  return id;
}

const phone = whatsappNumber(import.meta.env.PUBLIC_WHATSAPP_NUMBER || '5511954454911');

export const company = {
  name: 'MM Protect Corretora de Seguros',
  title: 'MM Protect | Seguro Auto e Corretora de Seguros',
  description: 'Encontre opções de seguro auto com a MM Protect Corretora de Seguros. Compare coberturas e solicite uma cotação personalizada para seu veículo.',
  whatsapp: phone,
  phoneLabel: `(${phone.slice(2, 4)}) ${phone.slice(4, -4)}-${phone.slice(-4)}`,
  whatsappUrl: phone ? `https://wa.me/${phone}?text=${encodeURIComponent('Olá! Quero saber mais sobre seguro auto com a MM Protect.')}` : '',
  email: import.meta.env.PUBLIC_CONTACT_EMAIL?.trim() || 'marcel@mmprotect.com.br',
  privacyEmail: import.meta.env.PUBLIC_PRIVACY_EMAIL?.trim() || 'marcel@mmprotect.com.br',
  local: {
    serviceArea: import.meta.env.PUBLIC_SERVICE_AREA?.trim() || '',
    openingHours: import.meta.env.PUBLIC_OPENING_HOURS?.trim() || '',
    googleBusinessUrl: import.meta.env.PUBLIC_GOOGLE_BUSINESS_URL?.trim() || '',
  },
  socials: [
    { label: 'Instagram', href: socialUrl(import.meta.env.PUBLIC_INSTAGRAM_URL, 'instagram.com') },
    { label: 'Facebook', href: socialUrl(import.meta.env.PUBLIC_FACEBOOK_URL, 'facebook.com') },
  ].filter(({ href }) => href),
  legal: {
    name: import.meta.env.PUBLIC_LEGAL_NAME?.trim() || '',
    cnpj: import.meta.env.PUBLIC_CNPJ?.trim() || '',
    address: import.meta.env.PUBLIC_ADDRESS?.trim() || '',
    registration: import.meta.env.PUBLIC_BROKER_REGISTRATION?.trim() || '',
  },
};

export const marketing = {
  gtm: tagId(import.meta.env.PUBLIC_GTM_ID, /^GTM-[A-Z0-9]+$/, 'PUBLIC_GTM_ID'),
  ga4: tagId(import.meta.env.PUBLIC_GA4_ID, /^G-[A-Z0-9]+$/, 'PUBLIC_GA4_ID'),
  ads: tagId(import.meta.env.PUBLIC_GOOGLE_ADS_ID, /^AW-\d+$/, 'PUBLIC_GOOGLE_ADS_ID'),
  meta: tagId(import.meta.env.PUBLIC_META_PIXEL_ID, /^\d{8,20}$/, 'PUBLIC_META_PIXEL_ID'),
};

export const hasMarketing = Object.values(marketing).some(Boolean);

export const navigation = [
  { label: 'Início', id: 'inicio' },
  { label: 'Produtos', id: 'produtos' },
  { label: 'Sobre nós', id: 'sobre' },
  { label: 'Dúvidas frequentes', id: 'duvidas' },
  { label: 'Contato', id: 'contato' },
];
