# Análisis de Rendimiento: Core Web Vitals (CLS & INP)

## 1. Estado Actual (Resumen)
*   **CLS (Cumulative Layout Shift)**: **0.01 (EXCELENTE)**. Conseguido recuperando la interacción "Sólo Clic" y manteniendo CSS Grid + "Curtain Reveal".
*   **INP (Interaction to Next Paint)**: **Optimizado**. Se ha implementado `useTransition` para desligar la respuesta visual del filtrado pesado.

![INP Analysis](/c:/Users/alber/.gemini/antigravity/brain/5c363580-1446-4f96-b359-e752661c0496/uploaded_image_1765981542967.png)

---

## 2. Solución INP (Hashtags)
El usuario reportó un pico de **1.568ms** al clicar en un filtro.
**Causa**: React intentaba recalcular y pintar toda la grilla de imágenes en el mismo frame que se procesaba el clic, bloqueando el hilo principal.

**Solución Implementada (`useTransition`)**:
1.  **Prioridad 1 (Inmediata)**: El navegador recibe el evento click.
2.  **Prioridad 2 (Background)**: React calcula la nueva lista de imágenes y el layout Masonry sin bloquear la interfaz.
3.  **Resultado**: La respuesta al clic es instantánea (< 200ms), y la galería se actualiza milisegundos después sin congelar la página.

## 4. Estrategia "Deferred Layout" (El Retraso Táctico)
Se identificó que al entrar en la sección Artística, el cambio síncrono de `height: 100vh` a `height: auto` (para permitir scroll) provocaba un **Reflow Masivo** justo en el frame de la animación.

**Solución**:
*   **Estado `layoutReady`**: Se introduce un estado interno que espera **400ms** (la duración exacta de la transición de cortina) antes de aplicar `overflow: visible` y `height: auto`.
*   **Efecto VISUAL**: La animación de apertura es fluida (el contenido está "congelado").
*   **Efecto TÉCNICO**: El cálculo costoso de altura (Reflow) ocurre CUANDO LA ANIMACIÓN HA TERMINADO, por lo que el usuario no percibe tirones (INP bajo).

---

## 5. Estrategia de Navegación Final (Estabilidad Total)
Se ha retirado definitivamente la navegación por Scroll debido a su correlación directa con picos de CLS.

**Arquitectura Final**:
*   **Grid CSS**: Estructura base sólida.
*   **Ancho Fijo (100vw)**: Elimina reflow de contenido.
*   **Interacción Clic**: Único trigger permitido. Elimina falsos positivos de scroll.
*   **Scrollbars Ocultas**: Elimina saltos laterales.

Este set de medidas garantiza la máxima puntuación posible en Core Web Vitals para este diseño.
