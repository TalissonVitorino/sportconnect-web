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

## O que o site faz

- **Atleta:** buscar quadra (lista e mapa), reservar, dividir o valor, convidar, pagar por Pix ou cartão, resolver
  falta de pagamento, lista de espera, avaliação, recibos e reembolsos.
- **Minha Arena:** painel, agenda com bloqueios, reservas, quadras e preços, repasses, relatórios, regras e cadastro.

A reserva só confirma quando **todas as cotas** são pagas.

### Para apresentar

- **Login temporário (demonstração):** ao abrir o site, a primeira tela pede só um nome, e **qualquer nome é aceito**
  (vazio vira "Visitante"). A conta usada é a do Rafael, com o nome digitado, para manter a arena e os jogos de exemplo.
  Não há senha nem verificação. **Este login é provisório** e deve ser removido ou substituído depois da apresentação:
  apague `src/features/demo/` e o `PortaoDemo` em `src/main.tsx`.
- O login real fica em `/entrar`: qualquer celular com o código `123456`.
- Na página de um jogo, a parte **Demonstração** simula a galera pagando e o fim do prazo.
- O Pix confirma sozinho em cerca de 12 segundos. Cartões de teste: `4111 1111 1111 1111` (aprovado) e `4000 0000 0000 0002` (recusado).
- **Ajuda > Reiniciar demonstração** volta tudo ao início.

## Decisões de arquitetura (itens avaliados)

| Item | Escolha | Por quê |
|---|---|---|
| Framework/biblioteca core | **React + Vite** | Declarativo e por componentes (próximo do Compose do app); ecossistema grande; dev server e build rápidos. |
| Linguagem | **TypeScript** | Tipagem estática; os mesmos modelos de dados em todo o app. |
| Padrão arquitetural | **SPA** (React Router) | Uma página; troca de telas no cliente, sem recarregar; dados fictícios salvos no navegador (`localStorage`). |
| Estilo arquitetural | **Monólito modular** | Um app só, organizado por *feature* (`src/features/*`), com design system e dados separados. |
| Padrão de CSS | **CSS Modules + design tokens** | Estilo isolado por componente; cores/raios/espaços vêm de variáveis CSS (`tokens.css`), espelhando o design system do app. |

## Estrutura

```
src/
  styles/         tokens.css (design tokens) + global.css
  design-system/  componentes reutilizáveis (Button, GameCard, StatusBadge, campos, janelas)
  layout/         cabeçalho, rodapé e aviso de sem internet
  features/       telas: home, explore, arena, criar, jogo, pagamento, conta, minha-arena
                  e demo (login temporário de apresentação, a remover depois)
  data/           modelos e dados de demonstração
  lib/            regras puras: rateio, prazos, agenda, repasses (com testes)
  state/          estado único do site, salvo no navegador
```

> Projeto acadêmico: arenas, pessoas e pagamentos são fictícios. Não toca no app KMP.
