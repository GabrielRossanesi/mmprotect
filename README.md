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

Copie `.env.example` para `.env` e preencha os dados oficiais. As variáveis `PUBLIC_*` aparecem no site ou no código entregue ao navegador. Campos vazios não geram links ou registros comerciais fictícios.

| Variável | Uso |
|---|---|
| `PUBLIC_SITE_URL` | Origem HTTPS oficial, incluindo o domínio e sem um caminho. Habilita canonical, Open Graph com URL absoluta, robots e sitemap indexável. |
| `PUBLIC_WHATSAPP_NUMBER` | Número oficial da corretora com 55, DDD e número. Ativa o redirecionamento do formulário, o atalho flutuante e os links diretos. |
| `PUBLIC_CONTACT_EMAIL` e `PUBLIC_PRIVACY_EMAIL` | Contato comercial e canal de privacidade, respectivamente. |
| `PUBLIC_INSTAGRAM_URL` e `PUBLIC_FACEBOOK_URL` | URLs completas dos perfis oficiais. |
| `PUBLIC_LEGAL_NAME`, `PUBLIC_CNPJ`, `PUBLIC_ADDRESS`, `PUBLIC_BROKER_REGISTRATION` | Identificação comercial e cadastral confirmada pela corretora. |
| `PUBLIC_GTM_ID`, `PUBLIC_GA4_ID`, `PUBLIC_GOOGLE_ADS_ID`, `PUBLIC_META_PIXEL_ID` | IDs oficiais dos serviços opcionais de mensuração e publicidade. |

Com a configuração inicial vazia, a cotação abre uma prévia copiável e o atalho flutuante leva ao formulário. A página local tem `noindex` e o sitemap fica sem entradas até a definição da origem oficial.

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

Os seis depoimentos fictícios estão em `src/data/trust-demo.ts`. Por autorização do responsável pelo site, `showTestimonialExamples = true` em `src/data/trust.ts` habilita temporariamente esses exemplos também em produção, com aviso na seção e a origem “Exemplo ilustrativo” em cada card. Eles continuam sem status de verificação e não geram dados estruturados `Review` ou `AggregateRating`. Para encerrar a demonstração, mude a opção para `false`; sem registros reais elegíveis, a seção fica oculta em produção. No desenvolvimento, o cadastro vazio conserva os exemplos para revisão. A faixa de seguradoras reais aparece nos dois ambientes. Para verificar as interações, rode `node --test tests/trust.test.mjs` com `QA_DEV_URL` apontando para o dev server e `QA_URL` para o build servido localmente.

O carrossel usa rolagem nativa, toque, botões e teclas direcionais. A faixa usa GSAP, pausa com mouse, foco, botão, aba oculta ou seção fora da tela. Com movimento reduzido, a faixa fica estática e pode ser percorrida horizontalmente.

A estrutura de avaliações pode receber um adaptador de Google Business Profile no futuro, com acesso autorizado e regras de atribuição, armazenamento e atualização revisadas conforme as políticas do serviço. Os registros atuais são editados manualmente.

## Indexação e informações locais

O dev server e os builds com `VERCEL_ENV=preview` geram `noindex`, robots bloqueado e sitemap vazio mesmo se houver uma origem cadastrada. Em produção, informe `PUBLIC_SITE_URL` com o domínio aprovado para habilitar canonical, sitemap e indexação. O site atual continua com a configuração comercial pendente.

`PUBLIC_SERVICE_AREA`, `PUBLIC_OPENING_HOURS` e `PUBLIC_GOOGLE_BUSINESS_URL` reservam os dados para uma futura exibição local. Cadastre informações verificadas antes de incorporar região e horários à página e ao schema. O telefone, endereço e redes já usam os campos existentes.

O evento `quote_cta_click` identifica a intenção de iniciar uma cotação, com `cta_location`. O formulário conserva `quote_form_start`, `quote_form_submit` e `whatsapp_click`. A solicitação recebida e o contrato dependem da confirmação do atendimento. Os eventos do site usam uma lista fixa de parâmetros e excluem o conteúdo dos campos pessoais.

## Motion

`src/scripts/schedule-motion.ts` inicia `hero-motion.ts` após as fontes e a imagem principal estarem prontas, com oportunidade para a pintura inicial. `motion.ts` carrega na primeira rolagem e concentra os recortes das seções, ScrollTriggers e a linha de progresso. `marquee-motion.ts` cuida da faixa. A preferência por movimento reduzido reverte os efeitos e restaura a leitura estática. O carregamento inicial com essa preferência dispensa os módulos de motion.

Para validar a navegação animada e gerar capturas sequenciais, execute `node --test tests/motion.test.mjs` com `QA_DEV_URL` apontando para a prévia de desenvolvimento. O relatório da implementação está em `RELATORIO-MOTION.md`.
