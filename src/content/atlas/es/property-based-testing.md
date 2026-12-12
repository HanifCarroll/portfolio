---
title: "Pruebas basadas en propiedades"
seoDescription: "Pruebas basadas en propiedades con fast-check y Hypothesis: verificá invariantes con cientos de entradas generadas en vez de pocos ejemplos."
section: tests
summary: "Pruebas basadas en propiedades en TypeScript con fast-check (y Hypothesis en Python): verificá invariantes con cientos de entradas generadas en vez de unos pocos ejemplos elegidos a mano."
---

## Qué son <!-- heading-id: what-it-is -->

Una prueba unitaria común verifica un ejemplo elegido a mano: `sort([3, 1, 2])` devuelve `[1, 2, 3]`. Las pruebas basadas en propiedades definen un invariante que tiene que cumplirse con cualquier entrada válida, como «la salida está ordenada y contiene los mismos elementos que la entrada». La biblioteca genera cientos de entradas aleatorias para intentar romper esa regla. Cuando una entrada falla, la reduce de forma automática al contraejemplo más chico que reproduce el bug.

En TypeScript, `fast-check` funciona dentro de Vitest o Jest sin necesidad de otro ejecutor de pruebas. En vez de adivinar casos borde como cadenas vacías, descuentos de cero centavos, caracteres Unicode o enteros gigantes, describís los generadores de entrada (`arbitraries`) y el ejecutor genera entradas que rompen el invariante.

## Cuándo las necesitás <!-- heading-id: when-you-need-it -->

- Tu lógica de negocio depende de reglas que se tienen que cumplir con cualquier entrada: codificar y decodificar devuelve el valor original, los totales de facturas nunca son negativos y procesar un webhook dos veces deja el mismo estado que procesarlo una sola vez.
- Siguen apareciendo bugs en casos borde que nadie anotó en un archivo de pruebas, como listas vacías, espacios al final, emojis, años bisiestos o redondeos con coma flotante.
- Querés un contrato de comportamiento que siga sirviendo después de refactorizaciones o reescrituras con agentes.

Esto importa todavía más con agentes de programación. Un agente escribe pruebas de ejemplo para los casos habituales que ya estaban en el prompt. Las pruebas de propiedades pasan entradas generadas a la función, con casos que ni vos ni el agente escribieron a mano.

## Cómo se comparan los enfoques de prueba <!-- heading-id: how-testing-approaches-compare -->

| Enfoque | Cómo se eligen las entradas | Qué bugs detecta mejor | Tiempo y uso en CI | Herramientas en TypeScript / Python |
| --- | --- | --- | --- | --- |
| **Pruebas basadas en ejemplos** | Escritas a mano para escenarios puntuales | Regresiones en flujos conocidos y payloads exactos de UI o API | Muy rápidas; corren en cada commit | Vitest, Jest, Bun test / pytest |
| **Pruebas basadas en propiedades** | Generadas desde esquemas tipados y reducidas al fallar | Matemática en bordes, ida y vuelta de parsers, idempotencia e invariantes | Rápidas a medias (100–500 corridas por propiedad); corren en CI | `fast-check` / Hypothesis |
| **Fuzzing** | Alto volumen de payloads mutados durante minutos u horas | Caídas, excepciones sin capturar, inyecciones y entradas que bloquean el proceso | Más lento; conviene en un job nocturno o asíncrono de CI | Jazzer.js, Schemathesis / Atheris |

## Opciones populares <!-- heading-id: popular-choices -->

- **fast-check**: la biblioteca estándar de pruebas basadas en propiedades para TypeScript y JavaScript. Genera entradas estructuradas, repite fallas con una semilla y reduce los casos fallidos a ejemplos mínimos. Funciona con Vitest, Jest y Bun test.
- **Hypothesis**: la biblioteca consolidada para Python, con reducción automática y base de datos de fallas previas.
- **Schemathesis**: pruebas basadas en propiedades para APIs HTTP completas generadas desde un esquema OpenAPI o GraphQL. Mirá [Fuzzer](/es/atlas/fuzzer/).
- **Workflow separado de CI**: dejá las propiedades rápidas (100 corridas) en tu suite común y ejecutá semillas más largas o fuzzers de API en un job aparte para no frenar los pull requests.

