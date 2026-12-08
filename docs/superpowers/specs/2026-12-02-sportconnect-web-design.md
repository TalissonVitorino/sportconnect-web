# SportConnect Web — Design

Data: 2026-12-02 · Autor: Talisson Vitorino · Status: **aprovado** (escopo "fluxo principal")

## Intenção e porquê
App **web separado** que demonstra o SportConnect com stack web. O trabalho final de
**Arquitetura de Front-end** (PUC Minas, Prof. Samuel Martins) exige React/Vue/Angular + JS/TS + CSS —
não Kotlin. Objetivo: ter algo **rodando para apresentar ao professor** e, depois, a representação
arquitetural (diagrama + ferramentas) descrevendo essa stack. **Não toca** no app KMP existente
(app KMP SportConnect, repositório separado).

## Metas
- Rodar localmente (`npm run dev`) e ser clicável de ponta a ponta.
- **Reaproveitar o design do SportConnect ~100%**: cores, tipografia e componentes idênticos
  (tokens de `docs/design-tokens.json`, fontes Saira Condensed + Atkinson Hyperlegible via Google Fonts,
  referência visual nas ~45 imagens de `build-screens/` e no `docs/style-guide.html`).
- Cobrir o fluxo **"Fechou o jogo"**: Explorar arenas → Arena + horários → Criar jogo (rateio) →
  Jogo/Convite (barra de quem pagou) → Pagamento Pix → Confirmado.
- Mapear direto os 5 itens avaliados (framework, linguagem, padrão, estilo, CSS).

## Não-metas / anti-metas
- Sem backend real: dados fictícios (espelha o `core/data/fake` do app). Pix é **simulado** (confirma sozinho).
- Não é produção nem substitui o KMP. Sem auth real, sem pagamento real.
- Fora do escopo "fluxo principal": Perfil, Meus jogos, Minha Arena (gestor) — podem entrar depois.
- Falha = não parecer o SportConnect, ou não rodar para demonstrar.

## Restrições
- Stack web exigida pelo enunciado (framework JS, TS, CSS).
- Design travado no que já existe — não inventar identidade nova.
- Fontes Saira Condensed + Atkinson Hyperlegible (ambas Google Fonts, licença OFL).

## Abordagens consideradas
- **React + Vite + TypeScript (escolhida).** Ecossistema maior; é o 1º exemplo do enunciado; modelo
  declarativo/por componentes próximo do Compose que o autor já domina; Vite dá dev server rápido e
  build estático simples de mostrar/entregar.
- **Vue / Angular.** Viáveis, mas sem vantagem aqui e menos familiares; Angular é mais pesado que o necessário.
- **Next.js (SSR/híbrido).** Bom para SEO/primeiro carregamento, mas o trabalho pede **SPA** e não há
  backend — complexidade sem retorno. (Fica como "evolução" no texto da arquitetura.)

## O "como" decidido
- **Padrão arquitetural:** SPA com React Router (rotas no cliente).
- **Estilo arquitetural:** monólito modular — um app só, organizado por feature
  (`src/features/{explore,arena,creategame,game,payment,confirmed}`), com `src/design-system/`
  (tokens + componentes SC*) e `src/data/` (fake).
- **CSS:** CSS Modules + **design tokens como variáveis CSS** (`:root`) geradas a partir de
  `design-tokens.json`. Um componente = um módulo CSS. Espelha o design system do app.
- **Design system:** portar os tokens e reconstruir os componentes SC* necessários ao fluxo
  (botão, card de jogo e de quadra, chip de esporte, badge de status, barra de rateio/split,
  seletor de horário, folha de Pix, breakdown de preço, top bar, bottom nav, countdown).
- **Dados:** TypeScript com arenas/jogos/esportes fictícios, inspirados na demo do app
  (Arena Vila Madalena, jogo RACHA8, organizador Rafael, etc.).
- **Dinheiro:** em centavos (Long→number), nunca float; rateio com a sobra indo pra cota do organizador.
- **Repositório:** este projeto (repo próprio, git).

## O que fica a cargo do builder
- O conjunto mínimo de componentes SC* para o fluxo e o nível de fidelidade por tela.
- Estrutura de estado (provável: estado local + contexto leve para "jogo atual"/rateio).
- Pequenas animações (a tela "Confirmado/Fechou!" tem celebração).
- Tema: claro é suficiente para a demo; escuro é opcional (o app tem os dois).

## Depois do app
Refazer a **representação arquitetural** (o PDF, como o "Trabalho final - SportConnect") com esta stack
web, preenchendo os 5 itens avaliados (framework, estilo, padrão, linguagem, CSS).
