# MM Protect Corretora de Seguros

Site institucional em português brasileiro voltado à cotação de seguro auto. O projeto gera páginas estáticas com Astro e TypeScript, usa CSS próprio e carrega GSAP com ScrollTrigger para transições e parallax. O formulário prepara a mensagem no navegador e abre o WhatsApp quando o destinatário oficial está configurado.

## Executar localmente

Requisitos de execução do projeto incluem Node.js 22.23.4 ou superior e npm.

```powershell
npm ci
npm run dev
```

Abra o endereço local exibido pelo Astro. Para conferir o build de produção, use `npm run build` e depois `npm run preview -- --host 127.0.0.1 --port 4173`. Se o ambiente do terminal restringir gravações no perfil do Windows, use `$env:ASTRO_TELEMETRY_DISABLED = '1'` antes dos comandos do Astro.

## Configuração comercial e SEO

Os contatos oficiais informados pelo responsável estão configurados em `src/config.ts`: WhatsApp `+55 11 95445-4911` e e-mail `marcel@mmprotect.com.br`. As variáveis `PUBLIC_*` podem substituir esses padrões e aparecem no código entregue ao navegador. Identificação cadastral, endereço e redes continuam opcionais e só devem ser preenchidos com informações confirmadas.

| Variável | Uso |
|---|---|
| `PUBLIC_SITE_URL` | Origem HTTPS oficial. Só entra no build indexável quando `PUBLIC_ALLOW_INDEXING=true`. |
| `PUBLIC_ALLOW_INDEXING` | Está `false` por preferência do responsável, até a substituição das avaliações fictícias pelas reais. |
| `PUBLIC_WHATSAPP_NUMBER` | Número oficial da corretora com 55, DDD e número. Ativa o redirecionamento do formulário, o atalho flutuante e os links diretos. |
| `PUBLIC_CONTACT_EMAIL` e `PUBLIC_PRIVACY_EMAIL` | Contato comercial e canal de privacidade, respectivamente. |
| `PUBLIC_INSTAGRAM_URL` e `PUBLIC_FACEBOOK_URL` | URLs completas dos perfis oficiais. |
| `PUBLIC_LEGAL_NAME`, `PUBLIC_CNPJ`, `PUBLIC_ADDRESS`, `PUBLIC_BROKER_REGISTRATION` | Identificação comercial e cadastral confirmada pela corretora. |
| `PUBLIC_GTM_ID`, `PUBLIC_GA4_ID`, `PUBLIC_GOOGLE_ADS_ID`, `PUBLIC_META_PIXEL_ID` | IDs oficiais dos serviços opcionais de mensuração e publicidade. |

O formulário valida os cinco campos, monta a mensagem no dispositivo e abre `wa.me/5511954454911` com o texto preenchido. A pessoa revisa e envia no WhatsApp. O site não envia mensagens automaticamente nem salva os campos em um backend. O rodapé oferece WhatsApp, telefone e e-mail.

## Mensuração e consentimento

- `contact_click` registra intenção de contato. `whatsapp_click` indica a abertura do canal. `quote_form_start` registra a primeira edição e `quote_form_submit` indica que os campos foram validados e o navegador iniciou a abertura da conversa. O envio no WhatsApp e a contratação exigem confirmação fora do site.
- `coverage_view` registra a visualização da seção de coberturas e `faq_open` a abertura de uma pergunta. Os parâmetros usam posições de CTA, tipo de lead e identificador da pergunta quando pertinentes. O código exclui os campos pessoais da cotação de todos os eventos.
- As UTMs autorizadas ficam limitadas à sessão e a parâmetros de campanha com formato de identificador. Use identificadores de campanha sem dados pessoais. Antes de abrir as tags opcionais, o site remove a query da URL do navegador.
- Com IDs configurados, as tags optativas começam desativadas. GA4 carrega após consentimento para análise. Google Ads e Meta Pixel carregam após consentimento para publicidade. O GTM carrega apenas com as duas autorizações e assume a integração dos serviços nesse caso. Para coleta em categorias individuais, configure os respectivos IDs diretos.
- Configure no GTM os controles de consentimento para cada tag e revise no Tag Assistant. Use eventos explícitos do `dataLayer`, desative captura automática de interações de formulário e correspondência automática de dados. Prepare as conversões de Ads e Meta com as configurações oficiais aprovadas para a campanha.

