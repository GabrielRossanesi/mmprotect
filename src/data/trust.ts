export interface Insurer {
  id: string;
  name: string;
  logo: string;
  alt: string;
  active: boolean;
  commercialConfirmed: boolean;
  logoAuthorized: boolean;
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

// Confirmar relação comercial, marca vigente e autorização antes de ativar.
export const insurers: Insurer[] = [
  ['porto', 'Porto Seguro'], ['allianz', 'Allianz'], ['tokio', 'Tokio Marine'],
  ['hdi', 'HDI Seguros'], ['bradesco', 'Bradesco Seguros'], ['mapfre', 'MAPFRE'],
  ['zurich', 'Zurich'], ['azul', 'Azul Seguros'], ['suhai', 'Suhai Seguradora'],
  ['yelum', 'Yelum Seguradora'],
].map(([id, name], order) => ({
  id, name, logo: '', alt: name, active: false,
  commercialConfirmed: false, logoAuthorized: false, order,
}));

// Somente conteúdo real revisado e autorizado entra neste cadastro.
export const testimonials: Testimonial[] = [];

export function publishedInsurers(records: Insurer[]) {
  return records.filter((item) => item.active && item.commercialConfirmed && item.logoAuthorized && item.logo.startsWith('/'))
    .sort((a, b) => a.order - b.order);
}

export function publishedTestimonials(records: Testimonial[]) {
  return records.filter((item) => item.active && item.verified && item.publicationAuthorized);
}
