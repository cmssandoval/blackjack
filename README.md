# Blackjack

Juego web de Blackjack para un jugador contra la banca, sin apuestas ni pagos. Construido con React 19, TypeScript, Vite, Tailwind CSS 4 y Lucide.

[**> Demo**](https://cmssandoval.github.io/blackjack/)

## Reglas

- Una baraja de 52 cartas; se recicla creando y barajando una nueva cuando se agota.
- Reparto inicial de dos cartas por lado con una carta oculta de la banca.
- La banca revisa su carta oculta si muestra un As o una carta de valor 10 (peek).
- La banca se planta con 17 o más (S17 por defecto; H17 se configura en `src/config/gameRules.ts`).
- Los ases valen 11 o 1 según convenga; blackjack natural con las dos primeras cartas.
- El jugador se planta automáticamente al llegar a 21.
- No hay fichas, apuestas ni pagos: solo se contabilizan resultados.

## Estadísticas

Se guardan en `localStorage` bajo la clave `blackjack.stats.v1`, con validación runtime y fallback seguro:

- Rondas jugadas, victorias, derrotas y empates.
- Porcentaje de victorias, racha actual y mejor racha.
- Blackjacks, pasadas del jugador y pasadas de la banca.

El borrado exige escribir `REINICIAR` en el diálogo de confirmación.

## Stack

- React 19 + TypeScript 6 con `strict: true`.
- Vite 8 con `base: '/blackjack/'` y alias `@`.
- Tailwind CSS 4 mediante `@tailwindcss/vite`.
- Lucide React para iconos.
- Vitest 5 + React Testing Library + jsdom.

## Scripts

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con HMR |
| `npm run build` | Typecheck y build de producción en `dist/` |
| `npm run preview` | Sirve el build de producción |
| `npm run lint` | ESLint sobre todo el proyecto |
| `npm run typecheck` | TypeScript en modo build, sin emitir |
| `npm run test` | Vitest en modo watch |
| `npm run test -- --run --coverage` | Suite completa con cobertura |

## Estructura

```text
src/
  components/Blackjack/   # Mesa, manos, cartas, controles y diálogos
  config/gameRules.ts     # Reglas S17/H17, peek y auto-stand
  contexts/               # GameContext, GameProvider y turno de la banca
  schemas/stats.ts        # Tipo y validación runtime de estadísticas
  types/blackjack.ts      # Tipos de dominio y estado de partida
  utils/blackjack/        # Mazo, puntaje, reglas y reducer puros
  utils/                  # Estadísticas, assets de cartas y mensajes
  views/Blackjack.tsx     # Composición de la pantalla de juego
tests/
  domain/                 # Dominio y estadísticas
  state/                  # Provider y transiciones
  ui/                     # Componentes, vista y diálogos
```

## Desarrollo

Requiere Node 26 (versión usada en CI) y npm.

```bash
npm install
npm run dev
```

Antes de publicar cambios, los gates deben quedar en verde:

```bash
npm run lint
npm run typecheck
npm run test -- --run --coverage
npm run build
```

## Deploy

La demo se publica automáticamente en GitHub Pages cuando `main` recibe un push:

1. El job `quality` ejecuta lint, typecheck, tests y build.
2. El job `deploy` compila `dist/` y lo publica como artefacto de Pages.
3. GitHub Pages sirve el artefacto; no se publica desde una rama local.

Para reproducirlo en otro repositorio:

1. Agregar el job de deploy al workflow con `pages: write` e `id-token: write`, y el environment `github-pages`.
2. Usar `actions/configure-pages`, `actions/upload-pages-artifact` con `path: dist` y `actions/deploy-pages`.
3. En **Settings → Pages → Source**, seleccionar **GitHub Actions**.
4. Hacer push a `main` y verificar el run y la URL publicada.

La rama `gh-pages` ya no se usa.

## Accesibilidad

La mesa usa región de estado con `aria-live`, textos alternativos en español para cada carta, foco visible, botones deshabilitados por fase, diálogos con foco inicial y cierre con `Escape`, y animaciones que respetan `prefers-reduced-motion`.