Documentação de referência para configuração do Google. [Modo de consentimento](https://developers.google.com/tag-platform/security/guides/consent)

## Build, testes e Vercel

```powershell
npm run lint
npm run typecheck
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

Com a prévia ativa em outro terminal, rode `npm test` e `npm run audit:performance`. Os scripts leem `QA_URL` e `CHROME_PATH`. O Playwright usa Edge por padrão. O Lighthouse usa o Chrome encontrado ou o executável informado em `CHROME_PATH`. Para prévias HTTPS no loopback com certificado temporário, `QA_TLS_SPKI` aceita a impressão SHA-256 da chave pública em Base64 e `NODE_EXTRA_CA_CERTS` aponta para o certificado PEM usado nas requisições do Node. O teste adicional de integração usa `QA_CONFIGURED_URL` para um build de teste separado com domínio e número de demonstração. O teste intercepta as requisições externas.

Para um deploy autorizado na Vercel, importe o projeto com preset **Astro**, build `npm run build` e saída `dist`. Cadastre os valores oficiais no ambiente de produção e gere o build novamente. Confira o domínio, a política de privacidade, as rotas, os metadados e o destinatário de WhatsApp antes de ativar campanhas. Em ambientes de prévia, deixe `PUBLIC_SITE_URL` vazio para mantê-los fora do índice. [Guia oficial Astro para Vercel](https://docs.astro.build/en/guides/deploy/vercel/)

## Estrutura

- `src/pages/` contém a página institucional, a política de privacidade, a página 404 e as rotas de rastreamento.
- `src/config.ts` reúne identidade, contato, redes, dados oficiais e tags. `src/content.ts` concentra coberturas, etapas e FAQ.
- `src/scripts/` contém navegação, validação do formulário, mensuração e movimento.
- `public/brand/` contém derivados do logotipo oficial de `image/`. `public/media/` contém fotografias ilustrativas geradas para o projeto, em AVIF e WebP.
- `tests/` contém o teste automatizado. As capturas e os relatórios gerados pela validação ficam no diretório local `artifacts/`.

## Seguradoras e avaliações

Edite `src/data/trust.ts`. A faixa exibe oito marcas reais como referências sob o título “Seguradoras no Brasil”, conforme a solicitação do responsável pelo site. `referenceOnly: true` permite essa exibição sem declarar vínculo comercial. `commercialConfirmed` continua falso. Para apresentar a marca como uma opção da corretora, confirme o vínculo antes de remover `referenceOnly` e ativar `commercialConfirmed`. `active`, `logoAuthorized` e o caminho local em `logo` controlam a publicação. `logoWidth` equilibra os tamanhos sem deformar as proporções. Os arquivos e suas origens estão documentados em `public/brand/insurers/SOURCES.md`.

As avaliações reais usam `id`, `name`, `rating` (1 a 5), `text`, `insurance`, `active`, `verified` e `publicationAuthorized`. Os dois últimos campos documentam conferência da origem e autorização de publicação. Só ative após essa conferência. `date` usa AAAA-MM-DD e é opcional, assim como `source` e `sourceUrl` (HTTPS). Avaliações reais elegíveis têm prioridade sobre os exemplos.

Os seis depoimentos fictícios estão em `src/data/trust-demo.ts`. Por preferência do responsável, `showTestimonialExamples = true` em `src/data/trust.ts` mantém os seis exemplos em produção para revisão, com aviso na seção e a origem “Exemplo ilustrativo” em cada card. Eles continuam sem status de verificação e não geram dados estruturados `Review` ou `AggregateRating`. Para encerrar a demonstração, mude a opção para `false`; sem registros reais elegíveis, a seção fica oculta em produção. No desenvolvimento, o cadastro vazio conserva os exemplos para revisão. A faixa de seguradoras reais aparece nos dois ambientes. Para verificar as interações, rode `node --test tests/trust.test.mjs` com `QA_DEV_URL` apontando para o dev server e `QA_URL` para o build servido localmente.

O carrossel usa rolagem nativa, toque, botões e teclas direcionais. A faixa usa GSAP, pausa com mouse, foco, botão, aba oculta ou seção fora da tela. Com movimento reduzido, a faixa fica estática e pode ser percorrida horizontalmente.

A estrutura de avaliações pode receber um adaptador de Google Business Profile no futuro, com acesso autorizado e regras de atribuição, armazenamento e atualização revisadas conforme as políticas do serviço. Os registros atuais são editados manualmente.

## Indexação e informações locais

O dev server e os builds com `VERCEL_ENV=preview` geram `noindex`, robots bloqueado e sitemap vazio mesmo se houver uma origem cadastrada. A indexação de produção permanece bloqueada por preferência expressa do responsável, até receber as avaliações reais. `PUBLIC_ALLOW_INDEXING=false` mantém `noindex`, robots bloqueado e sitemap vazio. Depois de substituir os exemplos por avaliações reais autorizadas, ative `PUBLIC_ALLOW_INDEXING=true` e informe `PUBLIC_SITE_URL`. A origem padrão preparada é `https://mmprotect.vercel.app`. CNPJ, endereço e registro continuam pendentes e não são presumidos.

`PUBLIC_SERVICE_AREA`, `PUBLIC_OPENING_HOURS` e `PUBLIC_GOOGLE_BUSINESS_URL` reservam os dados para uma futura exibição local. Cadastre informações verificadas antes de incorporar região e horários à página e ao schema. O telefone, endereço e redes já usam os campos existentes.

O evento `quote_cta_click` identifica a intenção de iniciar uma cotação, com `cta_location`. O formulário conserva `quote_form_start`, `quote_form_submit` e `whatsapp_click`. A solicitação recebida e o contrato dependem da confirmação do atendimento. Os eventos do site usam uma lista fixa de parâmetros e excluem o conteúdo dos campos pessoais.

## Motion

`src/scripts/schedule-motion.ts` mantém o título, o logo e os CTAs estáveis desde a primeira pintura. A entrada da imagem só ocorre se os recursos estiverem prontos antes de 600 ms; carregamento tardio dispensa essa entrada. `motion.ts` carrega na primeira rolagem e concentra os recortes das seções, ScrollTriggers e a linha de progresso. `marquee-motion.ts` cuida da faixa. A preferência por movimento reduzido reverte os efeitos e restaura a leitura estática. O carregamento inicial com essa preferência dispensa os módulos de motion.

Para validar a navegação animada e gerar capturas sequenciais, execute `node --test tests/motion.test.mjs` com `QA_DEV_URL` apontando para a prévia de desenvolvimento. O relatório da implementação está em `RELATORIO-MOTION.md`.

## Correções da auditoria de UI/UX de 03/12/2026

- Contatos oficiais visíveis na apresentação da corretora, no rodapé e na privacidade. Mensagem do formulário preservada para revisão e envio no WhatsApp.
- Menu Produtos aponta para uma apresentação explícita do seguro auto e suas opções de contratação e renovação. Âncoras antigas continuam disponíveis.
- Apresentação e diferenciais reunidos. Etapas compactas junto ao formulário. Removidos o bloco duplicado do monograma e o fechamento com CTA repetido.
- Cabeçalho mede sua altura real para ajustar âncoras. Logo flexível, quebra de palavras e grupos redimensionáveis permitem texto ampliado e telas de 320 px.
- Controles do carrossel podem mudar de linha; rodapé usa trilhas de largura mínima zero. Exemplos são preservados no desenvolvimento para validar esses estados.
- Títulos auxiliares menores, espaços mais curtos e textos de cobertura reduzidos. Logos usam tamanhos ópticos individuais e traçados originais.
- Animações de conteúdo mais curtas. Texto do hero nunca é retirado após aparecer; carregamento tardio dispensa o zoom de entrada da imagem.
- Por decisão do responsável, exemplos identificados permanecem na publicação e a indexação continua bloqueada até receber as avaliações reais. Não há schema de avaliações. A configuração de domínio e sitemap já está preparada para a liberação futura.

As capturas e evidências antes/depois ficam em `artifacts/uiux-2026-12-03/` e `artifacts/uiux-fixes-2026-12-03/` (ignoradas pelo Git). Os testes cobrem o destino e a mensagem do WhatsApp por interceptação, sem envio a terceiros, além de teclado, texto ampliado, responsividade, movimento reduzido e exclusão de exemplos no build.
