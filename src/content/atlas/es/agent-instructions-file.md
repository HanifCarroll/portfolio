---
title: "Archivo de instrucciones para agentes (AGENTS.md)"
section: agent
summary: "Cómo funcionan juntos AGENTS.md y CLAUDE.md, incluido el fallback en Claude Code, una plantilla mínima y cuándo mover procedimientos largos a skills."
---

## Qué es <!-- heading-id: what-it-is -->

`AGENTS.md` (o `CLAUDE.md` para Claude Code) es un archivo Markdown en la raíz de tu repositorio que los agentes de programación cargan al comienzo de cada sesión. Reúne lo que necesita alguien que entra al proyecto el primer día: los comandos exactos para instalar, probar, hacer lint y verificar tipos, dónde están los archivos clave, qué módulos compartidos conviene reutilizar y qué errores evitar. Los repositorios más grandes suman archivos extra en subcarpetas para que esas reglas se apliquen solo cuando un agente edita ese directorio.

## Compatibilidad y fallback entre AGENTS.md y CLAUDE.md <!-- heading-id: agentsmd-vs-claudemd-compatibility-and-fallback -->

Una duda frecuente al configurar un repositorio es si Claude Code recurre automáticamente a `AGENTS.md`. Por defecto no lo hace: Codex, Cursor, opencode, Amp y muchos agentes nuevos leen `AGENTS.md` de forma automática, mientras que Claude Code busca `CLAUDE.md`.

No copies el texto completo en los dos archivos, porque en una semana quedan desfasados. Mantené la fuente principal en `AGENTS.md` y conectá `CLAUDE.md` con uno de estos dos patrones:

- **Importación de una línea con `@AGENTS.md` (recomendado)**: creá un archivo `CLAUDE.md` en la raíz del repositorio que contenga únicamente `@AGENTS.md`. Claude Code expande las importaciones con `@` de forma automática y funciona en macOS, Linux y Windows sin problemas de enlaces simbólicos.
- **Enlace simbólico (`ln -s AGENTS.md CLAUDE.md`)**: anda bien en equipos con macOS y Linux que usan configuración Unix en git, aunque en Windows puede aparecer como texto plano si los enlaces simbólicos de git están desactivados.

## Cuándo lo necesitás <!-- heading-id: when-you-need-it -->

- Un agente repite el mismo error entre sesiones, como ejecutar `npm test` en un repositorio con Bun o crear archivos en la carpeta equivocada.
- Los agentes vuelven a escribir funciones auxiliares que ya existen porque la estructura del repositorio no está documentada.
- Arrancás cada sesión explicando otra vez los comandos de build, las reglas de ramas o la configuración local.

Mantené el archivo raíz corto y actualizado. Poné ahí los datos estables y los comandos, y pasá los procedimientos de varios pasos a [skills](/es/atlas/agent-skills/) que solo se cargan cuando la tarea los pide. Cualquier regla que un agente nunca puede romper conviene aplicarla con [una regla de lint o una verificación](/es/atlas/architecture-checks/) en vez de un párrafo de texto.

## Cómo se comparan los formatos de instrucciones <!-- heading-id: how-instruction-formats-compare -->

| Formato | Herramientas que lo leen | Cuándo se carga | Mejor alcance | Costo de mantenimiento |
| --- | --- | --- | --- | --- |
| **`AGENTS.md`** | Codex, Cursor, opencode, Amp y otros | En cada sesión (raíz más subcarpetas tocadas) | Comandos del repositorio, estructura y reglas generales | Bajo si se mantiene debajo de 150 líneas |
| **`CLAUDE.md`** | Claude Code | En cada sesión (raíz más subcarpetas tocadas) | Igual que `AGENTS.md`, o un puntero de una línea a `@AGENTS.md` | Muy bajo cuando apunta a `AGENTS.md` |
| **`.cursor/rules`** | Cursor | Siempre, por patrón de archivos o a pedido | Reglas por tipo de archivo (por ejemplo, `*.sql` o `src/api/**`) | Medio a medida que se acumulan archivos |
| **Archivos de skill (`SKILL.md`)** | Claude Code, Codex, Cursor, Antigravity y otros | A demanda cuando la tarea coincide con la descripción | Procedimientos largos: despliegues, migraciones y listas de revisión | Bajo porque los skills que no se usan no ocupan contexto |

