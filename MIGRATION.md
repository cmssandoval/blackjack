# Migración de Blackjack a React + TypeScript

> Contrato de la Fase 0. Congela reglas, alcance, decisiones y criterios de aceptación antes de escribir código de producción.

- **Estado:** Migración completada; v2.0.0 publicada y desplegada
- **Rama de integración:** `develop`
- **Rama de trabajo actual:** `develop`
- **Rama estable y de deploy:** `main`
- **Versión legado respaldada:** tag `v1.0.0-legacy` (local y remoto)
- **Contrato:** commit `73162ce`; cierre Fase 0: `7939e9e`
- **Fase 1:** commits `72bae17`, `272318b` y `2d3c435`; PR #1; merge `2ae4855`
- **Fase 2:** commits `a66f886`, `b268ff9`, `4d642be` y `49e5e6b`; PR #2; merge `eb40713`
- **Fase 3:** commits `4b7d06d`, `82ad6bf` y `809ab4c`; PR #3; merge `6668f8a`
- **Fase 4:** commits `ceef934`, `f5af358` y `c2814fb`; PR #4; merge `198ea1a`
- **Fase 5:** commits `802850a`, `34b6468`, `8aafa5e` y `2a7a239`; PR #5; merge `7976c10`
- **Fase 6:** commits `c9c13f3`, `0ce280b`, `b7675df` y `5158056`; PR #6; merge `9da69f3`
- **Fase 7:** commits `2c363f3`, `eeefaf4` y `7a687cb`; PR #7; merge `a6098d8`; tag `v2.0.0` y release; deploy de Pages en 24s
- **Última actualización:** 2026-12-10

## 1. Contexto

El proyecto actual es un juego de Blackjack para un solo jugador contra la banca, escrito en JavaScript vanilla con Vite. La lógica está modularizada en `src/blackjack/usecases/`, manipula el DOM directamente y usa Bootstrap y Bootstrap Icons por CDN, además de Underscore para barajar.

La migración busca conservar la esencia del juego y mejorar las fallas actuales: reglas incompletas, estado frágil, resultados con `alert`, accesibilidad limitada y un builds ambiguas duplicadas entre `dist/` y `docs/`.

El enfoque elegido es **paridad + pulido**: misma idea de juego, reglas reales de Blackjack sin apuestas y una experiencia más clara, accesible y mantenible.

## 2. Decisiones congeladas

| Tema | Decisión |
|---|---|
| Enfoque | Paridad funcional con pulido de UX, calidad y accesibilidad |
| Stack | React 19 + TypeScript + Vite |
| Estilos | Tailwind CSS 4 con `@tailwindcss/vite`; CSS mínimo para cartas y animaciones |
| Iconos | `lucide-react`; se elimina Bootstrap Icons |
| Estado | `useReducer` + Context; sin router, Zustand, Redux ni React Query |
| Dominio | Funciones puras en `src/utils/blackjack/`, sin React ni DOM |
| Testing | Vitest + React Testing Library + jsdom |
| TypeScript | `strict: true` desde la Fase 1 |
| Deploy | GitHub Actions publica `dist/` en GitHub Pages, con `base: '/blackjack/'` |
| Directorio `docs/` | Obsoleto; se elimina en la Fase 6 |
| CI | Pull requests hacia `develop` y `main`; push a `main` |
| Ramas | `main` estable, `develop` integración, una rama por fase |
| Idiomas | Código, commits y tests en inglés; UI, docs y mensajes en español |
| Apuestas | Fuera de alcance: no hay fichas, dinero, pagos ni saldo |
| Estadísticas | `localStorage` con validación runtime manual y reset con confirmación estricta |

## 3. Reglas del juego

Estas reglas son el contrato funcional de la v2.0.0. Cualquier cambio requiere actualizar este documento y sus tests.

