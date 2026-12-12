---
title: "Especificaciones formales y verificación"
seoDescription: "Usá especificaciones formales y verificadores de modelos (Quint, TLA+, Alloy) para detectar errores de orden y concurrencia antes de programar."
section: tests
summary: "Usá especificaciones formales y verificadores de modelos (Quint, TLA+, Alloy y chequeos de máquinas de estados) para verificar caminos modelados y detectar errores de orden como cobros duplicados."
---

## Qué son <!-- heading-id: what-it-is -->

Una especificación formal describe un sistema como estados, transiciones e invariantes que siempre tienen que cumplirse: «un pedido pagado nunca vuelve a pendiente», «un saldo nunca es negativo» o «un webhook de pago nunca acredita saldo dos veces». Un model checker recorre cada secuencia alcanzable de pasos hasta los límites que definas e imprime la traza exacta que rompe una regla.

Las pruebas unitarias comunes verifican solo los caminos que una persona o un agente pensó en escribir. Un model checker busca de forma automática intercalados, reintentos y eventos que llegan fuera de orden. Las especificaciones formales funcionan en dos niveles: un modelo de alto nivel verifica un flujo como el checkout, los webhooks de cobro o la sincronización antes o en paralelo al código, mientras que los contratos a nivel de código anotan funciones reales con precondiciones y poscondiciones que verifica un prover.

## Cuándo las necesitás <!-- heading-id: when-you-need-it -->

- Tu aplicación tiene una máquina de estados implícita repartida entre handlers de API, tareas en segundo plano y webhooks, y nadie puede listar todos los caminos que puede recorrer. Mirá [Máquinas de estados](/es/atlas/state-machines/).
- Los bugs vienen del orden de los eventos: reintentos duplicados, dos pedidos concurrentes o un webhook que llega antes de la redirección del navegador.
- Romper una regla cuesta plata o confianza, como cobrarle dos veces a un cliente, otorgar créditos duplicados, exponer registros privados o perder un pedido.

Las especificaciones formales se complementan bien con agentes de programación. Una especificación es lo bastante corta para que una persona la lea en cinco minutos y, cuando falla un invariante, el verificador imprime una traza de contraejemplo concreta para que el agente corrija el problema. No hace falta modelar toda la app; alcanza con modelar un flujo riesgoso por vez.

## Cómo se comparan los enfoques principales <!-- heading-id: how-the-main-approaches-compare -->

| Enfoque | Sintaxis y curva de aprendizaje | Cómo verifica caminos | Mejor uso | Costo de adopción |
| --- | --- | --- | --- | --- |
| **TLA+** | Notación matemática; curva más empinada | Búsqueda exhaustiva de estados con TLC | Protocolos concurrentes y distribuidos, colas y consenso | Medio a alto |
| **Alloy** | Lógica relacional; modelos compactos | Solver acotado que encuentra contraejemplos en segundos | Modelos de permisos, invariantes de esquema y reglas estructurales | Medio |
| **Quint** | Sintaxis tipada y cercana a código sobre TLA+ | Simulador incorporado más model checker | Flujos de producto: checkout, webhooks de pago y sincronización | Bajo a medio |
| **Chequeos de máquinas de estados** | Tablas de estados en TypeScript o Python (por ejemplo, XState) | Recorrido de grafos o pruebas generadas contra código real | Forzar transiciones permitidas directamente dentro de los handlers | Bajo |

## Opciones populares <!-- heading-id: popular-choices -->

- **Quint**: lenguaje de especificación basado en TLA+, con sintaxis tipada, REPL, simulador aleatorio y model checker. Práctico para modelar flujos de apps junto a código en TypeScript o Python.
- **TLA+**: lenguaje de especificación y model checker consolidado para sistemas concurrentes y distribuidos.
- **Alloy**: herramienta liviana de modelado relacional que sirve muy bien para revisar relaciones de datos y reglas de acceso.
- **LemmaScript**: contratos para TypeScript escritos como comentarios (`requires`, `ensures`, `invariant`) y verificados con Dafny, para validar funciones reales debajo de una especificación de alto nivel.