## Opciones populares <!-- heading-id: popular-choices -->

- **AGENTS.md**: la convención compartida que leen Codex, Cursor, opencode, Amp y muchos otros agentes.
- **CLAUDE.md**: el archivo de instrucciones de Claude Code. La mayoría de los equipos que usan varios agentes mantienen un `AGENTS.md` principal y apuntan `CLAUDE.md` con `@AGENTS.md`.
- **Kiro steering files**: archivos separados `product.md`, `tech.md` y `structure.md` que se cargan en cada sesión.
- **Referencia: [AGENTS.md de opencode (en inglés)](https://github.com/anomalyco/opencode/blob/dev/AGENTS.md)**: ejemplo de un archivo de instrucciones completo y bien mantenido.

## Plantilla mínima de AGENTS.md <!-- heading-id: minimal-agentsmd-template -->

Mantené el archivo raíz concreto y por debajo de 150 líneas. Acá tenés una plantilla mínima para empezar:

```markdown
# Project instructions

## Commands
- Install: `bun install --frozen-lockfile`
- Dev server: `bun run dev`
- Type-check and build: `bun run build`
- Tests: `bun test`
- Lint: `bun run lint`

## Repo map
- `src/app/` — Next.js routes and server actions
- `src/lib/db/` — Drizzle schema and query helpers (reuse these; do not write raw SQL in routes)
- `src/lib/billing/` — Stripe checkout and webhook handlers

## Guardrails
- Never edit files inside `src/generated/`; regenerate with `bun run db:types`.
- Validate every API request body with Zod before touching the database.
- Run `bun run lint && bun test && bun run build` before reporting a task done.
```

Y al lado, agregá un `CLAUDE.md` que lo apunte:

```markdown
@AGENTS.md
```

## Por qué inflar el archivo raíz empeora la precisión <!-- heading-id: why-bloating-the-root-file-hurts-accuracy -->

Cada línea de `AGENTS.md` se carga en el prompt en cada turno, tanto si el agente está ajustando un margen CSS como escribiendo una migración. Cuando el archivo raíz supera unos cientos de líneas, las notas viejas de depuración ocultan los comandos reales, las reglas contradictorias entran en conflicto entre sí y los modelos respetan peor cada regla puntual. Recortá notas viejas con regularidad, mové procedimientos específicos a skills y convertí las reglas repetibles en controles automáticos.

## Qué sale mal cuando los agentes saltean esto <!-- heading-id: what-goes-wrong-when-coding-agents-skip-this -->

- **Gestor de paquetes y comandos de prueba equivocados**: el agente ejecuta `npm run test` en un repositorio con Bun o pnpm, genera lockfiles incompatibles o saltea la verificación de tipos porque no ejecuta el script real de build.
- **Funciones auxiliares duplicadas y patrones inconsistentes**: sin un mapa breve del repositorio, cada sesión inventa otro formateador de fechas, otro wrapper de autenticación o otro cliente HTTP en vez de reutilizar el módulo que ya existe.
- **Cambios en carpetas generadas o copias espejo**: los agentes editan salidas de compilación, tipos generados o directorios de instalación que se sobrescriben en el despliegue siguiente.

## Qué pedirle a tu agente <!-- heading-id: what-to-tell-your-agent -->

> Escribí un `AGENTS.md` en la raíz del repositorio y un `CLAUDE.md` de una sola línea que contenga `@AGENTS.md`. Incluí los comandos exactos para instalar, ejecutar, probar, hacer lint y verificar tipos; un mapa breve de las carpetas clave y módulos compartidos para reutilizar; y límites claros para archivos generados o zonas sensibles. Mantené `AGENTS.md` debajo de [150] líneas y dejá los procedimientos largos en skills separados.
