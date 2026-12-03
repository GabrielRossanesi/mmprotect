export interface Insurer {
  id: string;
  name: string;
  logo: string;
  alt: string;
  active: boolean;
  commercialConfirmed: boolean;
  logoAuthorized: boolean;
  referenceOnly?: boolean;
  sourceUrl?: string;
  logoWidth?: number;
  logoHeight?: number;
  order: number;
}

export interface Testimonial {
  id: string;
  name: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  insurance: string;
  date?: string;
  source?: string;
  sourceUrl?: string;
  verified: boolean;
  publicationAuthorized: boolean;
  active: boolean;
}

// Exibição de referência solicitada pelo responsável pelo site.
// Não representa confirmação de vínculo comercial com a MM Protect.
export const insurers: Insurer[] = [
  { id: 'porto', name: 'Porto Seguro', logoWidth: 140, sourceUrl: 'https://www.portoseguro.com.br/' },
  { id: 'allianz', name: 'Allianz', logoWidth: 152, sourceUrl: 'https://www.allianz.com.br/' },
  { id: 'tokio', name: 'Tokio Marine', logoWidth: 176, sourceUrl: 'https://www.tokiomarine.com.br/' },
  { id: 'hdi', name: 'HDI Seguros', logoWidth: 96, logoHeight: 56, sourceUrl: 'https://www.hdiseguros.com.br/' },
  { id: 'bradesco', name: 'Bradesco Seguros', logoWidth: 176, sourceUrl: 'https://www.bradescoseguros.com.br/clientes' },
  { id: 'mapfre', name: 'MAPFRE', logoWidth: 176, sourceUrl: 'https://www.mapfre.com/en/' },
  { id: 'zurich', name: 'Zurich', logoWidth: 152, sourceUrl: 'https://www.zurich.com.br/' },
  { id: 'yelum', name: 'Yelum Seguradora', logoWidth: 128, sourceUrl: 'https://www.yelumseguros.com.br/' },
].map((item, order) => ({
  ...item, logo: `/brand/insurers/${item.id}.${item.id === 'tokio' ? 'png' : 'svg'}`, alt: item.name, active: true,
  commercialConfirmed: false, logoAuthorized: true, referenceOnly: true, order,
}));

// Somente conteúdo real revisado e autorizado entra neste cadastro.
export const testimonials: Testimonial[] = [];

// Temporário: exemplos autorizados para validar o layout publicado.
// Os depoimentos reais elegíveis sempre têm prioridade sobre os exemplos.
export const showTestimonialExamples = true;

export function publishedInsurers(records: Insurer[]) {
  return records.filter((item) => item.active && (item.commercialConfirmed || item.referenceOnly) && item.logoAuthorized && item.logo.startsWith('/'))
    .sort((a, b) => a.order - b.order);
}

export function publishedTestimonials(records: Testimonial[]) {
  return records.filter((item) => item.active && item.verified && item.publicationAuthorized);
}
