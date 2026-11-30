import type { Insurer, Testimonial } from './trust';

// Dados fictícios para revisão visual. A publicação de avaliações de exemplo
// depende da opção explícita showTestimonialExamples em trust.ts.
export const demoInsurers: Insurer[] = ['Aurora', 'Horizonte', 'Vértice', 'Álamo', 'Norte', 'Prisma'].map((name, order) => ({
  id: `demo-insurer-${order}`, name, alt: `Marca fictícia ${name}`,
  logo: '', active: true, commercialConfirmed: false, logoAuthorized: false, order,
}));

export const demoTestimonials: Testimonial[] = [
  ['Marina Almeida', 'Consegui entender a diferença entre as coberturas e escolher considerando como uso o carro.'],
  ['Rafael Costa', 'Na renovação, a conversa ajudou a rever a franquia e os limites da apólice.'],
  ['Camila Rocha', 'Tirei minhas dúvidas sobre danos a terceiros antes de decidir pela contratação.'],
  ['André Martins', 'Gostei de receber explicações sobre as opções e o que cada proposta incluía.'],
  ['Beatriz Lima', 'A orientação sobre assistência e carro reserva ajudou na minha escolha.'],
  ['Lucas Pereira', 'Entendi quais informações precisava reunir para solicitar a cotação do meu primeiro seguro.'],
].map(([name, text], index) => ({
  id: `demo-review-${index}`, name, text, rating: index === 3 ? 4 : 5,
  insurance: index % 2 ? 'Renovação de seguro auto' : 'Seguro auto',
  date: '2026-11-01', source: 'Exemplo ilustrativo',
  verified: false, publicationAuthorized: false, active: true,
}));