| Regla | Definición |
|---|---|
| Mazo | 1 baraja de 52 cartas |
| Barajado | Al inicio de cada ronda; si el mazo se agota durante una ronda, se crea y baraja uno nuevo antes de pedir |
| Reparto | 2 cartas al jugador y 2 a la banca; una de la banca queda oculta |
| Valores | 2-10 nominal; J, Q y K valen 10 |
| Ases | 11 o 1 según convenga; se elige el mayor total que no supere 21 |
| Mano blanda | Contiene un As contado como 11 sin pasarse |
| Blackjack natural | As + carta de valor 10 en las dos primeras cartas |
| Banca | Pide hasta 17 y se planta; por defecto **S17** (se planta en soft 17) |
| S17/H17 | Configurable a nivel de código en `src/config/gameRules.ts`; no se expone como ajuste de UI en v2.0.0 |
| Peek | Si la carta visible de la banca es As o valor 10, revisa si tiene blackjack antes de que el jugador actúe |
| Natural de la banca | Si hay peek y la banca tiene natural, la ronda termina: gana la banca salvo que el jugador también tenga natural, en cuyo caso es empate |
| Natural del jugador | Si la banca no tiene natural, el jugador gana de inmediato y la banca no pide cartas |
| Acciones | Pedir carta y plantarse; plantarse automáticamente al llegar a 21 |
| Jugador pasado | Si supera 21, pierde de inmediato y la banca no necesita jugar |
| Banca pasada | Si supera 21, gana el jugador |
| Comparación | Si nadie se pasa, gana el total mayor; totales iguales son empate |
| Inicio de ronda | Manual: la mesa inicia vacía y se reparte al pulsar **Nuevo Juego** |
| Fin de ronda | Se muestra el resultado y se requiere **Nuevo Juego** para la siguiente |
| Puntaje de la banca | Muestra solo las cartas visibles hasta que se revela la carta oculta |

### Fuera de alcance

- Split, double down, insurance y surrender.
- Apuestas, fichas, pagos, saldo o economía.
- Multijugador, torneos o ranking online.
- Backend, autenticación o base de datos.
- Sonidos y música.
- Ajustes de reglas desde la interfaz.

## 4. Estadísticas

Se guardan en `localStorage` bajo la clave `blackjack.stats.v1`, con validación runtime manual y fallback seguro a estadísticas vacías si el dato está corrupto o es incompatible. Se descartó Zod: el esquema es plano y pequeño, y un guard propio evita una dependencia; se reevaluará si el esquema crece o requiere migraciones.

| Campo | Tipo | Descripción |
|---|---|---|
| `roundsPlayed` | number | Rondas completadas |
| `wins` | number | Victorias del jugador |
| `losses` | number | Derrotas del jugador |
| `pushes` | number | Empates |
| `currentStreak` | number | Victorias consecutivas actuales; se reinicia con derrota o empate |
| `bestStreak` | number | Mejor racha de victorias consecutivas |
| `playerBlackjacks` | number | Blackjacks naturales del jugador |
| `playerBusts` | number | Veces que el jugador superó 21 |
| `dealerBusts` | number | Veces que la banca superó 21 |

- El porcentaje de victorias se calcula al mostrar (`wins / roundsPlayed`), no se persiste.
- Solo se contabilizan rondas terminadas; una ronda no puede contar dos veces.
- **Reset estricto:** modal que exige escribir `REINICIAR`; el botón de confirmación permanece deshabilitado hasta que el texto coincida exactamente.
- El reset borra únicamente las estadísticas, no las preferencias visuales.

## 5. Dirección visual

Se mantiene la identidad de mesa clásica y se pule:

- Verde fieltro profundo con gradiente sutil, en lugar del verde plano actual.
- Acentos crema y dorado; texto principal claro sobre la mesa.
- Encabezado y pie oscuros, integrados con la mesa.
- Cartas blancas con sombra suave y apilado responsive.
- Tipografía del sistema, sin fuentes externas; título con peso alto y buen contraste.
- Animación breve de reparto y revelado; respeta `prefers-reduced-motion`.
- Sin Bootstrap ni clases de Bootstrap.

