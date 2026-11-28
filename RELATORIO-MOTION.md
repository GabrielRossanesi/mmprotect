# Revisão das animações da MM Protect

## Diagnóstico

A inicialização anterior aguardava a primeira rolagem. Na sequência, os elementos que já estavam na viewport eram ignorados. Assim, o hero nunca recebia uma entrada. Os demais elementos usavam deslocamentos de 12–15 px, durações de 0,38–0,4 s e início em 92–94% da altura da tela. A amplitude e o padrão repetido reduziam a percepção de movimento. O parallax ficava restrito ao desktop e a jornada não representava o progresso de leitura.

Não foi identificado conflito de CSS que impedisse a execução das animações anteriores. A inicialização tardia e a combinação de amplitude, duração e seleção dos alvos explicavam o resultado discreto.

Foram aplicadas unslop-ui e as diretrizes de acessibilidade e performance disponíveis no projeto. As skills específicas GSAP, ScrollTrigger, Frontend Design da Anthropic, Motion Design, Creative Development, Web Animations e Playwright não foram encontradas na busca local. A implementação usou GSAP, ScrollTrigger e SplitText já presentes na dependência instalada, Playwright e axe-core para observação e Lighthouse para a medição.

## Linguagem de movimento

A fotografia chega com zoom controlado. A headline entra por linhas e as seções usam recortes, deslocamentos, escalonamento e progresso vinculado à leitura. O texto conserva opacidade integral para manter contraste. O conteúdo é renderizado visível antes do JavaScript. A preferência por movimento reduzido conserva essa apresentação.

