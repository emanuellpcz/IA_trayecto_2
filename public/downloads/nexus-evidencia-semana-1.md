# NEXUS — Evidencia Semana 1

## Maqueta del asistente

**Proyecto:** NEXUS — Tu conexión con el conocimiento.  
**Contexto:** actividades académicas de inteligencia artificial de RIWI.  
**Alcance:** demostración académica; no es un sistema institucional ni un canal de atención humana.

## 1. Objetivo de NEXUS

NEXUS es un asistente académico experimental para estudiantes de RIWI. Ayuda a formular preguntas generales sobre programación y conceptos de aprendizaje, muestra respuestas generadas por IA y hace visibles sus límites. No tiene acceso a Moodle, calificaciones, horarios internos ni información institucional privada.

## 2. Flujo de interacción

La conversación se puede recorrer en cuatro estados claramente diferenciados:

1. **Vacío o bienvenida:** todavía no hay una pregunta. El campo de consulta, el botón Consultar, las preguntas sugeridas y el aviso de límites están visibles.
2. **Cargando:** después de enviar una pregunta válida aparece el texto “Analizando tu consulta...” con una animación CSS que respeta la preferencia de movimiento reducido.
3. **Respuesta:** la pregunta protegida y la respuesta aparecen como mensajes distintos. Se identifica el modelo, se muestran las referencias sugeridas y se advierte que no están verificadas.
4. **Error:** una falla produce un mensaje comprensible, una acción Reintentar y una salida para solicitar ayuda humana.

Existe además un estado de información insuficiente: si el modelo reconoce que no sabe, la respuesta se marca como “Información insuficiente” en lugar de presentarla como un hecho confirmado.

## 3. Referencias de los cuatro estados

La maqueta independiente funciona con HTML y CSS, sin JavaScript, y puede abrirse directamente desde `index.html`:

- Vacío: `public/nexus/index.html`.
- Cargando: `public/nexus/loading.html`; su enlace “Ver respuesta de demostración” permite continuar sin simular procesamiento real.
- Respuesta: `public/nexus/response.html`.
- Error: `public/nexus/error.html`.
- Información no disponible: `public/nexus/unknown.html`.

La aplicación funcional representa estos mismos estados en la ruta `/` según el resultado de la consulta. La ayuda humana está en `/ayuda`.

## 4. Conversación de ejemplo

**Pregunta académica:** ¿Dónde puedo encontrar recursos para estudiar JavaScript?

**Respuesta explicativa de demostración:** Puedes comenzar repasando variables, condicionales, ciclos y funciones. Después, practica con ejercicios de arreglos y métodos como `map()`, `filter()` y `reduce()`.

**Fuente identificable:** MDN Web Docs — JavaScript.  
**Enlace público:** https://developer.mozilla.org/es/docs/Web/JavaScript

Este contenido está identificado como demostración en la maqueta. La fuente es un enlace público real; no se presenta como una verificación institucional de RIWI.

## 5. Ejemplo de “no sé”

**Pregunta:** ¿Qué calificación obtuve en mi última evaluación?

**Respuesta:** No tengo acceso a tus calificaciones personales, por lo que no puedo confirmar esa información. Te recomiendo consultar directamente con tu coach.

En la aplicación funcional, una consulta personal sobre calificaciones se deriva a supervisión humana antes de llamar al modelo. La maqueta muestra esta respuesta en `public/nexus/unknown.html` y ofrece la acción “Hablar con un coach”.

## 6. Aviso de límites

El aviso está situado junto al campo de pregunta y cerca de la conversación. Comunica que NEXUS:

- Es un asistente académico experimental.
- Puede equivocarse y generar información incorrecta.
- No sustituye a docentes, tutores ni profesionales.
- No toma decisiones académicas, médicas, legales o financieras.
- No garantiza que todas las fuentes sugeridas sean correctas o estén actualizadas.

Las respuestas generadas se acompañan del nombre del modelo cuando está disponible y de una advertencia sobre las referencias no verificadas.

## 7. Salida humana y responsable

La opción “Solicitar ayuda humana” está disponible desde el inicio, la derivación y la página Ayuda. Para asuntos académicos personales se debe acudir al **TL o tutor responsable del clan**. Para salud, decisiones legales o financieras se debe acudir también al profesional competente.

**Canal de contacto:** pendiente de configurar. No se ha proporcionado un teléfono, correo o enlace confirmado, por lo que NEXUS no inventa uno ni simula enviar mensajes. La decisión final corresponde siempre a una persona autorizada.

## 8. Prueba de usabilidad

### Objetivo

Comprobar si otro equipo puede recorrer la bienvenida, el cargando, la respuesta con fuente y el error sin ayuda, identificando dudas y obstáculos de navegación.

### Tarea que se entregará al otro equipo

Abrir la maqueta, iniciar una consulta de JavaScript, llegar a la respuesta y abrir su fuente, volver al inicio y localizar el estado de error y la ayuda humana.

### Instrucciones para observar sin ayudar

No explicar la navegación ni señalar dónde hacer clic. Registrar dudas, errores, pausas y dificultades con las palabras del equipo observado. Pedir que piense en voz alta únicamente si acepta. No completar la tarea por el participante.

### Primera prueba — resultados pendientes

**Equipo participante:** ____________________________________  
**Fecha:** ____________________  
**Observador:** ____________________________________

**Dudas registradas:**

- 
- 
- 

**Errores registrados:**

- 
- 
- 

**Dificultades registradas:**

- 
- 
- 

### Cambios realizados después de la prueba

**Cambio y motivo:** ______________________________________________  
**Cambio y motivo:** ______________________________________________  
**Responsable y fecha:** __________________________________________

### Segunda prueba para comprobar las correcciones

**Equipo participante:** ____________________________________  
**Fecha:** ____________________  
**Observador:** ____________________________________

**Correcciones comprobadas:**

- 
- 
- 

**Dificultades que persisten:**

- 
- 
- 

**Observaciones reales adicionales:**

- 
- 
- 

## 9. Estado de la actividad

La plantilla está preparada, pero la primera prueba, las correcciones derivadas de sus observaciones y la segunda prueba están **pendientes de realizar con otro equipo**. Los espacios anteriores se dejan vacíos deliberadamente: no se han inventado participantes, observaciones ni resultados.
