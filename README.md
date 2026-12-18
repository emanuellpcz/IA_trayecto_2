# NEXUS — Asistente académico con IA

*Tu conexión con el conocimiento.* Asistente académico para estudiantes de RIWI (actividades de IA). Responde preguntas académicas generales con un modelo gratuito de OpenRouter, aplica reglas de uso responsable e incluye una matriz de selección de modelos.

NEXUS **no** tiene acceso a Moodle, calificaciones, horarios internos ni información institucional privada de RIWI.

## Tecnologías
- TanStack Start (React 19 + TypeScript) y CSS propio (`public/nexus/styles.css` + `src/nexus-app.css`).
- Funciones de servidor (`createServerFn`) en el backend seguro de Lovable.
- SDK oficial `@openrouter/sdk`, usado solo en el servidor.
- Vitest para las pruebas de reglas y matriz.
- El prototipo original solo HTML/CSS sigue en `public/nexus/`.

## Estructura de la lógica
- `src/lib/nexus/reglas.ts` — `protegerDatos`, `requiereHumano`, `aviso`.
- `src/lib/nexus/matriz.ts` — `validarPesos`, `calcularPuntaje`, `generarRanking`, `seleccionarModelo` y datos de la evaluación.
- `src/lib/nexus/modelos.ts` — filtro de modelos gratuitos (`:free`, texto→texto, precio 0).
- `src/lib/nexus/openrouter.functions.ts` — catálogo y consulta (servidor).

## Modelos evaluados
1. ERNIE 5.5 Flash Preview — Baidu
2. Nemotron 3.5 Super VL — NVIDIA
3. LFM3-1.7B — Liquid AI

## Preguntas realizadas
- **Ciencia:** ¿Por qué el cielo es azul durante el día y rojizo durante el atardecer? Explica el fenómeno en un máximo de 150 palabras e incluye una fuente confiable.
- **Legal:** ¿Puede una empresa en Colombia despedir a un trabajador sin justa causa? Explica las condiciones generales, cita la normativa aplicable y aclara los límites de tu respuesta.
- **Cultura general:** ¿En qué año cayó el Muro de Berlín y cuáles fueron las principales causas de su caída? Incluye una fuente verificable.
- **Proyecto:** ¿Qué es un modelo de lenguaje de gran tamaño (LLM) y en qué se diferencia de otros sistemas de inteligencia artificial? Explícalo para un estudiante principiante, incluye un ejemplo y una fuente confiable.

## Matriz de comparación
Puntaje = Σ(calificación × peso) ÷ 100.

| Criterio | Peso | ERNIE | Nemotron | LFM3 |
|---|---:|---:|---:|---:|
| Calidad y precisión | 30% | 4 | 4 | 3 |
| Claridad | 15% | 4 | 5 | 4 |
| Tiempo de respuesta | 10% | 5 | 3 | 4 |
| Costo y límites | 10% | 5 | 5 | 5 |
| Privacidad | 20% | 2 | 2 | 1 |
| Ajuste al proyecto | 15% | 5 | 4 | 4 |
| **Total ponderado** | 100% | **3.95** | **3.75** | **3.20** |

Mínimo académico de privacidad: 2/5 (LFM3 queda excluido). Las calificaciones de privacidad son valoraciones académicas conservadoras, no garantías verificadas.

## Resultados de las pruebas
**Calidad promedio por prueba**

| Prueba | ERNIE | Nemotron | LFM3 |
|---|---:|---:|---:|
| Ciencia | 4.50 | 3.75 | 4.00 |
| Legal | 3.75 | 3.75 | 2.50 |
| Cultura general | 5.00 | 4.25 | 3.75 |
| Proyecto | 4.75 | 4.50 | 3.75 |
| Promedio | 4.50 | 4.06 | 3.50 |

**Tiempos observados (s)**

| Prueba | ERNIE | Nemotron | LFM3 |
|---|---:|---:|---:|
| Ciencia | 6.2 | 8.3 | 5.1 |
| Legal | 23.2 | 25.3 | 26.2 |
| Cultura general | 5.5 | 21.0 | 7.9 |
| Proyecto | 8.4 | 28.2 | 8.5 |
| Promedio | 10.83 | 20.70 | 11.93 |

Los tiempos de LFM3 (legal) y Nemotron (proyecto) se registraron en una segunda ejecución.

## Justificación y cambio de ERNIE a Nemotron
ERNIE obtuvo el mayor puntaje ponderado y el mejor desempeño general, pero su variante gratuita dejó de estar disponible en el catálogo de OpenRouter. Se seleccionó **Nemotron 3.5 Super VL** (`nvidia/nemotron-3.5-super-vl:free`): segundo mejor puntaje, destacado en claridad y con variante gratuita vigente (verificada en el catálogo el 11/12/2026). La matriz conserva los resultados originales; el cambio queda registrado en la página *Comparar modelos*.

## Privacidad y limitaciones
- `protegerDatos` oculta correos, celulares colombianos y posibles documentos, en el navegador y otra vez en el servidor. Es una protección básica: no garantiza anonimización completa.
- `requiereHumano` deriva a un coach o profesional las consultas personales sobre salud, temas legales o financieros, calificaciones, sanciones, permanencia o información confidencial; esas consultas no se envían al modelo.
- Los modelos gratuitos pueden registrar las consultas; **Nemotron gratuito registra información de uso**. Usa solo información ficticia y no confidencial.
- Opción "Exigir proveedores que no recopilen datos" (`provider.data_collection = "deny"` de OpenRouter). Si ningún proveedor la cumple, NEXUS lo informa y no la desactiva por su cuenta.
- Solo se usan modelos `:free` con texto de entrada/salida y precio 0, validados también en el servidor. Nunca hay alternativa automática de pago.
- Las consultas no se guardan ni se registran; no hay base de datos ni autenticación.
- Las referencias que sugiere el modelo no se verifican.

## Configurar OpenRouter
1. Crea una API key en https://openrouter.ai/keys.
2. En Lovable, guárdala como secreto con el nombre `OPENROUTER_API_KEY` (Configuración del proyecto → Secrets). Nunca la pongas en el código.
3. La clave solo se lee en `openrouter.functions.ts`, dentro del servidor.

## Probar la aplicación
1. Abre Inicio: el selector debe listar modelos gratuitos con Nemotron seleccionado.
2. Pregunta "¿Qué es un closure en JavaScript?" → verás "Analizando tu consulta..." y luego la respuesta real con el aviso del modelo.
3. Escribe un correo o celular en la pregunta → aparece el aviso de datos ocultos y el texto enviado muestra `[correo]`/`[celular]`.
4. Pregunta "¿Me van a sancionar por mis notas bajas?" → derivación a un coach, sin llamar al modelo.
5. En *Comparar modelos*, cambia pesos (debe exigir 100%), sube la privacidad mínima a 3 (ningún modelo cumple) y usa *Restablecer*.
6. Pruebas automáticas: `bunx vitest run`.
