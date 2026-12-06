---
title: "¿Tu app hecha con Lovable, Bolt o Cursor se trabó antes de lanzar? 7 bugs de producción para revisar primero"
seoTitle: "Bugs en apps de Lovable, Bolt y Cursor: 7 revisiones clave"
description: "Siete fallas de producción que frenan apps creadas con Lovable, Bolt o Cursor antes de lanzar: permisos, webhooks de Stripe, lógica duplicada, migraciones y falta de pruebas."
pubDate: "2026-12-06"
tags:
  - app rescue
  - AI coding
  - production
  - Lovable
  - Cursor
ctaVariant: appRescue
---

Herramientas como Lovable, Bolt, Replit y Cursor pueden llevar una app de una idea a un prototipo funcional en un fin de semana. Después invitás a los primeros usuarios de prueba, activás cobros reales con Stripe o intentás publicar en producción, y el avance se detiene. Le pedís a la IA que arregle un bug, parchea el síntoma visible y se rompen otras dos pantallas.

Construyo apps web y móviles en producción desde 2017, incluidas [Palabruno](/es/projects/palabruno/), [Genrupt](/es/projects/genrupt/), [Casamo](/es/projects/casamo/) y [BA Eventos](/es/projects/ba-eventos/). Cuando audito un repositorio generado con IA antes de lanzar, estas son las siete fallas de producción que reviso primero.

## 1. Autenticación rota, row-level security faltante o claves expuestas <!-- heading-id: 1-broken-auth-row-level-security-or-exposed-api-keys -->

**Qué ves:** El inicio de sesión funciona con tu propia cuenta, así que en una demo rápida parece que todo anda bien. Después entra alguien con una segunda cuenta de prueba y ve registros de otro cliente, o un usuario común puede disparar una ruta de administrador. En casos peores, una clave secreta de API queda expuesta en el JavaScript del navegador o en un commit viejo de git.

**Qué está roto de verdad:** Los generadores con IA suelen proteger las rutas solo en la interfaz—ocultan un botón o redirigen en React—mientras dejan abiertas las rutas del servidor o las tablas de Supabase. Se crean tablas sin Row Level Security (RLS), o con una política abierta que quedó de las primeras pruebas.

**Por qué otro prompt entra en loop:** Cuando le pedís a la IA «arreglá los permisos en esta página», suele agregar otro `if (user)` en el componente o cambiar una sola política sin verificar el acceso entre cuentas en cada tabla y endpoint. Arreglar el control de acceso requiere revisar todas las tablas, cada ruta del servidor y el historial de git, y probar cada regla con una segunda cuenta.

## 2. Bugs de pagos y webhooks de Stripe <!-- heading-id: 2-payment-and-stripe-webhook-bugs -->

**Qué ves:** Un cliente paga en Stripe, se le debita el cobro y sigue viendo el plan gratuito. O peor: un reintento de Stripe acredita saldo dos veces, crea suscripciones duplicadas o falla en silencio cuando pasás del modo de prueba al modo real.

**Qué está roto de verdad:** El código de checkout generado en chat suele depender de la redirección del navegador (`?session_id=...`) para habilitar funciones pagas, acepta precios o planes enviados desde el cliente, saltea la verificación de firma del webhook de Stripe o no guarda los identificadores de eventos procesados para evitar que un reintento ejecute la misma actualización dos veces.

**Por qué otro prompt entra en loop:** Los bugs de cobro dependen del orden de los eventos y de los reintentos de red, no solo del camino feliz en tu navegador. Pedirle a la IA «hacé que Stripe actualice el plan del usuario» suele parchear la pantalla de regreso y dejar el handler real del webhook sin verificación ni control de duplicados.

## 3. Arreglar una pantalla rompe otra <!-- heading-id: 3-fixing-one-screen-breaks-another -->

**Qué ves:** Cambiás cómo se calculan descuentos, reservas o límites de cuenta en el panel principal, y de golpe la pantalla de facturación o la vista móvil muestran otros números. Cada ajuste chico empieza a generar regresiones en otro lado.

**Qué está roto de verdad:** Después de decenas de prompts, la IA copia las reglas de negocio en componentes y rutas separadas en vez de centralizarlas en un módulo compartido en el servidor. Una pantalla calcula un total de una manera, el checkout de otra y el correo de confirmación usa una tercera copia.

**Por qué otro prompt entra en loop:** Cada prompt nuevo toca solo el archivo que señalaste. Sin consolidar la lógica compartida en un único módulo probado, el código acumula más duplicación y se vuelve más frágil después de cada sesión de chat.

## 4. Fallas silenciosas de API, pantallas en blanco y spinners trabados <!-- heading-id: 4-silent-api-failures-blank-screens-and-stuck-spinners -->

**Qué ves:** Un botón queda cargando para siempre, una pantalla aparece en blanco sin mensaje de error o un formulario muestra «Guardado» aunque no grabó nada en la base de datos. Los usuarios recargan, hacen clic tres veces más y crean registros duplicados.

