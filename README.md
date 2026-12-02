# SportConnect Web

Versão **web** do SportConnect (app de esportes amadores: reserva de quadra + **rateio** por Pix),
feita para a disciplina de **Arquitetura de Front-end**. É um app **separado** do app Kotlin Multiplatform
original — reaproveita o mesmo design (cores, tipografia e componentes, a partir de `design-tokens.json`).

## Como rodar

```bash
npm install
npm run dev
```

Abre em http://localhost:5173. Build de produção: `npm run build` (saída em `dist/`). Testes: `npm test`.

## O fluxo "Fechou o jogo"

Início → **Buscar quadra** → **Arena + horários** → **Criar jogo** (rateio) → **Jogo / convite** →
**Pagamento Pix** (simulado) → **Fechou!** — a reserva só confirma quando **todas as cotas** são pagas.

## Decisões de arquitetura (itens avaliados)

| Item | Escolha | Por quê |
|---|---|---|
| Framework/biblioteca core | **React + Vite** | Declarativo e por componentes (próximo do Compose do app); ecossistema grande; dev server e build rápidos. |
| Linguagem | **TypeScript** | Tipagem estática; os mesmos modelos de dados em todo o app. |
| Padrão arquitetural | **SPA** (React Router) | Uma página; troca de telas no cliente, sem recarregar; consome dados em memória (fake). |
| Estilo arquitetural | **Monólito modular** | Um app só, organizado por *feature* (`src/features/*`), com design system e dados separados. |
| Padrão de CSS | **CSS Modules + design tokens** | Estilo isolado por componente; cores/raios/espaços vêm de variáveis CSS (`tokens.css`), espelhando o design system do app. |

## Estrutura

```
src/
  styles/        tokens.css (design tokens) + global.css
  design-system/ componentes SC* (Button, GameCard, CourtCard, SportBadge, StatusBadge,
                 SplitProgress, TimeSlotPicker, PriceBreakdown, PixSheet, BottomNav…)
  features/      telas (home, explore, arena, creategame, game, payment, confirmed)
  data/          modelos + dados fictícios (esportes, arenas, jogos)
  lib/money.ts   rateio e formatação de dinheiro (em centavos) — com testes
  state/         GameFlowContext (criar jogo, pagar cota, fechar)
```

> Projeto acadêmico: dados fictícios e Pix simulado (confirma sozinho). Não toca no app KMP.
