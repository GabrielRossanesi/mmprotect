# Segunda etapa da MM Protect

Revisão local em 28 de novembro de 2026.

## Auditoria e decisões

A identidade, o logotipo vetorizado, as fotografias, a navegação transparente no topo e o fluxo de cotação foram preservados. A auditoria inicial identificou falta de cadastros para prova social, ausência de evento específico de CTA de cotação, schema restrito à página inicial e a possibilidade de uma prévia herdar a indexação da produção. Também foi corrigido um caractere dólar que apareceria antes do e-mail de privacidade quando configurado.

Foram aplicadas as skills unslop-ui, Sites e finalizar-projeto. As skills específicas Frontend Design da Anthropic, GSAP, Copywriting, Copy Editing, Page CRO, SEO Audit, Schema Markup, Marketing Psychology, Web Design Guidelines e Playwright não foram localizadas na busca das pastas de skills. Os critérios correspondentes foram aplicados manualmente com GSAP, Playwright, axe-core, Lighthouse e referências oficiais.

## Copy e CRO

| Trecho anterior | Revisão |
|---|---|
| Compare opções de seguro auto | Seguro auto para proteger suas conquistas. |
| Entenda coberturas, franquias e preços antes de contratar ou renovar. | Seu carro faz parte da sua rotina. Encontre opções de seguro para protegê-lo, com orientação sobre coberturas, franquias e limites. |
| Cotar seguro auto | Solicitar minha cotação |
| Veja o que o seguro pode cobrir | Entender as coberturas |
| O que o seguro auto pode cobrir | Coberturas para o seu carro |
| Encontrar meu seguro | Cotar meu seguro auto |

O H1 conserva a intenção comercial de seguro auto e acrescenta proteção patrimonial. A copy segue a jornada de risco, cobertura, orientação e cotação. A revisão das coberturas, diferenciais, etapas, FAQ e formulário preservou as explicações de franquia, limites e aceitação. O CTA principal conduz à cotação com cinco campos. As descrições de cobertura e os erros do formulário fornecem informação para a decisão.

## Seguradoras e avaliações

`src/data/trust.ts` centraliza os cadastros reais, as confirmações e a ordem das seguradoras. Uma seguradora só aparece com status ativo, relação comercial confirmada, logo autorizado e caminho local preenchido. A Liberty foi omitida da lista inicial por exigir confirmação da marca comercial vigente. Os demais nomes sugeridos foram preparados como candidatos inativos.

Os exemplos do desenvolvimento usam seis marcas fictícias e seis depoimentos simulados em `src/data/trust-demo.ts`. A importação depende de `import.meta.env.DEV`. Os textos dos exemplos foram procurados no HTML e nos arquivos JavaScript do build, com ausência confirmada. A produção oculta as seções enquanto faltam registros elegíveis.

A faixa fica após o hero, usa GSAP com velocidade linear de 28 px/s e repete cópias da mesma sequência. O deslocamento de um ciclo corresponde à largura medida da sequência original. As cópias têm `aria-hidden` e `inert`. O resize recalcula largura e duração, conservando o progresso. O movimento pausa com hover, foco, botão, aba oculta e ausência da seção na tela. A preferência por movimento reduzido desmonta a animação e mantém a lista navegável.

As avaliações aparecem após os diferenciais, com até três simultâneas no desktop. A lista usa scroll-snap, gestos nativos, botões anterior/próxima, teclas direcionais e indicador de posição. Os cartões têm iniciais, nota individual acessível, texto, tipo de seguro e metadados opcionais. O status de verificação controla a elegibilidade de publicação. O cadastro e as instruções para adicionar conteúdo autorizado estão no README.

## SEO e mensuração