Tokens iniciales sugeridos en `src/index.css`:

```css
--color-felt: #14532d;
--color-felt-dark: #0f3d2a;
--color-cream: #f8f1df;
--color-gold: #d4af37;
--color-ink: #10231a;
--color-danger: #b91c1c;
```

La estética final se valida en la Fase 4 y se ajusta en la Fase 5.

## 6. Arquitectura objetivo

```text
src/
  main.tsx
  App.tsx
  index.css
  assets/cards/            # 52 cartas + reverso, importadas por Vite
  components/
    Blackjack/
      Table.tsx
      Hand.tsx
      PlayingCard.tsx
      Scoreboard.tsx
      Controls.tsx
      ResultDialog.tsx
      StatsPanel.tsx
      ResetStatsDialog.tsx
  config/
    gameRules.ts           # S17/H17, mazos, peek, límites
  contexts/
    GameContext.ts         # contexto + hook useGame con guard
    GameProvider.tsx       # provider y efectos del turno de la banca
  schemas/
    stats.ts               # tipo, validación runtime y fallback
  types/
    blackjack.ts           # Card, Suit, Rank, Hand, GameState, GameAction
  utils/
    blackjack/
      deck.ts              # creación, Fisher-Yates, reparto
      score.ts             # soft/hard, natural, bust
      rules.ts             # política de banca, peek, resolución
    stats.ts               # carga/guardado/reset con safeParse
  views/
    Blackjack.tsx
tests/
```

Criterios de arquitectura:

- El dominio no importa React ni toca el DOM.
- El estado de la ronda vive en un reducer; los puntajes se derivan de las manos, nunca se acumulan a mano.
- El turno de la banca se ejecuta con efectos y timers con cleanup, nunca dentro del reducer.
- El contexto se divide en `GameContext.ts` + `GameProvider.tsx`, siguiendo el patrón de referencia de TypeScript.
- Las cartas se mantienen en `public/cartas` y se sirven con `import.meta.env.BASE_URL`; moverlas a `src/assets` no aporta ventajas y complicaría los imports.
- No se agrega router: hay una sola vista.

## 7. Estrategia de ramas, commits y CI

### Ramas

- `main`: versión estable y deploy.
- `develop`: integración de la migración.
- Una rama por fase: `refactor/01-scaffold`, `refactor/02-domain`, `refactor/03-state`, `feat/04-ui`, `feat/05-polish-stats`, `chore/06-cleanup`, `release/v2.0.0`.
- Cada fase entra a `develop` mediante PR; al final, PR `develop -> main`.

### Commits

Commits convencionales, atómicos y con scope:

```text
chore(tooling): scaffold React TypeScript app with Vite
feat(domain): implement deck creation and shuffle
feat(domain): score hands with soft aces
feat(game): add reducer and initial deal
feat(ui): build table layout and controls
test(game): cover blackjack and bust transitions
docs: update README for React migration
ci: run lint, tests and build on pull requests
```

No se mezcla refactor, feature, tests y docs en el mismo commit.

### Calidad antes de cada PR

```text
npm run lint
npm run typecheck
npm run test -- --run --coverage
npm run build
```

### CI

Disparadores para evitar el consumo excesivo de GitHub Actions:

```yaml
on:
  pull_request:
    branches: [develop, main]
  push:
    branches: [main]
```

Pasos: instalar dependencias con caché, lint, typecheck, tests con cobertura y build. Node 22 y `npm ci`.

### Deploy

- Se construye con `npm run build` y se publica desde `dist/` con `gh-pages -d dist`.
- `vite.config.ts` mantiene `base: '/blackjack/'`.
- `docs/` no se usa para deploy y se elimina en la Fase 6.
- No hay rutas del cliente, así que no se necesita fallback de SPA.

