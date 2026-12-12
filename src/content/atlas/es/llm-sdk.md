---
title: "SDK para LLM"
seoDescription: "Compará SDKs para LLM (Vercel AI SDK, OpenAI Agents SDK, Mastra y LiteLLM): una API para streaming, herramientas, JSON y agentes."
section: ai
summary: "Compará SDKs para LLM (Vercel AI SDK, OpenAI Agents SDK, Mastra y LiteLLM): una sola API para streaming, llamadas a herramientas, JSON estructurado y loops de agentes."
---

## Qué es <!-- heading-id: what-it-is -->

Un SDK para LLM se ubica entre tu código y los proveedores de modelos, como OpenAI, Anthropic y Google. En vez de escribir clientes HTTP y parsers distintos para cada proveedor, usás una sola interfaz para generar texto, recibir respuestas por streaming, invocar herramientas, obtener JSON estructurado y armar loops de agentes de varios pasos.

Esa capa única cobra valor apenas la app supera la etapa de prototipo. Los precios de los modelos cambian, los proveedores dan de baja identificadores viejos y distintas tareas requieren modelos distintos. Con un SDK para LLM cambiás un solo valor de configuración en vez de reescribir cada ruta que llama a un modelo.

## Cuándo lo necesitás <!-- heading-id: when-you-need-it -->

- Tu producto llama a un LLM en más de un lugar.
- Querés cambiar de modelo, o comparar dos modelos en paralelo, sin reescribir cómo enviás pedidos ni cómo leés las respuestas.
- Necesitás datos estructurados validados con un esquema en vez de recortar JSON desde texto en prosa.
- Tu app hace streaming hacia el navegador o deja que un modelo invoque funciones de tu aplicación.

Llamar directamente a la API REST de un proveedor sirve para una prueba rápida. Se vuelve frágil apenas sumás streaming, reintentos, timeouts, llamadas a herramientas y un segundo proveedor.

## Cómo se comparan las opciones principales <!-- heading-id: how-the-main-options-compare -->

| SDK | Lenguaje | Streaming | Salida estructurada | Cambio de proveedor | Mejor uso |
| --- | --- | --- | --- | --- | --- |
| **Vercel AI SDK** | TypeScript | Streams de servidor y hooks de UI incluidos | Nativa con Zod o JSON Schema | Cambiás el adaptador y el ID del modelo | Apps web en TypeScript y funciones full-stack con IA |
| **OpenAI Agents SDK** | TypeScript, Python | Streaming de eventos incluido | Salidas tipadas con Zod o Pydantic | Hecho para OpenAI; hay adaptadores para otros | Transferencias entre agentes, guardrails y tracing de OpenAI |
| **Mastra** | TypeScript | Incluido para agentes y workflows | Esquemas tipados con Zod | Usa los proveedores de modelos de Vercel AI SDK | Apps en TypeScript que además necesitan workflows, memoria y evals |
| **LiteLLM** | SDK de Python + proxy HTTP | Streaming unificado entre proveedores | Normalizada en más de 100 proveedores | Un gateway compatible con OpenAI y ruteo de modelos | Backends en Python o equipos que necesitan un proxy central de costos |

## Opciones populares <!-- heading-id: popular-choices -->

- **Vercel AI SDK**: kit de código abierto para TypeScript con una sola API para OpenAI, Anthropic, Google, DeepSeek y modelos abiertos. Incluye generación de texto, salida estructurada, tool calling, agentes y hooks de UI para chats.
- **OpenAI Agents SDK**: framework de OpenAI para agentes con herramientas, transferencia de tareas entre agentes, guardrails y tracing. Está disponible para TypeScript y Python.
- **Mastra**: framework de agentes en TypeScript con workflows, memoria, RAG y evals incluidos.
- **LiteLLM**: SDK de Python y servidor proxy que expone más de 100 proveedores con el formato de API de OpenAI. Sirve como gateway central para límites de gasto, ruteo con respaldo y límites de solicitudes.

## Ejemplo mínimo en TypeScript <!-- heading-id: minimal-typescript-example -->

Dejá la selección del modelo en un módulo compartido, validá cada respuesta estructurada con [Zod](/es/atlas/schema-validation/) y pasá un timeout explícito para que un proveedor lento nunca bloquee una ruta del servidor:

```ts
import { generateObject, NoObjectGeneratedError } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

const DEFAULT_MODEL = openai(process.env.LLM_MODEL ?? "gpt-4.1-mini");

const SupportTicketSchema = z.object({
  category: z.enum(["billing", "bug", "feature", "account"]),
  urgency: z.enum(["low", "medium", "high"]),
  summary: z.string().min(10).max(200),
});

export async function classifyTicket(message: string) {
  try {
    const { object } = await generateObject({
      model: DEFAULT_MODEL,
      schema: SupportTicketSchema,
      prompt: `Classify this customer support message:\n\n${message}`,
      abortSignal: AbortSignal.timeout(15_000),
    });
    return { ok: true as const, data: object };
  } catch (error) {
    if (NoObjectGeneratedError.isInstance(error)) {
      return { ok: false as const, reason: "invalid_schema" as const };
    }
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return { ok: false as const, reason: "timeout" as const };
    }
    return { ok: false as const, reason: "provider_error" as const };
  }
}
```

Con este wrapper, el resto del código recibe un resultado tipado en vez de texto crudo del modelo. Cambiar `openai(...)` por `anthropic(...)` implica editar una sola línea, y los timeouts o respuestas mal formadas devuelven estados de error explícitos que podés mostrar en la interfaz.

## Qué sale mal cuando los agentes saltean esto <!-- heading-id: what-goes-wrong-when-coding-agents-skip-this -->

- **Llamadas directas a un proveedor repartidas en varias rutas**: un agente importa `OpenAI` en cinco handlers distintos, cada uno con su formato de prompt, encabezados y manejo de errores. Cambiar de modelo después te obliga a editar cada ruta a mano.
- **`JSON.parse` frágil sobre texto libre**: sin salida estructurada validada con esquema, el agente le pide al modelo que «responda solo en JSON» y recorta bloques de código con una expresión regular. La primera oración extra o campo faltante rompe producción.
- **Falta de timeouts y reintentos**: las llamadas por defecto pueden quedar colgadas más allá del límite de una función serverless cuando un proveedor se demora, dejando a los usuarios frente a un spinner infinito y disparando reintentos duplicados.
- **Identificadores de modelos dispersos**: los nombres de los modelos quedan copiados en rutas, tareas en segundo plano y pruebas. Cuando un proveedor retira un modelo o querés bajar costos en tareas secundarias, media app falla o sigue usando el modelo caro.

## Qué pedirle a tu agente <!-- heading-id: what-to-tell-your-agent -->

> Usá [Vercel AI SDK] para todas las llamadas a modelos detrás de un único wrapper en `src/lib/ai.ts`. Leé el identificador del modelo desde una variable de configuración central para cambiar de proveedor sin tocar los handlers de las rutas. Usá salida estructurada con un esquema de [Zod](/es/atlas/schema-validation/) siempre que el código necesite datos estructurados en vez de prosa, pasá `AbortSignal.timeout` en cada llamada y devolvé errores tipados explícitos para timeouts, fallas de esquema y caídas del proveedor.
