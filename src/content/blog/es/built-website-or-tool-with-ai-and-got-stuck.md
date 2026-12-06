---
title: "¿Armaste un sitio o herramienta con IA y te trabaste? Qué revisar primero"
seoTitle: "Te trabaste con un sitio o app hecha con IA: qué revisar primero"
description: "Guía en lenguaje simple para dueños de negocios chicos y freelancers que armaron un sitio, formulario o herramienta con Lovable, Bolt, v0 o ChatGPT y chocaron contra el muro del 90%."
pubDate: "2026-12-06T08:30:00-03:00"
tags:
  - ia
  - rescate de aplicaciones
  - sitios web
  - negocios chicos
ctaVariant: appRescue
---

Herramientas como Lovable, Bolt, v0, Replit y ChatGPT hacen sorprendentemente fácil que un dueño de negocio o freelancer tenga funcionando el 80% de un sitio web, una calculadora, un portal de clientes o una herramienta de reservas en una sola tarde.

Después aparece el muro del 90%. Le pedís a la IA que arregle un detalle —un formulario de contacto, un enlace de pago, el inicio de sesión o la vista en celular— y rompe sin avisar algo que diez minutos antes funcionaba bien. Tras dos horas dando vueltas con prompts, no sabés si seguir probando, empezar de cero o pedirle ayuda a un ingeniero.

Antes de descartar lo que ya hiciste o perder otro fin de semana en vueltas, revisá esta lista en lenguaje simple.

## 4 cosas que podés revisar y corregir vos sin riesgo <!-- heading-id: 4-things-you-can-safely-check-and-fix-yourself -->

Si tu proyecto es sobre todo un sitio institucional, una página de aterrizaje o una calculadora simple, probá primero estos cuatro pasos:

### 1. Dejá de juntar 5 cambios en un solo prompt <!-- heading-id: 1-stop-stacking-5-changes-into-one-prompt -->

Los constructores con IA se enredan cuando un mismo mensaje pide «arreglá el menú móvil, cambiá los colores, conectá el formulario y actualizá los precios». Volvé a la última versión que funcionaba si tu herramienta tiene historial, pedí **un solo cambio chico por vez** y probalo en el navegador antes de seguir.

### 2. Probalo como un cliente real en una ventana de incógnito <!-- heading-id: 2-test-as-a-real-visitor-in-an-incognito-window -->

Las vistas previas de herramientas con IA suelen mantener tu sesión iniciada o guardar datos de prueba. Abrí tu enlace publicado en una ventana privada desde el celular y hacé el recorrido exacto de un cliente, desde tocar un botón hasta enviar el formulario. Anotá en qué paso exacto deja de funcionar.

### 3. Comprobá si Google y ChatGPT pueden leer tu sitio <!-- heading-id: 3-check-whether-google-and-chatgpt-can-actually-see-your-site -->

Muchos sitios generados con IA salen publicados con títulos genéricos (`Vite App`, `My App`), sin descripción o con un HTML inicial vacío hasta que termina de cargar JavaScript. Pasá tu enlace publicado por la [revisión gratuita de sitio para Google y ChatGPT](/es/tools/site-check/) para ver si los buscadores leen tu titular y tu texto.

### 4. Fijate si una herramienta estándar puede reemplazar la parte trabada <!-- heading-id: 4-check-whether-a-standard-tool-can-replace-the-stuck-piece -->

Si tu calendario de reservas o tu pantalla de cobro armada con IA se sigue rompiendo, no hace falta seguir insistiendo con prompts. Insertar un enlace de Cal.com, Calendly, un link de pago de Stripe o un formulario de Tally dentro de tu sitio suele resolver todo el problema en quince minutos y con mucho menos riesgo.

## 5 señales de que conviene pasárselo a un ingeniero <!-- heading-id: 5-signs-it-is-time-to-hand-it-to-an-engineer -->

Seguí ajustando textos y diseño por tu cuenta, pero frená y pedí ayuda técnica si te encontrás con cualquiera de estas cinco trabas:

1. **Cada arreglo rompe otra pantalla sin relación:** Casi siempre indica que la estructura interna del código se enredó y más prompts solo van a mover el error de lugar en vez de resolver la causa de raíz.
2. **Hay cuentas de clientes, inicios de sesión o datos privados:** Las herramientas con IA suelen dejar permisos de base de datos abiertos o mezclar sesiones de usuarios. No conviene adivinar en esa parte cuando entran datos reales de clientes.
3. **Los pagos o suscripciones fallan de forma irregular:** Cobrar dos veces, no habilitar el acceso tras un pago o perder un pedido al recargar la página requiere validaciones serias del lado del servidor.
4. **Los correos, formularios o integraciones fallan en silencio:** La pantalla muestra «¡Enviado!», pero nada llega a tu bandeja o CRM por configuraciones de dominio, filtros de spam o claves faltantes.
5. **Publicar en tu dominio real o conectar herramientas externas se traba:** Las variables de entorno, los registros DNS y las credenciales de API son el lugar donde alguien no técnico pierde días por un mínimo detalle de configuración.

## Casi nunca hace falta rehacer todo desde cero <!-- heading-id: you-rarely-need-to-rebuild-from-scratch -->

Trabarse en el 90% no significa que hayas perdido el tiempo. Tener un prototipo funcionando —aunque esté desordenado por dentro— le muestra a un ingeniero exactamente qué pantallas, campos y comportamiento querés, ahorrando semanas de ida y vuelta.

En muchos casos, un ingeniero puede revisar lo que ya armaste, asegurar la base de datos, el inicio de sesión, los pagos o el envío de formularios, corregir los errores de raíz y dejarlo publicado en tu dominio real sin tirar el proyecto a la basura.

Si estás trabado ahora mismo, podés ver cómo trabajo con precio fijo en mi página de [rescate de aplicaciones](/es/app-rescue/), o escribirme por la [página de contacto](/es/contact/) con tu enlace y qué está fallando: te voy a decir con honestidad si es un ajuste chico que podés hacer solo, un rescate puntual o algo que conviene resolver con una herramienta ya armada.