## Ejemplo mínimo de flujo <!-- heading-id: minimal-workflow-example -->

Acá tenés una especificación chica en Quint para un handler de webhooks de pago. El invariante `noDoubleCharge` detecta cualquier secuencia de transiciones donde un webhook de pago cobra dos veces el mismo pedido:

```text
module payment_webhook {
  var status: str
  var charges: int
  var seenEvents: Set[str]

  val EVENT_IDS = Set("evt_1", "evt_2")

  action init = all {
    status' = "pending",
    charges' = 0,
    seenEvents' = Set(),
  }

  action handlePaidWebhook(eventId: str): bool = all {
    not(seenEvents.contains(eventId)),
    status == "pending",
    status' = "paid",
    charges' = charges + 1,
    seenEvents' = seenEvents.union(Set(eventId)),
  }

  action ignoreDuplicate(eventId: str): bool = all {
    seenEvents.contains(eventId),
    status' = status,
    charges' = charges,
    seenEvents' = seenEvents,
  }

  action step = {
    nondet eventId = EVENT_IDS.oneOf()
    any {
      handlePaidWebhook(eventId),
      ignoreDuplicate(eventId),
    }
  }

  val noDoubleCharge = charges <= 1
}
```

Con los dos controles activos, `noDoubleCharge` se cumple en cada camino alcanzable desde `step`. Si sacás `status == "pending"` y dependés solo de `seenEvents`, el verificador encuentra un contraejemplo de dos pasos donde `"evt_1"` y `"evt_2"` ejecutan `handlePaidWebhook` y llevan `charges` a `2`. A la inversa, en un flujo de recarga de créditos donde se permiten varios pagos y `status == "pending"` no bloquea pagos futuros, sacar `seenEvents` deja que un reintento de `"evt_1"` acredite saldo dos veces. Cuando el modelo pasa, esos dos controles se traducen directo a una restricción única sobre `stripe_event_id` en la base de datos y a un `UPDATE ... WHERE status = 'pending'`.

## Cuándo valen la pena y cuándo sobran <!-- heading-id: when-formal-specs-pay-off-vs-overkill -->

Las especificaciones formales valen la pena cuando las transiciones de estado involucran dinero, control de acceso, colas de varios pasos o webhooks asíncronos donde los reintentos y las condiciones de carrera ocurren sí o sí en producción. Dedicar dos horas a una especificación de 60 líneas sale mucho más barato que devolver cobros duplicados o auditar registros de facturación corruptos.

Sobran para páginas de marketing, formularios CRUD simples, pipelines de contenido estático o endpoints de un solo paso sin estado compartido. Para esas partes de una app, los esquemas tipados y las pruebas de integración comunes alcanzan con mucho menos esfuerzo.

## Qué sale mal cuando los agentes saltean esto <!-- heading-id: what-goes-wrong-when-coding-agents-skip-this -->

- **Pruebas solo del camino feliz**: los agentes escriben pruebas unitarias que ejecutan `createCheckout -> webhookPaid -> renderSuccess` en orden prolijo, sin cubrir qué pasa si el webhook llega dos veces o antes de que termine la redirección.
- **Falta de controles de idempotencia**: sin modelar entregas duplicadas, un agente suma saldo con `credits = credits + 100` en cada POST del webhook en vez de guardar los identificadores procesados en una tabla con clave única.
- **Estados imposibles abiertos**: los handlers verifican `if (order)` en vez de validar el estado actual, lo que permite que un pedido reembolsado o cancelado vuelva a `paid` cuando llega un reintento demorado.

## Qué pedirle a tu agente <!-- heading-id: what-to-tell-your-agent -->

> Modelá [el flujo de checkout y webhooks de pago] como una especificación en [Quint]. Enumerá cada estado, acción y camino de reintento, incluidos webhooks duplicados y fuera de orden, y escribí invariantes para las reglas que siempre se tienen que cumplir, como [un pedido nunca se cobra ni acredita dos veces]. Ejecutá el simulador y el model checker; cuando falle un invariante, mostrame la traza del contraejemplo y corregí tanto la especificación como los controles equivalentes en la base de datos.
