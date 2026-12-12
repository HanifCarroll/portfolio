---
title: "Gestor de tareas para agentes"
seoDescription: "Compará gestores de tareas para agentes (planes en archivos, GitHub Issues, Beads, Linear y Jira) para coordinar trabajo entre sesiones."
section: agent
summary: "Compará gestores de tareas para agentes de programación (planes en archivos, GitHub Issues, Beads y Linear o Jira) para coordinar trabajo entre sesiones sin choques."
---

## Qué es <!-- heading-id: what-it-is -->

Un gestor de tareas para agentes guarda el trabajo pendiente en issues estructurados que los agentes de programación pueden crear, tomar, actualizar y cerrar desde la línea de comandos o por MCP. Los buenos gestores registran qué tareas bloquean a cuáles, así que un agente que empieza una sesión nueva puede pedir la siguiente tarea desbloqueada en vez de leer una lista en Markdown de 400 líneas.

Cuando una tarea dura varias sesiones o involucra varios agentes, el historial del chat es el lugar equivocado para guardarla. Las ventanas de contexto se compactan, las terminales se cierran y la sesión siguiente arranca sin contexto previo. Un gestor estructurado mantiene los criterios de aceptación, las dependencias y el estado actual fuera del prompt para retomar el trabajo sin volver a explicar todo el proyecto.

## Cuándo lo necesitás <!-- heading-id: when-you-need-it -->

- Las tareas secundarias quedan olvidadas cuando termina o se compacta una sesión.
- Tus archivos `TODO.md` quedan desactualizados, se alejan del código real y se contradicen entre sí.
- Ejecutás dos o más agentes en paralelo y necesitás que tomen tareas separadas sin editar los mismos archivos.
- Querés dejar los requisitos fuera de prompts sueltos en el chat, lo que también hace más rápida y concreta la [revisión de código con IA](/es/atlas/ai-code-review/).

## Cómo se comparan los gestores de tareas para agentes <!-- heading-id: how-task-trackers-for-agents-compare -->

| Opción | Dónde se guardan las tareas | Seguimiento de dependencias | Seguridad con varios agentes | Visibilidad para personas | Mejor uso |
| --- | --- | --- | --- | --- | --- |
| **Planes en archivos (`TODO.md` / `PLAN.md`)** | Archivos Markdown en git | Solo texto manual | Baja; ramas paralelas generan conflictos de merge | Buena en repositorios chicos | Tareas de un solo agente que terminan en 1 o 2 sesiones |
| **GitHub Issues + CLI `gh`** | GitHub (fuera del árbol de trabajo git) | Sub-issues o referencias enlazadas | Buena con responsables, etiquetas y vínculos a PRs | Alta; visible para todo el equipo | Repositorios propios o en equipo que ya trabajan con PRs en GitHub |
| **Beads (`bd`) / gestores locales** | Almacén estructurado dentro del repo | Grafo de dependencias nativo (consultas `ready`) | Alta; toma atómica y bloqueos explícitos | Media (enfocado en CLI/TUI) | Flujos intensivos con varios agentes y refactorizaciones largas |
| **Linear / Jira** | Plataforma alojada vía CLI o MCP | Bloqueos, ciclos y sprints incluidos | Alta con estados de ticket y ramas vinculadas | Alta para clientes, PMs y agencias | Proyectos de clientes y equipos que ya organizan sprints ahí |

## Opciones populares <!-- heading-id: popular-choices -->

- **Beads (`bd`)**: gestor de issues con dependencias de Steve Yegge pensado para agentes de programación. Los agentes consultan qué tareas están listas y actualizan estados sin mantener archivos TODO gigantes en Markdown.
- **GitHub Issues + CLI `gh`**: los agentes pueden ejecutar `gh issue list`, `gh issue create` y `gh issue comment` directo desde la terminal, y los issues quedan vinculados a commits y pull requests.
- **Linear**: gestor rápido con servidor MCP oficial, triage ágil por teclado e integraciones para agentes.
- **Jira**: habitual en equipos de clientes; conectalo con una CLI liviana o un servidor MCP para que los agentes lean los criterios de aceptación del ticket en vez de resúmenes copiados a mano.

## Estructura mínima para pasar trabajo entre sesiones <!-- heading-id: minimal-multi-session-handoff-structure -->

Usés GitHub Issues, Beads o un gestor local en el repositorio, cada tarea debería registrar cuatro datos antes de cerrar una sesión: alcance, bloqueos, comando de verificación y el próximo paso exacto. Acá tenés un comentario corto de traspaso que un agente puede sumar con `gh issue comment`:

```markdown
## Session handoff — 2026-12-06
- **Status:** In progress (branch `feat/stripe-webhook-idempotency`)
- **Done:** Added unique index on `stripe_events.event_id` and updated `/api/webhooks/stripe` handler.
- **Verified with:** `bun test src/lib/billing/` (14 passing)
- **Blocked by:** None
- **Next step:** Add replay test for out-of-order `invoice.payment_failed` event, then open draft PR.
```

Ese registro de cinco líneas evita que la sesión siguiente tenga que leer todos los archivos modificados solo para averiguar qué está terminado y qué todavía necesita pruebas.

## Qué sale mal cuando los agentes saltean esto <!-- heading-id: what-goes-wrong-when-coding-agents-skip-this -->

- **Pendientes perdidos tras la compactación**: un agente encuentra un bug secundario mientras resuelve una función, lo informa en el chat y nunca crea un issue. Cuando termina la sesión, nadie lo arregla hasta que lo reporta un usuario.
- **Agentes en paralelo pisándose el trabajo**: dos sesiones leen el mismo prompt ambiguo o un `TODO.md` viejo, las dos editan el mismo handler de ruta y una pisa el arreglo de la otra.
- **Tareas marcadas como terminadas antes de tiempo**: sin criterios de aceptación ni una línea de verificación en el ticket, un agente frena apenas termina de editar código sin correr pruebas, migraciones ni el build.
- **Listas viejas que confunden a sesiones futuras**: una casilla sin marcar en `TODO.md` parece pendiente aunque alguien la publicó la semana pasada, y hace que un agente reescriba código que ya funcionaba.

## Qué pedirle a tu agente <!-- heading-id: what-to-tell-your-agent -->

> Registrá todo trabajo de varios pasos en [Beads / GitHub Issues]. Cuando detectes trabajo pendiente fuera de la tarea actual, creá un issue con criterios claros de aceptación en vez de dejar un comentario `TODO` en el código. Al empezar cada sesión, tomá el issue desbloqueado de mayor prioridad; antes de frenar, anotá qué cambiaste, los comandos exactos de verificación que corriste y el próximo paso en ese issue.
