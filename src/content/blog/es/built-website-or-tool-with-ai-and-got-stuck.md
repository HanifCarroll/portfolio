---
title: "¿Armaste un sitio o herramienta con IA y te trabaste? Qué revisar primero"
seoTitle: "Te trabaste con un sitio o app hecha con IA: qué revisar primero"
description: "Guía en lenguaje simple para dueños de negocios chicos y freelancers que armaron un sitio, formulario o herramienta con Lovable, Bolt, v0 o ChatGPT y chocaron contra el muro del 90%."
pubDate: "2026-12-06T08:30:00-03:00"
updatedDate: "2026-12-08"
tags:
  - ia
  - rescate de aplicaciones
  - sitios web
  - negocios chicos
ctaVariant: appRescue
---

Lovable, Bolt, v0, Replit y ChatGPT hacen fácil tener el 80% de un sitio web, una calculadora, un portal de clientes o una herramienta de reservas funcionando en una tarde. Después te trabás cerca del 90%. Intentás arreglar un formulario, un enlace de pago, el inicio de sesión o la vista en celular, y ese cambio rompe algo que funcionaba bien hace 10 minutos.

Antes de tirar el proyecto o pasar otro fin de semana mandando prompts al mismo error, pasá por esta lista. Muchas veces podés resolver problemas de un sitio institucional con 4 controles simples, mientras que 5 señales técnicas claras indican que pasárselo a un ingeniero te va a ahorrar semanas.

## 4 cosas que podés revisar y corregir vos sin riesgo <!-- heading-id: 4-things-you-can-safely-check-and-fix-yourself -->

Si tu proyecto es sobre todo un sitio institucional o una herramienta simple, empezá por estos 4 controles antes de llamar a nadie.

- **Dejá de juntar 5 cambios en 1 prompt.** Los prompts largos le dan a la herramienta demasiados lugares para meter errores a la vez. Si tu plataforma tiene historial de versiones, volvé a la última que funcionaba. Después pedí 1 cambio chico por vez y probá el sitio tras cada cambio antes de pedir el siguiente.
- **Probá el sitio como un visitante real.** Abrí tu sitio en una ventana de incógnito desde el celular, no solo en la vista previa de tu computadora. Recorré el flujo principal de principio a fin y anotá en qué paso exacto falla. Saber el paso exacto hace mucho más fácil arreglarlo o explicarlo si después pedís ayuda.
- **Comprobá si Google y ChatGPT pueden leer el sitio.** Los sitios armados con IA muchas veces salen con títulos por defecto como `Vite App` o `My App` y un HTML inicial vacío que los buscadores no leen bien. Podés pasar tu dirección por mi [herramienta gratuita de revisión de sitio](/es/tools/site-check/) para ver qué cargan Google y ChatGPT cuando entran.
- **Reemplazá funciones rotas hechas a medida por una herramienta estándar.** Si un calendario de reservas, un formulario o un cobro hecho con IA se sigue rompiendo, fijate si una herramienta estándar lo reemplaza en 15 minutos. Usar Cal.com, Calendly, un Stripe Payment Link o un formulario de Tally suele ser más rápido y confiable que depurar código a medida para un flujo estándar.

## 5 señales de que es momento de pasárselo a un ingeniero <!-- heading-id: 5-signs-it-is-time-to-hand-it-to-an-engineer -->

Si esos 4 controles no resuelven el problema, buscá estas 5 señales. Cualquiera de ellas es un buen motivo para frenar con los prompts y pasarle el código a un ingeniero.

- **Cada arreglo rompe otra pantalla sin relación.** Cuando corregir un botón en una página rompe un formulario o diseño en otro lado, el código de fondo se enredó. Más prompts suelen sumar parches en vez de arreglar la causa.
- **Tu aplicación maneja cuentas de clientes, inicios de sesión o datos privados.** No es seguro adivinar con permisos abiertos de base de datos o sesiones mezcladas. Si los clientes inician sesión o cargan datos privados, necesitás a alguien que verifique las reglas de seguridad en el código y la base de datos.
- **Los pagos o suscripciones fallan de forma irregular.** Cobros dobles, accesos que no se habilitan o pedidos que desaparecen al recargar la página son difíciles de resolver a prueba y error con prompts. El dinero y el acceso de clientes necesitan lógica confiable detrás.
- **Los correos, formularios o webhooks fallan en silencio.** La pantalla muestra Enviado, pero nada llega a tu bandeja ni a tu herramienta conectada. La mayoría de las veces la causa está en registros DNS, filtros de spam o claves faltantes, y el constructor con IA no tiene acceso a esas configuraciones externas.
- **Publicar en tu dominio real o conectar herramientas externas se traba.** Trabarse con variables de entorno, DNS y claves de API puede hacerte perder días si estás probando a ciegas. Un ingeniero suele configurar esas piezas directo y verificar que todo conecte bien.

## Casi nunca hace falta rehacer todo desde cero <!-- heading-id: you-rarely-need-to-rebuild-from-scratch -->

Trabarse en el 90% no es tiempo perdido. Un prototipo funcionando le muestra a un ingeniero exactamente qué pantallas, campos y comportamiento querés, ahorrando semanas de ida y vuelta.

En la mayoría de los casos, un ingeniero puede revisar lo que ya armaste, asegurar la autenticación, los datos, los pagos y los formularios, corregir los errores de raíz y dejar el sitio en tu dominio real.

Ayudo a fundadores y dueños de negocios a hacer esto con precio fijo desde mi página de [rescate de aplicaciones](/es/app-rescue/). Si tenés un sitio o herramienta armada con IA que se trabó, mandame tu dirección y una nota corta sobre qué está fallando por mi [página de contacto](/es/contact/). Lo miro y te digo con honestidad si necesita un ajuste que podés hacer vos, un rescate puntual o una herramienta ya armada.