## 8. Fases

| Fase | Rama | Entregable | Gate |
|---|---|---|---|
| 0 | `refactor/00-baseline` | Reglas, alcance, decisiones y línea base | Contrato aprobado y documentado |
| 1 | `refactor/01-scaffold` | React + TS + Tailwind + Lucide + tooling + CI | Lint, typecheck, test y build en verde |
| 2 | `refactor/02-domain` | Dominio puro y tests | Reglas cubiertas sin React/DOM |
| 3 | `refactor/03-state` | Reducer, Provider y turno de banca | Ronda completa simulada sin DOM |
| 4 | `feat/04-ui` | Interfaz, cartas, controles y accesibilidad | Juego jugable y testeado |
| 5 | `feat/05-polish-stats` | Resultado final, animaciones y estadísticas | Persistencia y UX cerradas |
| 6 | `chore/06-cleanup` | Borrar legado, duplicados y actualizar docs | Sin código ni dependencias muertas |
| 7 | `release/v2.0.0` | Merge a `main`, deploy y tag | Demo verificada en Pages |

## 9. Checklist de regresión del código actual

Estos casos deben quedar cubiertos por tests en las fases 2 a 5.

| # | Problema actual | Evidencia | Comportamiento esperado |
|---|---|---|---|
| 1 | **Detener** antes de pedir carta rompe la ronda | `EventHandler.js:14` inicializa `puntosMinimos = 0`; `TurnoComputadora.js:14` lanza error si es falsy | Detener debe revelar y jugar el turno de la banca con las manos iniciales |
| 2 | **Nuevo Juego** conserva el puntaje anterior | `InicializarJuego.js` no reinicia `puntosMinimos`; lo devuelve sin cambios | Cada ronda parte de un estado limpio |
| 3 | Los ases valen siempre 11 | `ValorCarta.js:8-10`; `AcumularPuntos.js:13` | As vale 11 o 1 según convenga (soft/hard) |
| 4 | La banca persigue al jugador en vez de pedir hasta 17 | `TurnoComputadora.js:30` | Banca pide hasta 17; S17 por defecto |
| 5 | Llamada automática con `dataState` obsoleto | `TurnoJugador.js:26,31` pasa `dataState` sin los puntos ni el mazo actualizados; la mutación compartida lo enmascara | Transiciones inmutables y sin estado obsoleto |
| 6 | Resultado con `alert` y `setTimeout` | `DeterminarGanador.js:9-23` | Resultado en UI, sin alerts ni timers frágiles |
| 7 | No hay reparto inicial, carta oculta, natural ni peek | El flujo actual empieza con 0 cartas y pide de a una | Reparto 2+2, carta oculta, natural y peek |
| 8 | `docs/` apunta a `/blackjack-vite/` | `docs/index.html:10-11` vs `vite.config.js:4` | Deploy único desde `dist/` con base `/blackjack/` |
| 9 | Bootstrap y Bootstrap Icons por CDN; Underscore completo | `index.html:20-29,89`; `CrearDeck.js:1` | Tailwind + Lucide + Fisher-Yates local |
| 10 | No hay favicon real | `index.html:12` referencia `/favicon.ico`; `public/` solo contiene `cartas/` | Favicon propio y metadatos correctos |
| 11 | Accesibilidad insuficiente | Sin `alt`, `aria-live`, foco visible ni estados de botones | UI accesible y testeada |
| 12 | No hay estadísticas ni persistencia | No existe | Panel con `localStorage` validado y reset estricto |

## 10. Criterios de aceptación de la Fase 0

