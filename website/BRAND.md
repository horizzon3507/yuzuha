# Branding do Yuzuha

Direção visual do website estático. O branding anterior do PR #116 serviu como referência de auditoria, mas a implementação atual deriva do produto: framework TypeScript, CLI, terminal e bots Fluxer.

## Logo

- Arquivo principal: `assets/logo.svg`
- Marca em forma de keycap/prompt, com `$` em amarelo yuzu e cursor em verde-folha
- A mesma arte é usada como favicon
- O wordmark é texto em Geist, sem gradiente ou efeito

## Direção

- **Produto:** framework TypeScript para criar bots Fluxer testáveis
- **Caráter:** técnico, quieto, levemente cítrico
- **Mundo:** terminal em execução noturna + yuzu como acento
- **Momentos:** console de comando, execução e status de shards
- **Assinatura:** prompt `$` e cursor de comando

## Tokens

| Token | Valor | Uso |
|---|---:|---|
| `--ground` | `#0b0d14` | fundo principal |
| `--ground-deep` | `#07080d` | consoles e superfícies profundas |
| `--surface` | `#11141c` | superfície base |
| `--surface-1` | `#151926` | superfície secundária |
| `--surface-2` | `#1a1e28` | hover/elevação |
| `--surface-3` | `#202635` | controles ativos |
| `--ink` | `#eef0f5` | texto principal |
| `--secondary` | `#a3a9b8` | texto secundário |
| `--muted` | `#7a8296` | metadados |
| `--line` | `rgba(238, 240, 245, 0.09)` | bordas |
| `--line-strong` | `rgba(238, 240, 245, 0.18)` | bordas ativas |
| `--accent` | `#e7c84a` | prompt, foco e figura-chave |
| `--accent-soft` | `#f0d876` | código de ênfase |
| `--leaf` | `#8fbf72` | cursor e estado online |
| `--success` | `#79c98b` | sucesso em terminal |

## Tipografia e forma

- Interface: Geist, com fallback de sistema
- Código, comandos e metadados: Geist Mono, com fallback mono do sistema
- Pesos: 400 e 500; 600 apenas na marca quando necessário
- Labels em sentence case ou lowercase, sem tracking agressivo
- Raios: `8px` em controles, `10px` em painéis internos, `12–16px` em cards e molduras
- Motion: rápido e discreto, limitado a cor, superfície e pequenas mudanças de posição/escala em pressão