O módulo do hero inicia após a fotografia ser decodificada, as fontes estarem prontas e o navegador realizar a pintura inicial. O módulo de rolagem carrega na primeira rolagem, antes de preparar as seções seguintes. O H1 usa três linhas declarativas no HTML, conservando a composição e dispensando o SplitText na entrada. Nos títulos das seções, o SplitText mantém o nome acessível e recalcula as linhas em mudanças de largura. As animações usam power3.out ou power4.out e sobreposição de tempos. [SplitText](https://gsap.com/docs/v3/Plugins/SplitText/)

## Timelines e interações

| Área | Implementação |
|---|---|
| Hero | Zoom de 1,09 no desktop e 1,045 no mobile, retornando à escala natural em 1,4 s. Logo com recorte, menu sequenciado a cada 0,08 s, headline por linhas em 0,85 s com stagger de 0,1 s, subtítulo e CTAs com entradas sobrepostas. |
| Profundidade do hero | Parallax desktop com scrub de 0,6 s, deslocamento entre -1% e 2% e escala de segurança de 1,065 para cobrir os limites. |
| Títulos das seções | Máscaras por linhas, stagger de 0,09 s e duração de 0,8 s, acionadas ao entrar em 88% da viewport. Elementos já percorridos são preservados. |
| Foto institucional | Recorte horizontal no desktop e vertical simplificado no mobile. Zoom de 1,13 para 1,07 ou 1, com duração de 1,3 s. Parallax desktop de -3% a 3%, com margem de imagem suficiente. |
| Coberturas | Deslocamentos de 56 px no desktop e 32 px no mobile, com sequência por colunas. Cada item dispara quando chega à tela, incluindo as linhas inferiores. |
| Diferenciais | Entrada individual de cada linha, com easing e amplitude coerentes com as coberturas. |
| Jornada | Linha dourada preenchida pela rolagem, horizontal a partir de 768 px e vertical em telas menores. Números recebem destaque segundo a posição real da etapa na viewport. Textos têm entrada sequencial. |
| Avaliações | Entrada escalonada dos cartões e das estrelas individuais. O indicador muda com deslocamento de 4 px durante 180 ms. A leitura permanece parada após a entrada. |
| Seguradoras | Velocidade linear elevada de 28 para 38 px/s. Hover recupera opacidade integral, com pausa por foco, mouse e controle manual. Clones, resize e preferência de movimento conservam os mecanismos da segunda etapa. |
| Formulário | Entrada lateral no desktop e vertical no mobile. Foco em um alvo móvel conclui sua entrada imediatamente. Campos respondem com transições de fundo e borda. |
| Encerramento | Fotografia com zoom de 1,14, headline por linhas e CTA com deslocamento de 40 px. |
| Microinterações | Preenchimento dos botões, feedback das coberturas, links, campos, abertura de respostas do FAQ e deslocamento do ícone flutuante. O fechamento do FAQ usa o comportamento nativo. |

A rolagem usa o comportamento nativo do navegador. As seções não recebem pinning. No mobile, as fotografias usam recorte e zoom com menor custo e o parallax fica desativado. Os CTAs conservam suas áreas de clique.

## Cleanup e fallback

O gsap.matchMedia gerencia desktop, mobile e movimento reduzido. Ao mudar de preferência ou breakpoint, as timelines, os ScrollTriggers e as divisões de texto são revertidos. O estado visual das etapas e o listener de foco são removidos no cleanup. Pagehide respeita BFCache e o HMR encerra a instância anterior.

A preferência por movimento pode mudar durante a sessão, inclusive após uma abertura com movimento reduzido. Falhas de importação mantêm o HTML original visível. Uma falha durante a preparação das timelines reverte o contexto antes de propagar o erro.

## Performance medida

Lighthouse 13.6.0 no Edge 158, com o build configurado servido em HTTPS no loopback. As tags opcionais ficaram desativadas. A referência anterior é a medição HTTPS da segunda etapa, realizada neste workspace e preservada em `artifacts/etapa2-depois-https/`. Houve uma execução por perfil. Os números permitem verificar a execução local, com a variabilidade esperada do laboratório.

| Perfil e versão | Performance | Acessibilidade | Boas práticas | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| Mobile anterior | 97 | 100 | 100 | 100 | 2,636 s | 0 | 0 ms |
| Mobile final | 96 | 100 | 100 | 100 | 2,635 s | 0,0014 | 84 ms |
| Desktop anterior | 100 | 100 | 100 | 100 | 0,647 s | 0,0187 | 0 ms |
| Desktop final | 100 | 100 | 100 | 100 | 0,680 s | 0,0082 | 0 ms |

A primeira implementação carregava todas as animações na abertura e registrou LCP mobile de 3,576 s. Foi refinada para priorizar a imagem e separar o módulo do hero do módulo de rolagem. O H1 ganhou máscaras no HTML, reduzindo o trabalho inicial. A execução final manteve o LCP próximo da referência e acrescentou 84 ms de TBT. O LCP mobile permanece acima da meta de 2,5 s já pendente na segunda etapa. O INP de campo requer interações reais após a publicação.

Os relatórios finais estão em `artifacts/motion/lighthouse/`. A faixa e as avaliações usam exemplos somente em desenvolvimento e foram verificadas nos testes de interação. O build medido oculta essas seções enquanto não há conteúdo comercial autorizado.

## Validação em movimento

O Playwright capturou 12 quadros da entrada do hero e dez quadros da navegação por perfil, em 390 e 1440 px. Os testes compararam transformações em instantes distintos, observaram a linha de progresso e o destaque das etapas e verificaram foco, resize e alternância de movimento reduzido. A auditoria axe foi executada com a implementação ativa. O fallback também foi testado com a importação do módulo bloqueada.

O teste encontrou um excesso lateral de 8 px durante o deslocamento das etapas mobile. O recorte da jornada foi ajustado e o teste de rolagem repetido com sucesso.

Lint, typecheck de 29 arquivos e build de produção passaram. Foram executados os 13 testes funcionais existentes, os dois testes da segunda etapa e um teste adicional de motion com observação temporal. A cobertura funcional inclui as larguras de 360, 375, 390, 768, 1024, 1440 e 1920 px. A observação temporal, o resize e a acessibilidade com motion ativo foram verificados em 390 e 1440 px. O axe retornou zero violações nos cenários examinados. Gestos e leitura em tecnologia assistiva num aparelho físico ficam para uma verificação complementar.

As capturas sequenciais estão em `artifacts/motion/frames/`. As animações GIF `hero-390.gif`, `hero-1440.gif`, `scroll-390.gif` e `scroll-1440.gif` permitem revisar o movimento observado. O intervalo de reprodução dos GIFs foi padronizado. São sequências amostradas, com cadência aproximada. O ambiente não tinha FFmpeg disponível para gerar vídeo contínuo.

## Revisão unslop-ui

| Regra do contador | Antes | Depois | Mantidos |
|---|---:|---:|---:|
| U11 estrelas das avaliações | 2 | 2 | 2 |
| U17 máscaras, seletor e foco | 8 | 8 | 8 |
| U20 padrões heurísticos de movimento | 0 | 0 | 0 |

As máscaras, as entradas mais amplas e a duração das timelines atendem à direção de motion solicitada nesta etapa. A faixa é o único movimento contínuo e conserva o botão de pausa. O progresso da jornada representa a posição real de leitura. As animações dos cartões terminam após a entrada, mantendo o conteúdo legível. Não foram adicionados rótulos ou afirmações comerciais.

As fotografias, o texto e a estrutura comercial são os da etapa anterior. A revisão foi implementada no workspace local.