## Ejemplo mínimo en TypeScript con fast-check <!-- heading-id: minimal-typescript-example-with-fast-check -->

Acá tenés una prueba en Vitest con `fast-check` que verifica dos propiedades concretas: cualquier porcentaje de descuento mantiene el total entre `0` y el subtotal original, y un codificador/decodificador de parámetros de URL devuelve el mismo objeto para cualquier filtro:

```ts
import { describe, expect, it } from "vitest";
import fc from "fast-check";

function applyDiscountCents(subtotalCents: number, percentOff: number): number {
  const clampedPercent = Math.min(100, Math.max(0, percentOff));
  return Math.round((subtotalCents * (100 - clampedPercent)) / 100);
}

function encodeFilters(filters: { q: string; page: number }): string {
  const params = new URLSearchParams({ q: filters.q, page: String(filters.page) });
  return params.toString();
}

function decodeFilters(query: string): { q: string; page: number } {
  const params = new URLSearchParams(query);
  return { q: params.get("q") ?? "", page: Number(params.get("page") ?? "1") };
}

describe("pricing and URL properties", () => {
  it("keeps discounted totals between 0 and the original subtotal", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 10_000_000 }),
        fc.integer({ min: -50, max: 150 }),
        (subtotal, percent) => {
          const total = applyDiscountCents(subtotal, percent);
          expect(total).toBeGreaterThanOrEqual(0);
          expect(total).toBeLessThanOrEqual(subtotal);
        },
      ),
    );
  });

  it("round-trips arbitrary search strings and page numbers", () => {
    fc.assert(
      fc.property(
        fc.record({ q: fc.string(), page: fc.integer({ min: 1, max: 500 }) }),
        (filters) => {
          expect(decodeFilters(encodeFilters(filters))).toEqual(filters);
        },
      ),
    );
  });
});
```

Si `encodeFilters` hubiera concatenado `` `q=${filters.q}&page=${filters.page}` `` a mano en vez de usar `URLSearchParams`, esta prueba fallaría enseguida y `fast-check` reduciría la falla a un contraejemplo mínimo como `{ q: "&", page: 1 }` o `{ q: "+", page: 1 }`, junto con una semilla que podés guardar como prueba de regresión fija.

## Buenas propiedades para apps web y con IA <!-- heading-id: good-properties-for-web-and-ai-apps -->

- **Ida y vuelta (round-trip)**: `decode(encode(x)) === x` para parámetros de URL, exportaciones CSV, cursores de paginación y serializadores propios.
- **Idempotencia**: procesar dos veces el mismo ID de webhook, clave de formulario o lote de sincronización deja la base de datos en el mismo estado.
- **Conservación y límites**: el total de un pedido coincide con la suma de los ítems menos descuentos, el stock nunca baja de cero y la paginación nunca repite registros entre páginas.
- **Seguridad del parser ante salidas de LLM**: pasar cadenas mal formadas por tu parser de respuestas nunca lanza una excepción sin manejar.

## Qué sale mal cuando los agentes saltean esto <!-- heading-id: what-goes-wrong-when-coding-agents-skip-this -->

- **Pruebas que repiten los mismos supuestos erróneos**: un agente escribe `expect(calcPrice(100, 10)).toBe(90)` con los mismos valores para los que escribió la implementación, sin probar porcentajes negativos, `0`, `NaN` ni redondeos en centavos.
- **Manejo frágil de texto**: los agentes prueban `"hello world"` y publican código que se rompe con `&`, `%`, comillas, cadenas vacías o caracteres multibyte en nombres de clientes.
- **Regresiones ocultas al refactorizar**: cuando otra sesión reescribe un módulo, dos ejemplos prolijos siguen pasando mientras casos reales fallan en producción.

## Qué pedirle a tu agente <!-- heading-id: what-to-tell-your-agent -->

> Agregá pruebas basadas en propiedades en TypeScript con [fast-check] en Vitest para [las funciones de precios, fechas y serialización]. Listá los invariantes que siempre tienen que cumplirse (límites, ida y vuelta e idempotencia) antes de tocar el código y escribí una prueba `fc.assert(fc.property(...))` por cada invariante. Cada vez que una prueba detecte una falla, guardá también el contraejemplo mínimo como prueba de regresión fija.
