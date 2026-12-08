# SportConnect Web Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Um app web (SPA) que demonstra o fluxo "Fechou o jogo" do SportConnect, com visual idêntico ao app KMP, para apresentar na disciplina de Arquitetura de Front-end.

**Architecture:** SPA React com roteamento no cliente; monólito modular (pastas por feature); design system próprio portado dos tokens do app; dados fictícios em TS; Pix simulado.

**Tech Stack:** React 18, Vite, TypeScript, React Router v6, CSS Modules + CSS custom properties, Google Fonts (Saira Condensed, Atkinson Hyperlegible Next).

**Spec:** `docs/superpowers/specs/2026-12-02-sportconnect-web-design.md`

## Global Constraints
- Stack: React 18 + Vite + TypeScript; React Router v6; CSS Modules + variáveis CSS. Sem backend.
- **Fidelidade visual:** cores, tipografia e componentes do SportConnect. Fonte de tokens:
  `docs/design-tokens.json` do app KMP SportConnect. Referência de telas (imagens):
  `build-screens/` do app KMP SportConnect (`app-explore`, `app-arena`, `app-slots`,
  `app-create-rule`, `app-game`, `app-invite`, `app-pix`, `app-pix-paid`, `app-fechou`).
- Cores de marca: Verde Quadra `#00E46E` (primária escura 40 = `#006D31`), Laranja Saibro `#EE6800`,
  Azul Refletor `#2E70F0`, Grafite Noturno `#191C19`, Cal de Quadra `#F5FBF6`. Tema **claro** na demo.
- Fontes: **Saira Condensed** (display/headline/números) e **Atkinson Hyperlegible Next** (título/corpo/rótulo).
- **Dinheiro em centavos** (`number` inteiro), nunca float. Rateio: a sobra de centavos vai para a cota do
  organizador, de modo que a soma das cotas seja sempre igual ao total.
- Dados 100% fictícios; **Pix simulado** (confirma sozinho após ~2,5 s).
- Mobile-first: as telas de referência são de celular; o app vive bem num container estreito centralizado.

## Review Focus
- **Rateio com resto:** R$ 240,00 ÷ 7 → as cotas somam exatamente o total; o organizador cobre a sobra. (test em `money.ts`)
- **Formatação de dinheiro:** centavos → "R$ 1.234,56" (pt-BR), sem erro de float. (test em `money.ts`)
- **Pix simulado:** estado "aguardando" → "pago" sozinho; sair e voltar da tela não trava o fluxo.
- **"Fechou" condicionado:** o jogo só vira CONFIRMADO quando todas as cotas estão pagas; barra e badge refletem isso.
- **Estados de horário** (disponível/ocupado/pré-reservado/selecionado) usam cor + rótulo, nunca só cor.

---

## Task 1: Scaffold + tema + shell do app

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`
- Create: `src/main.tsx`, `src/App.tsx`
- Create: `src/styles/tokens.css`, `src/styles/global.css`
- Test: verificação visual no navegador

**Interfaces:**
- Produces: variáveis CSS (`--sc-primary`, `--sc-primary-container`, `--sc-secondary`, `--sc-surface`,
  `--sc-on-surface`, `--sc-on-surface-variant`, `--sc-outline`, `--sc-success/-container`, `--sc-warning/-container`,
  `--sc-error/-container`, `--sc-tertiary`, `--sc-background`, `--sc-radius-*`, `--sc-space-*`, famílias de fonte
  `--sc-font-display`, `--sc-font-body`, `--sc-font-mono`); shell `App` com `<TopBar/>` + `<Outlet/>` + `<BottomNav/>`.

- [ ] Scaffold Vite React-TS na pasta atual; instalar `react-router-dom`.
- [ ] Ler `../sportconnect/docs/design-tokens.json` e gerar `src/styles/tokens.css` (papéis M3 light → variáveis `--sc-*`).
- [ ] `index.html`: `<link>` Google Fonts (Saira Condensed 500–800, Atkinson Hyperlegible Next 400–700); título "SportConnect".
- [ ] `global.css`: reset, `body` com `--sc-background`/`--sc-on-surface`, container central estreito (máx. ~430px, como celular), tipografia base.
- [ ] `App.tsx`: shell com top bar (logo "SportConnect") e bottom nav placeholder; `main.tsx` monta `<BrowserRouter>` com uma rota vazia.
- [ ] Rodar `npm run dev`, abrir no navegador, conferir fundo/cores/fonte batendo com o app. Commit.

## Task 2: Modelos + dados fictícios + money (TDD)

**Files:**
- Create: `src/data/types.ts`, `src/data/sports.ts`, `src/data/arenas.ts`, `src/data/games.ts`
- Create: `src/lib/money.ts`
- Test: `src/lib/money.test.ts` (Vitest)

**Interfaces:**
- Produces: `type Money = number` (centavos); `formatBRL(cents: number): string`;
  `splitCost(totalCents: number, vagas: number): { cotaBaseCents: number; cotaOrganizadorCents: number }`;
  `Sport`, `Arena`, `Court`, `Slot`, `Game`, `Participant`; `SPORTS`, `ARENAS`, `GAMES` (dados fake).

- [ ] **Step 1 (test):** `formatBRL(123456) === "R$ 1.234,56"`; `formatBRL(2000) === "R$ 20,00"`.
- [ ] **Step 2 (test):** `splitCost(24000, 7)` → `cotaBaseCents*6 + cotaOrganizadorCents === 24000`, e `cotaOrganizadorCents >= cotaBaseCents` (organizador cobre a sobra).
- [ ] **Step 3:** rodar os testes (Vitest) e ver FALHAR.
- [ ] **Step 4:** implementar `money.ts` (centavos; `Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'})`; split = `Math.floor(total/vagas)` base e sobra = `total - base*(vagas-1)` pro organizador).
- [ ] **Step 5:** rodar os testes e ver PASSAR.
- [ ] **Step 6:** `types.ts` + dados fake (10 esportes com nome/ícone/cores do doc §3.7; 3–4 arenas com quadras e horários; 1 jogo "RACHA8" do Rafael na Arena Vila Madalena). Commit.