- [x] Reglas aprobadas: S17 configurable, 1 baraja y peek.
- [x] Set de estadísticas aprobado, con reset y confirmación estricta.
- [x] Dirección visual aprobada: estética actual mejorada y pulida.
- [x] `strict: true` y CI en pull requests hacia `develop`/`main` y push a `main`.
- [x] Rama `develop` creada desde `main` y publicada en `origin`.
- [x] Tag `v1.0.0-legacy` creado sobre el estado actual y publicado en `origin`.
- [x] `MIGRATION.md` commiteado en `develop` (`73162ce`).
- [x] Sin código de producción modificado en esta fase.

## 11. Decisiones abiertas

Ninguna. La configuración S17/H17 se resuelve a nivel de código en `src/config/gameRules.ts`; si más adelante se quiere exponer en la interfaz, se tratará como una fase nueva.

## 12. Bitácora de avance

| Fecha | Fase | Cambio | Evidencia |
|---|---|---|---|
| 2026-12-10 | 0 | Contrato congelado y línea base creada | Tag `v1.0.0-legacy`; rama `develop`; commits `73162ce` y `7939e9e` |
| 2026-12-10 | 1 | Scaffold React + TS + Tailwind + Lucide, tests y CI | Commits `72bae17`, `272318b` y `2d3c435`; PR #1; merge `2ae4855`; CI en verde (28s) |
| 2026-12-10 | 2 | Dominio puro de mazo, puntaje, reglas y resolución | Commits `a66f886`, `b268ff9`, `4d642be` y `49e5e6b`; PR #2; merge `eb40713`; CI en verde (19s) |
| 2026-12-10 | 3 | Reducer de ronda, contexto y turno de banca | Commits `4b7d06d`, `82ad6bf` y `809ab4c`; PR #3; merge `6668f8a`; CI en verde (17s) |
| 2026-12-10 | 4 | Interfaz jugable con Tailwind, Lucide y accesibilidad | Commits `ceef934`, `f5af358` y `c2814fb`; PR #4; merge `198ea1a`; CI en verde (27s) |
| 2026-12-10 | 5 | Resultado, animaciones y estadísticas persistentes | Commits `802850a`, `34b6468`, `8aafa5e` y `2a7a239`; PR #5; merge `7976c10`; CI en verde (24s) |
| 2026-12-10 | 6 | Limpieza del legado, dependencias y documentación | Commits `c9c13f3`, `0ce280b`, `b7675df` y `5158056`; PR #6; merge `9da69f3`; CI en verde (28s) |
| 2026-12-10 | 7 | Release v2.0.0 y deploy con GitHub Actions | Commits `2c363f3`, `eeefaf4` y `7a687cb`; PR #7; merge `a6098d8`; tag y release `v2.0.0`; deploy en 24s; demo verificada |

### Fase 1 — Scaffold (completada)

- [x] React 19 + TypeScript 6 con `strict: true` + Vite 8.
- [x] Tailwind CSS 4 + Lucide React.
- [x] ESLint 10 + TypeScript ESLint + Vitest 5 + React Testing Library + jsdom.
- [x] Alias `@`, `base: '/blackjack/'` y scripts `lint`, `typecheck`, `test`, `build`.
- [x] CI en pull requests a `develop`/`main` y push a `main`, con Node 26.
- [x] Gates en verde: lint, typecheck, tests con cobertura y build.
- [x] Sin lógica de juego.

### Fase 2 — Dominio (completada)

- [x] Tipos de dominio en `src/types/blackjack.ts`; `CardId` usa el formato de los assets (`AS`, `10H`).
- [x] Reglas en `src/config/gameRules.ts`: S17, peek y auto-stand.
- [x] Mazo de 52 cartas, Fisher-Yates con RNG inyectable, reparto y reciclado inmutables.
- [x] Puntaje soft/hard con ases flexibles, natural y bust.
- [x] Política de banca S17/H17, peek, auto-stand y resolución de ronda.
- [x] 50 tests unitarios de dominio sin React ni DOM; cobertura 100%.
- [x] Gates en verde: lint, typecheck, tests con cobertura y build.

### Fase 3 — Estado (completada)

