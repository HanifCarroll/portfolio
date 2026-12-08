---
title: "Hacé que la IA finja ser tu cliente más exigente antes de publicar"
seoTitle: "Usá la IA como tu cliente más exigente para revisar tu sitio web"
description: "Cómo revisar tu sitio web, precios o formulario en 10 minutos con ChatGPT o Claude, usando un prompt listo para copiar basado en una prueba real que encontró 11 fallas."
pubDate: "2026-12-06T09:30:00-03:00"
updatedDate: "2026-12-08"
tags:
  - ia
  - sitios web
  - usabilidad
  - negocios chicos
ctaVariant: general
---

Cuando armás tu propio sitio web, tu página de precios o tu formulario de reservas, ya sabés qué significa cada cosa. Pasás de largo justo por las partes que confunden a alguien nuevo. Amigos y familiares tampoco suelen ayudar mucho acá, porque casi siempre son demasiado amables para decirte qué les generó dudas de verdad.

Uno de los hábitos no técnicos con IA que mejor me rinden es pedirle a ChatGPT o a Claude que actúe como 3 clientes exigentes que entran por primera vez y revise mis páginas. Todo el proceso lleva 10 minutos y no necesitás contratar testers ni configurar ninguna herramienta especial.

## Qué pasó cuando probé esto en Casamo <!-- heading-id: what-happened-when-i-tried-this-on-casamo -->

Cuando estaba preparando [Casamo](/es/projects/casamo/) para usuarios reales, corrí una prueba donde la IA adoptó distintos perfiles de viajeros: uno apurado, uno cuidadoso con el presupuesto y uno desconfiado con herramientas nuevas. Hice que cada perfil recorriera las páginas y señalara cualquier cosa confusa.

Esa sola corrida encontró 11 problemas concretos de usabilidad y redacción que yo había dejado de ver. Corregí 10 de ellos el mismo día.

No necesitás saber programar para sacar casi todo ese valor. Podés correr una versión más simple de 10 minutos directo en ChatGPT o Claude.

## Paso 1: Juntá lo que ve un visitante real <!-- heading-id: step-1-gather-what-a-real-visitor-sees -->

No pegues solo tu enlace en un chat preguntando «¿Qué te parece?». Tenés que darle a ChatGPT o a Claude el mismo contexto que recibe un visitante real en su celular.

Antes de abrir el chat, prepará 3 cosas:

- 2 o 3 capturas de pantalla desde el celular de tu portada, tu página de servicio o tu página de precios.
- El texto principal copiado y pegado de la página, para que el chat no se pierda letra chica ni etiquetas de botones.
- Una frase explicando de dónde llegó esa persona, por ejemplo «Buscó en Google un remodelador de cocinas en Buenos Aires».

## Paso 2: Pegá este prompt <!-- heading-id: step-2-paste-this-prompt -->

Adjuntá tus capturas, pegá el texto de la página abajo de todo y completá las partes entre corchetes en este prompt:

```text
Tengo un negocio de [qué hacés y en qué zona trabajás]. Un visitante nuevo acaba de entrar a esta página desde [búsqueda en Google / enlace de Instagram / recomendación] en su celular. Quiero que [agende una llamada / pida presupuesto / compre un producto].

Adjunté capturas desde el celular y pegué abajo el texto principal de la página. Revisá esta página actuando como 3 clientes escépticos que entran por primera vez desde el teléfono:

1. Apurado y sin paciencia: escanea entre tareas y cierra la pestaña en segundos.
2. Cuidadoso con el precio y precavido: cuida su presupuesto y busca datos faltantes o promesas vagas.
3. Comparando opciones: compara mi sitio con 2 competidores locales para decidir con quién es más fácil entenderse y trabajar.

Para cada perfil, respondé estas 4 preguntas:
1. ¿Qué creés que hace este negocio y qué resulta confuso enseguida?
2. ¿Qué preguntas te siguen quedando sobre precios, proceso o próximos pasos?
3. ¿Qué línea, sección o botón exacto te hace dudar?
4. ¿Qué cambio puntual haría más probable que des el paso siguiente?

Reglas:
- Sin halagos ni cumplidos.
- Sin jerga de marketing ni consejos vagos.
- Señalá frases, botones o datos faltantes específicos de las capturas y el texto.

[Pegá acá el texto de tu página]
```

## Paso 3: Separá correcciones reales de detalles menores <!-- heading-id: step-3-separate-real-fixes-from-ai-nitpicks -->

ChatGPT y Claude te van a dar muchos comentarios, y no conviene aplicar todo. Yo filtro las respuestas con 3 reglas:

- **Arreglá de inmediato lo que repiten los 3 perfiles.** Si el visitante apurado, el cuidadoso y el que compara marcan la misma frase confusa o el mismo dato faltante, es un problema real.
- **Actuá sobre datos faltantes, no sobre opiniones vagas de estilo.** Prestá atención cuando un perfil pide rangos de precio, plazos o botones más claros. Ignorá sugerencias genéricas sobre tono o estética.
- **Reescribí las frases confusas con tu propia voz.** No pegues texto rígido de IA directo en tu sitio. Usá los comentarios para ver qué falta y escribí la corrección como se la dirías a un cliente real.

## Combinalo con una revisión técnica rápida <!-- heading-id: pair-it-with-a-quick-technical-check -->

Revisar capturas del celular detecta problemas de redacción y datos comerciales que faltan, mientras que la [revisión gratuita de sitio para Google y ChatGPT](/es/tools/site-check/) controla temas técnicos como títulos faltantes, etiquetas `noindex` o rastreadores bloqueados. Hacer las dos cosas juntas lleva menos de 15 minutos.