Title e descrição foram revisados. A arquitetura JSON-LD passou a incluir InsuranceAgency, WebSite e WebPage em todas as páginas indexáveis, com BreadcrumbList na política quando a origem está configurada. Os dados disponíveis alimentam o schema. O FAQ continua sem marcação de avaliações. O Google restringe a exibição regular de resultados enriquecidos de FAQ a sites governamentais e de saúde reconhecidos. [Documentação Google Search Central](https://developers.google.com/search/blog/2023/08/howto-faq-changes)

Os grafos foram parseados como JSON, os tipos foram conferidos e as URLs configuradas foram validadas. Essa verificação local cobre sintaxe e coerência estrutural. A elegibilidade de resultados enriquecidos depende das regras de busca. [Schema.org InsuranceAgency](https://schema.org/InsuranceAgency)

O dev server e os builds Vercel de preview agora geram noindex mesmo se herdarem PUBLIC_SITE_URL. Robots e sitemap acompanham esse estado. O domínio oficial continua dependendo da configuração de produção. A política tem title e descrição próprios, e a 404 conserva noindex. Foram preparados campos de região, horários e Google Business Profile, documentados para futuro uso com dados confirmados.

`quote_cta_click` substitui o evento genérico no clique em links de cotação e identifica a seção por `cta_location`. A cotação válida mantém eventos distintos de preparação e abertura do canal. A configuração GTM, GA4, Ads, Pixel, consentimento e UTMs foi exercitada com requisições externas interceptadas. A confirmação de recebimento e a contratação dependem do atendimento ou CRM.

## Testes e revisão visual

Lint, typecheck de 28 arquivos e build concluídos. Os 13 testes existentes e os dois testes adicionais passaram. A proteção de preview foi verificada com VERCEL_ENV=preview e domínio configurado. A validação cobriu as larguras solicitadas de 360, 390, 768, 1024, 1440 e 1920 px, além de 375 px nos testes existentes.

Playwright verificou ausência de overflow, imagens, âncoras, menu, FAQ, formulário, cópia da mensagem, destinatário de WhatsApp simulado, eventos e consentimento. Os testes adicionais verificaram o carrossel por teclado, botões, clones equivalentes, movimento da faixa, pausa por foco e botão, desmontagem ao reduzir movimento e ausência dos exemplos em produção. A inspeção axe retornou zero violações WCAG nos quatro cenários existentes e nos dois cenários adicionais das novas seções. A leitura com tecnologia assistiva e gestos em aparelho físico ficam para uma validação complementar.

As capturas desktop e mobile estão em `artifacts/screenshots/etapa2-demo-1440.png` e `etapa2-demo-390.png`. Foram inspecionadas para hierarquia, consistência dos cartões, integração dos fundos e espaçamento.

## Performance medida

Lighthouse 13.6.0 no Edge 158, uma execução por perfil e cenário. Os builds foram servidos localmente. A comparação antes/depois usa HTTP, sem domínio configurado. O ambiente injetou recursos Kaspersky nessa origem, e o bloqueio intencional de indexação reduziu a nota SEO. Os resultados são medições de laboratório com interferência ambiental.

| Cenário | Perfil | Performance | Acessibilidade | Boas práticas | SEO | LCP | CLS | TBT |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Antes, HTTP | Mobile | 85 | 100 | 81 | 66 | 3,862 s | 0 | 28 ms |
| Depois, HTTP | Mobile | 87 | 100 | 81 | 66 | 3,719 s | 0 | 0 ms |
| Antes, HTTP | Desktop | 99 | 100 | 81 | 66 | 0,835 s | 0,0008 | 0 ms |
| Depois, HTTP | Desktop | 99 | 100 | 81 | 66 | 0,854 s | 0,0181 | 0 ms |
| Depois, HTTPS configurado | Mobile | 97 | 100 | 100 | 100 | 2,636 s | 0 | 0 ms |
| Depois, HTTPS configurado | Desktop | 100 | 100 | 100 | 100 | 0,647 s | 0,0187 | 0 ms |

A medição HTTPS usou certificado temporário do loopback e um build com domínio e integrações de teste, com tags opcionais desativadas. O LCP mobile ficou 136 ms acima da meta de 2,5 s nessa execução. O INP de campo depende de tráfego real. As novas seções ficam ocultas nesse build até a aprovação de conteúdo. A faixa e o carrossel foram exercitados separadamente na prévia de desenvolvimento.

Os relatórios antes/depois estão em `artifacts/etapa2-antes/`, `artifacts/etapa2-depois-http/` e `artifacts/etapa2-depois-https/`. A troca de HTTP para HTTPS e de configuração impede atribuir a diferença integral de notas às mudanças de frontend.

## Revisão unslop-ui

| Regra do contador | Antes | Depois | Mantidos |
|---|---:|---:|---:|
| U11 estrelas | 0 | 2 | 2 |
| U17 gradientes | 7 | 8 | 8 |
| Demais regras contadas | 0 | 0 | 0 |

Os novos símbolos de estrelas codificam a nota individual solicitada. A máscara da faixa atende ao briefing e evita um corte abrupto nas extremidades. As máscaras fotográficas, o seletor e os indicadores de foco existentes foram mantidos. A numeração da jornada expressa ordem real. O título da faixa identifica o conjunto de seguradoras solicitado. A revisão manual considerou a intervenção leve e manteve os textos informativos e os estados de privacidade e validação.

## Pendências e evolução

Confirmar a relação comercial com cada seguradora, obter autorização e SVG oficial vigente, cadastrar avaliações reais com permissão, preencher WhatsApp, domínio e dados cadastrais e validar a política de privacidade com as práticas reais da empresa. As sugestões de palavras-chave seguem relevância semântica e intenção comercial, sem pesquisa de volume ou concorrência.

Como evolução, integrar propostas e contatos ao CRM para medir solicitações recebidas e contratos, validar Google Business Profile antes de conectar avaliações e coletar Core Web Vitals no domínio aprovado. As alterações desta etapa estão no workspace local.