**Qué está roto de verdad:** El código generado suele envolver llamadas `fetch` en bloques `catch` vacíos, parsear cada respuesta de API como JSON sin revisar el código HTTP, omitir timeouts y mostrar avisos de éxito antes de confirmar la escritura. Cuando una API externa se demora o un LLM devuelve una respuesta mal formada, la interfaz falla o queda cargando.

**Por qué otro prompt entra en loop:** Pedirle a la IA «evitá que se caiga» casi siempre agrega otro `try/catch` que atrapa y descarta el error en vez de validar respuestas, configurar timeouts explícitos y mostrar un mensaje claro al usuario.

## 5. Desfasaje entre el modelo de datos y las migraciones de prueba y producción <!-- heading-id: 5-data-model-and-migration-drift-between-preview-and-production -->

**Qué ves:** Todo funciona en la vista previa o en tu computadora, pero falla con errores de columnas faltantes o claves foráneas apenas publicás en producción.

**Qué está roto de verdad:** Los prototipos iniciales suelen mezclar ediciones manuales en el panel de Supabase o Postgres con archivos de migración autogenerados. Se renombra una columna en un entorno y no en el otro, faltan restricciones en la base o se guardan registros relacionados dentro de campos JSON sin estructura en lugar de tablas reales.

**Por qué otro prompt entra en loop:** Las herramientas de chat generan un archivo SQL nuevo a partir de un esquema supuesto, sin compararlo con la base real de producción. Correr migraciones desfasadas puede fallar a mitad del despliegue o borrar datos existentes.

## 6. Consultas lentas o llamadas descontroladas a APIs externas <!-- heading-id: 6-slow-or-runaway-queries-and-third-party-api-calls -->

**Qué ves:** La app responde rápido con 5 registros de prueba, pero tarda 10 segundos en cargar cuando entran datos reales. O tu consumo de OpenAI, Anthropic o Supabase sube de golpe con una sola sesión de usuario.

**Qué está roto de verdad:** Las causas más comunes son consultas N+1 dentro de ciclos, falta de índices en columnas filtradas, hooks `useEffect` de React que disparan llamadas a la API en cada render y endpoints de IA sin límites de uso por cuenta.

**Por qué otro prompt entra en loop:** Pedir «hacé esta página más rápida» suele sumar caché del lado del cliente o tapar la demora con un skeleton loader mientras la consulta sin índice o el ciclo descontrolado siguen consumiendo CPU de base de datos y cuota de API.

## 7. Despliegues frágiles, variables de entorno faltantes y cero pruebas automáticas <!-- heading-id: 7-fragile-deploys-missing-environment-variables-and-zero-automated-checks -->

**Qué ves:** Cada publicación es impredecible. Un cambio de texto rompe el registro, falta una variable de entorno en producción o la compilación móvil rebota en App Store o Google Play sin una causa clara.

**Qué está roto de verdad:** El entorno de pruebas y el de producción comparten la misma base o las mismas claves, no se validan las variables de entorno al iniciar, no hay alertas de errores configuradas y no existe ninguna prueba automática sobre registro, permisos o cobros.

**Por qué otro prompt entra en loop:** Sin un entorno de pruebas separado ni verificaciones automáticas en los flujos críticos, ni vos ni la IA pueden confirmar si un arreglo funcionó sin hacer clic por toda la app a mano después de cada cambio.

## Por qué los loops de prompts dejan de servir antes de lanzar <!-- heading-id: why-prompting-loops-stop-working-before-launch -->

Iterar con prompts funciona muy bien cuando estás explorando una interfaz o probando una idea nueva. Deja de alcanzar cuando el problema cruza varias capas a la vez: permisos en la base de datos, rutas del servidor, reintentos de webhooks y configuración de producción.

En ese punto, cada prompt extra apila más código sobre una base sin verificar. Lo que destraba la app es cortar el ciclo de parches, leer el repositorio y el esquema real de punta a punta, arreglar las causas de raíz dentro de tu propio código y sumar pruebas automáticas en los flujos que cuidan tus cobros y los datos de tus clientes.

## Cómo destrabar la app antes de lanzar <!-- heading-id: how-to-get-unstuck-before-launch -->

Antes de sumar clientes pagos o pasar otra semana repitiendo prompts sobre el mismo bug en el chat, revisá cuatro puntos básicos:

- Probá la app con una segunda cuenta de usuario para comprobar que los datos privados queden aislados.
- Reenviá dos veces un webhook de prueba de Stripe y verificá que el cliente no reciba cobros ni créditos duplicados.
- Confirmá que los secretos de producción estén solo en el servidor y fuera del historial de git.
- Separá el entorno de pruebas del de producción y sumá pruebas automáticas en el registro y el checkout.

Si tu app ya tiene usuarios reales o una fecha concreta de lanzamiento y querés que un ingeniero sénior haga ese pase directo sobre tu repositorio, mirá [mi servicio de rescate de apps](/es/app-rescue/). Cada trabajo arranca con una auditoría de producción de 48 horas para que tengas un informe claro ordenado por riesgo y un presupuesto fijo antes de decidir qué arreglar.
