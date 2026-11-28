# Entrega do site institucional

MM Protect Corretora de Seguros · 27 de novembro de 2026

## Marca, conteúdo e conversão

O dourado do monograma oficial serviu de base para a paleta. Grafite, branco e tons minerais fazem contraste com as fotografias automotivas ao entardecer. O hero adapta o recorte ao dispositivo. No desktop, o texto ocupa a parte escura da fotografia. No celular, a oferta e o CTA aparecem antes do recorte do carro. A edição do logotipo foi feita em arquivos derivados. As fotografias são ilustrações produzidas para o projeto.

A página parte da rotina do motorista e mostra exemplos de imprevistos antes de explicar sete coberturas possíveis. O texto apresenta a corretora como intermediária da contratação e esclarece a variação de condições por apólice. As perguntas tratam de preço, aceitação, franquia, renovação e assistência. [Seguro de automóveis, SUSEP](https://www.gov.br/susep/pt-br/copy_of_planos-e-produtos/seguros/seguro-de-automoveis/)

Os CTAs levam à cotação desde o hero, as coberturas, a jornada e o encerramento. O formulário pede cinco informações e prepara a conversa no WhatsApp. O atalho flutuante preserva espaço para a leitura no celular. O formulário valida os campos, vincula os erros aos controles e orienta o foco para a primeira correção.

## Implementação

- Astro 7, TypeScript e CSS próprio. A geração é estática, com fontes Bricolage Grotesque e Inter hospedadas junto ao site. O JavaScript cliente cuida de menu, cotação, mensuração e movimento.
- GSAP e ScrollTrigger carregados na primeira rolagem, com transições de entrada, sequência visual das etapas, parallax discreto e respeito à preferência por movimento reduzido. [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/) · [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- Título, descrição, um H1 por página, Open Graph, favicon, `InsuranceAgency`, canonical configurável, sitemap, robots, `llms.txt`, 404 e política de privacidade.
- Mensuração opcional com `dataLayer`, UTMs em sessão sob consentimento e IDs centralizados. A política descreve os dados da cotação e o uso de serviços externos. [Guia de cookies da ANPD](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf)

## Skills e revisão

Foram aplicadas Sites para estruturar e verificar o projeto local, ImageGen para as fotografias, unslop-ui para revisar a interface, accessibility-review para acessibilidade e finalizar-projeto para o fechamento técnico. A revisão unslop-ui preservou a indicação de seguro auto no hero, a numeração das três etapas, os ícones funcionais e as máscaras das fotografias. A revisão visual corrigiu quebras de títulos e ajustou o equilíbrio das linhas.

As skills específicas Frontend Design da Anthropic, GSAP/ScrollTrigger, Copywriting, Page CRO, SEO Audit, Web Design Guidelines e Playwright não foram localizadas. A direção de arte, a copy, o CRO, o SEO e a revisão de interface foram aplicados manualmente. As validações usaram Playwright, axe-core e Lighthouse, além da documentação oficial do GSAP.

## Validação e performance

O lint e o build foram concluídos. O typecheck verificou 20 arquivos com zero erros ou avisos. A auditoria do npm registrou zero vulnerabilidades no lockfile.

Os 13 testes do Playwright passaram. Foram verificadas as larguras de 360, 375, 390, 768, 1024, 1440 e 1920 px, sem rolagem horizontal. Foram exercitados navegação por teclado, menu com e sem JavaScript, FAQ, foco e mensagens de erro, cópia da cotação, movimento reduzido e arquivos de SEO. O axe-core retornou zero violações nos quatro cenários verificados. A leitura em leitor de tela fica para uma verificação complementar.

A integração de WhatsApp e marketing usou dados de teste em um build separado. As requisições externas foram interceptadas. O teste verificou destinatário e mensagem, ausência de dados do formulário no `dataLayer`, recusa, consentimento por categoria, revogação e preservação de UTMs permitidas.

As medições abaixo são do Lighthouse 13.6.0 no Edge 158, em duas execuções de laboratório sobre o build estático servido em HTTPS local, uma por perfil. O ambiente HTTP inicial injetava um script externo. O HTTPS local deixou a execução restrita aos recursos do projeto. Nenhuma tag opcional foi ativada durante a medição.

| Perfil | Desempenho | Acessibilidade | Boas práticas | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| Mobile | 98 | 100 | 100 | 100 | 2,479 s | 0,0014 | 63 ms |
| Desktop | 100 | 100 | 100 | 100 | 0,566 s | 0,0015 | 0 ms |

O menu nativo e o pré-carregamento da fonte principal reduziram o deslocamento de layout. O AVIF do hero usado na auditoria mobile reduziu o arquivo de 63,9 kB para 37,9 kB, com WebP como alternativa. A meta de LCP de 2,5 s foi atingida no laboratório. O INP de campo depende de interações reais no domínio publicado. [INP, web.dev](https://web.dev/articles/inp)

As capturas e os relatórios gerados ficam no diretório local `artifacts/`.

- Capturas completas em [desktop, 1440 px](artifacts/screenshots/desktop-completo.png) e [mobile, 390 px](artifacts/screenshots/mobile-completo.png).
- Primeira dobra em [desktop](artifacts/screenshots/desktop-hero.png) e [mobile](artifacts/screenshots/mobile-hero.png).
- Relatórios Lighthouse [desktop](artifacts/lighthouse/desktop.html) e [mobile](artifacts/lighthouse/mobile.html).

## O que falta antes da publicação

1. Informar e validar de ponta a ponta o WhatsApp oficial. A prévia atual permite copiar a mensagem de cotação.
2. Informar o domínio HTTPS, a razão social, o CNPJ, o endereço, o registro aplicável à corretora, os e-mails oficiais e os perfis das redes sociais. Registros e links opcionais aparecem conforme forem configurados.
3. Completar a política de privacidade com identificação e canal do controlador, bases legais, prazos de retenção, compartilhamentos e práticas reais de atendimento, hospedagem e publicidade. Validar o texto com os responsáveis da empresa.
4. Quando houver campanha, configurar os IDs oficiais e conferir as regras de consentimento e os eventos nas plataformas. A confirmação de contratação deve vir do atendimento ou do CRM.

Para evoluir, a corretora pode conciliar a origem do contato com propostas e contratos em um CRM e medir Web Vitals no domínio publicado. A implementação e o procedimento para Vercel estão no [README](README.md).

## Revisão de interface com unslop-ui

| Regra | Antes | Depois | Mantidos de propósito |
|---|---:|---:|---:|
| U1 Rótulo de seção, revisão manual | 1 | 0 | 0 |
| U3 Textos de apoio, revisão manual | 6 | 1 | 1 |
| U4 Explicações redundantes, revisão manual | 3 | 0 | 0 |
| U8 Títulos em forma de slogan, revisão manual | 5 | 0 | 0 |
| U11 Ícone decorativo no formulário, revisão manual | 1 | 0 | 0 |
| U17 Gradientes ou contornos, contador da skill | 6 | 7 | 7 |

**Reescritas**

- “Seu carro protegido. Sua vida em movimento.” → “Compare opções de seguro auto” (U8).
- “Compare opções de seguro auto para o seu veículo, sua rotina e seu orçamento com a orientação da MM Protect.” → “Entenda coberturas, franquias e preços antes de contratar ou renovar.” (U3).
- “Quero proteger meu veículo” → “Cotar seguro auto” (unslop 31).
- “Proteja o que você conquistou.” → “Que riscos vale cobrir?” (U8).
- “Do caminho para o trabalho às viagens de fim de semana, seu carro faz parte da sua rotina. Uma colisão, um roubo ou uma pane podem mudar seus planos e pesar no orçamento.” → “Uma colisão, um furto ou danos a terceiros podem pesar no orçamento. Pense nas despesas que você teria mais dificuldade para cobrir.” (unslop 28).
- “Tenha com quem contar na escolha do seguro.” → “Como a corretora ajuda” (U8).
- “Proteção começa com confiança.” → “Sobre a MM Protect” (U8).
- “A estrada é imprevisível. Prepare-se para o caminho.” → “Primeiro seguro ou renovação?” (U8).
- “Quero cotar meu seguro auto” → “Solicitar cotação” (unslop 31).
- “O atendimento pelo WhatsApp está indisponível neste site. Você pode copiar a mensagem.” → “O atendimento pelo WhatsApp está indisponível neste site.” (U4).

**Mantidos de propósito**

- O texto de apoio do início informa o que será comparado e contempla contratação e renovação (U3).
- Os números da jornada mostram a ordem da cotação à contratação (U2).
- Os ícones do WhatsApp flutuante, da abertura das perguntas e do fechamento do diálogo identificam ações. Os campos conservam rótulos visíveis e a observação sobre processamento local (U7, U11).
- Os candidatos de U17 incluem as máscaras neutras de contraste das fotografias, a seta do seletor e o indicador de foco. A máscara adicionada sustenta a leitura do cabeçalho no topo. A sombra ornamental do botão flutuante foi retirada.