- [x] `GameState` y `GameAction` en `src/types/blackjack.ts`.
- [x] Reducer puro `createGameReducer(rules)` con reparto 2+2 y carta oculta.
- [x] Natural del jugador, natural de la banca con peek y empate de naturales.
- [x] `hit`, `stand`, auto-stand en 21, bust y turno de banca por pasos.
- [x] Contexto y `useGame` con guard; provider con turno automático y cleanup de timers.
- [x] 73 tests; cobertura 99.4%; sin estado obsoleto ni mutaciones.
- [x] Gates en verde: lint, typecheck, tests con cobertura y build.

### Fase 4 — Interfaz (completada)

- [x] `PlayingCard`, `Hand`, `Scoreboard`, `Controls` y `Table` en `src/components/Blackjack/`.
- [x] Cartas servidas desde `public/cartas` con `import.meta.env.BASE_URL` y reverso rojo.
- [x] `GameProvider` montado en `App.tsx`; se reemplazó el placeholder.
- [x] Mesa responsive con verde fieltro, crema y dorado; estados activos por turno.
- [x] Accesibilidad: `role="status"` con `aria-live`, `alt` en español, foco visible y botones deshabilitados por fase.
- [x] 95 tests; cobertura 99.5%.
- [x] Gates en verde: lint, typecheck, tests con cobertura y build.

### Fase 5 — Resultado y estadísticas (completada)

- [x] `Stats` y validación runtime manual en `src/schemas/stats.ts`; sin Zod por decisión documentada.
- [x] `loadStats`, `saveStats`, `resetStats` y `recordRound` en `src/utils/stats.ts` con clave `blackjack.stats.v1`.
- [x] Registro único por `roundId` en `GameProvider`, persistencia y exposición de `stats`/`resetStats`.
- [x] `ResultDialog` accesible con foco inicial, Escape y bloqueo del scroll de fondo.
- [x] `StatsPanel` con 10 contadores, % de victorias y racha; `ResetStatsDialog` exige `REINICIAR`.
- [x] Animación de reparto/revelado con `prefers-reduced-motion`.
- [x] 136 tests; cobertura 99.35%.
- [x] Gates en verde: lint, typecheck, tests con cobertura y build.

### Fase 6 — Limpieza (completada)

- [x] Eliminados `src/blackjack/**`, `src/main.js`, `src/style.css` y `docs/`.
- [x] Eliminado el reverso redundante `grey_back.png`; una baraja real usa un solo diseño de reverso.
- [x] Cartas mantenidas en `public/cartas` con `BASE_URL`; no se duplican en `src/assets`.
- [x] `underscore` retirada del proyecto y del lockfile.
- [x] ESLint sin ignores del legado; paquete renombrado a `blackjack`.
- [x] README reescrito en español con reglas, scripts, estructura, estadísticas y accesibilidad.
- [x] 136 tests; cobertura 99.35%; build reproducible desde `dist/`.
- [x] Gates en verde: lint, typecheck, tests con cobertura y build.

### Fase 7 — Release v2.0.0 (completada)

- [x] Job `deploy` en CI con `configure-pages@v6`, `upload-pages-artifact@v5` y `deploy-pages@v5`.
- [x] Fuente de Pages cambiada a **GitHub Actions**.
- [x] `gh-pages` retirado de dependencias, scripts y ramas.
- [x] Versión `2.0.0` en `package.json` y lockfile.
- [x] PR #7 mergeado en `main` (`a6098d8`) con `quality` y `deploy` en verde (29s y 24s).
- [x] Demo verificada en `https://cmssandoval.github.io/blackjack/`.
- [x] Tag `v2.0.0` y release publicados.
- [x] `develop` sincronizada con `main`.

### Fin de la migración

La v2.0.0 cierra la migración. Próximos pasos posibles, fuera del alcance actual: selector visual S17/H17, más idiomas, sonidos y modo multijugador local.