## Task 3: Design system (componentes SC*) + catálogo

**Files:**
- Create (cada um `.tsx` + `.module.css`) em `src/design-system/`: `Button`, `SportChip`, `StatusBadge`,
  `GameCard`, `CourtCard`, `SplitProgress`, `TimeSlotPicker`, `PriceBreakdown`, `PixSheet`, `CountdownTimer`,
  `AvatarStack`, `TopBar`, `BottomNav`, `Icon` (Material Symbols via fonte/ícone)
- Create: `src/features/catalog/CatalogScreen.tsx` (rota `/ds`)
- Test: verificação visual no navegador contra `build-screens/ds-catalog-light.png`

**Interfaces:**
- Produces: componentes React tipados. Ex.: `Button({variant:'primary'|'secondary'|'tonal'|'text', children, onClick})`;
  `SportChip({sport})`; `StatusBadge({status:'aguardando'|'confirmado'|'cancelado'|'expirado'|'concluido'})`;
  `GameCard({game})`; `CourtCard({court})`; `SplitProgress({pagos, total})`;
  `TimeSlotPicker({slots, selected, onSelect})`; `PriceBreakdown({totalCents, vagas, taxaCents})`;
  `PixSheet({valorCents, status, onPaid})`; `CountdownTimer({deadline})`; `AvatarStack({participantes})`.

- [ ] Construir os componentes consumindo apenas variáveis `--sc-*` (nada de cor hardcoded); ícones Material Symbols.
- [ ] `CatalogScreen` mostra um de cada (como o `ds-catalog`), rota `/ds`.
- [ ] Verificar no navegador contra as imagens de referência; ajustar raio, sombra, espaçamento, tipografia. Commit.

## Task 4: Tela Explorar (`/`)
**Files:** `src/features/explore/ExploreScreen.tsx` (+ css). **Ref:** `app-explore`, `app-home`.
- [ ] Lista de arenas próximas (CourtCard) + filtro por esporte (SportChip) + seção "Próximos jogos" (GameCard). Dados de `ARENAS`/`GAMES`.
- [ ] Clicar numa arena navega para `/arena/:id`. Verificar no navegador. Commit.

## Task 5: Tela Arena + horários (`/arena/:id`)
**Files:** `src/features/arena/ArenaScreen.tsx` (+ css). **Ref:** `app-arena`, `app-slots`.
- [ ] Cabeçalho da arena (foto/nome/esportes) + `TimeSlotPicker` com estados de horário; selecionar horário habilita "Criar jogo".
- [ ] "Criar jogo" navega para `/criar?arena=:id&slot=:slotId`. Verificar. Commit.

## Task 6: Tela Criar jogo / rateio (`/criar`)
**Files:** `src/features/creategame/CreateGameScreen.tsx` (+ css). **Ref:** `app-create-rule`.
- [ ] Escolher esporte + nº de vagas; `PriceBreakdown` mostra total, cota por pessoa (via `splitCost`) e taxa; escolher regra de não-pagamento (organizador cobre / cancelar / re-ratear).
- [ ] "Confirmar e pagar minha cota" cria o jogo no contexto e navega para `/jogo/:id`. Verificar. Commit.

## Task 7: Tela Jogo / convite (`/jogo/:id`)
**Files:** `src/features/game/GameScreen.tsx` (+ css). **Ref:** `app-game`, `app-invite`.
- [ ] `SplitProgress` (X de N pagos) + lista de participantes (`AvatarStack`/`ParticipantRow`) + `StatusBadge` + `CountdownTimer` + botão "Compartilhar convite" (copia link fake) e "Pagar minha cota".
- [ ] "Pagar minha cota" navega para `/pagar/:id`. Verificar. Commit.

## Task 8: Tela Pagamento Pix (`/pagar/:id`)
**Files:** `src/features/payment/PaymentScreen.tsx` (+ css). **Ref:** `app-pix`, `app-pix-paid`.
- [ ] `PixSheet`: valor da cota (displaySmall), QR fake + código copia-e-cola (fonte mono), status "aguardando" → após ~2,5 s vira "pago" e o participante vira pago no contexto.
- [ ] Quando todas as cotas ficam pagas, navega para `/confirmado/:id`; senão volta pro jogo. Verificar. Commit.

## Task 9: Tela Confirmado "Fechou!" (`/confirmado/:id`)
**Files:** `src/features/confirmed/ConfirmedScreen.tsx` (+ css). **Ref:** `app-fechou`.
- [ ] Tela de celebração: "Fechou o jogo!", valor total confirmado (displayLarge), resumo (arena, horário, participantes), `StatusBadge` Confirmado; animação leve de entrada.
- [ ] Botões "Ver jogo" / "Voltar ao início". Verificar. Commit.

## Task 10: Fluxo ponta a ponta (rotas + contexto)
**Files:** `src/state/GameFlowContext.tsx`, `src/App.tsx` (rotas), `src/design-system/BottomNav`.
- [ ] `GameFlowContext`: jogo atual (arena, slot, vagas, cotas, participantes, quem pagou); ações `criarJogo`, `pagarCota`.
- [ ] Amarrar todas as rotas; bottom nav (Início, Explorar, Jogos, Perfil placeholder). Percorrer o fluxo inteiro no navegador: Explorar → Arena → Criar → Jogo → Pix → Fechou. Ajustes finais. Commit.
