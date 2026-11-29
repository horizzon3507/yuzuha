# Yuzuha Website Design

Direção visual escura, quieta, compacta e centrada em demonstração de produto.

## Fundamentos

- Fundo principal: `#14120b`.
- Superfícies: `#1b1913` a `#2c2922`, com bordas sutis em branco quente translúcido (`--line-soft`, `--line`, `--line-strong`).
- Texto principal: `#edecec`; secundário em `rgba(237, 236, 236, 0.62)` (`--muted`) e auxiliar em `rgba(237, 236, 236, 0.42)` (`--faint`).
- Acento: `#d4a373` (`--accent`) com hover `#e6c29f` (`--accent-soft`).
- Tipografia: Instrument Sans para interface e JetBrains Mono para código.
- Raios: `4px` (`--radius-sm`) em controles internos, `6px` (`--radius-md`) em cards, inputs e blocos de código, `10px` (`--radius-lg`) em molduras de produto; botões em formato pill.
- Header fixo compacto: `52px` no mobile e `56px` no desktop.

## Implementação

Os tokens e utilitários principais vivem em `src/index.css`:

- `.page-container`, `.page-section`
- `.surface-card`, `.surface-card-hover`, `.cmd-box`
- `.btn-primary`, `.btn-secondary`, `.btn-tertiary`
- `.type-hero`, `.type-section`, `.type-card`, `.type-eyebrow`
- `.hero-stage`, `.hero-landscape`, `.product-window`

A paisagem vetorial do hero fica em `public/landscape.svg`.
