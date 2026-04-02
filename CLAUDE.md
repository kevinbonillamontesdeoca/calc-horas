# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Calculadora de Horas Extras - aplicación web vanilla JS para calcular horas extras según la legislación laboral chilena. Funciona completamente offline.

## Architecture

**Stack:** HTML5 + CSS3 (Bootstrap 5.3 CDN) + JavaScript ES6+ (vanilla, sin build system)

**Dos arquitecturas JS coexisten en el proyecto:**

1. **Monolito original** (`js/script.js`) — contiene toda la lógica en un único archivo. Es el que actualmente carga `index.html` vía `<script src="js/script.js">`.

2. **Módulos refactorizados** (`js/calculator.js`, `js/storage.js`, `js/ui.js`) — arquitectura modular más reciente que expone namespaces globales (`window.calculator`, `window.storage`, `window.ui`). **Actualmente NO están cargados en `index.html`.**

**CSS:** Hay dos archivos de estilos — `style.css` (raíz, usado en `index.html`) y `css/style.css` (no referenciado).

### Módulos refactorizados (js/)

- `js/calculator.js` — funciones puras de cálculo sin dependencias del DOM. Expone `window.calculator` con `MULTIPLIERS`, `THRESHOLDS`, `calculateDiurnalOvertime`, `calculateNocturnalOvertime`, `calculateOvertimeTotal`, `convertToUSD`, `roundCurrency`.
- `js/storage.js` — abstracción sobre localStorage con error handling. Expone `window.storage` con funciones para historial y tasa de cambio. Claves: `overtimeHistory`, `usdExchangeRate`.
- `js/ui.js` — manipulación del DOM, validación de formulario, renderizado. Depende de `window.calculator` y `window.storage`. Expone `window.ui`.

### Reglas de negocio (en `MULTIPLIERS` de calculator.js)

- Horas diurnas (6:00-22:00): 1.5x primeras 2 horas, 2x desde la 3ra
- Horas nocturnas (22:00-6:00): 1.75x primeras 2 horas, 2.25x desde la 3ra
- Domingo/festivo: recargo 100% sobre el subtotal (totalPay = subtotal × 2)

### Diferencias entre arquitecturas

| Aspecto | script.js (monolito) | calculator.js (modular) |
|---|---|---|
| Función nocturna | `calculateNocturnaOvertime` | `calculateNocturnalOvertime` |
| API de cálculo total | no existe | `calculateOvertimeTotal({...})` devuelve objeto estructurado |
| Namespace global | `window.calculator` (parcial) | `window.calculator` (completo) |

El formato de entrada al historial también difiere: el monolito recalcula tramos en cada render, mientras los módulos guardan `dayOvertimeFirstTier`, `dayOvertimeSecondTier`, etc. directamente en el objeto de historial.

## Desarrollo

**No hay build/lint/test commands** — es JavaScript vanilla que se ejecuta abriendo `index.html` en el navegador.

**Para probar cambios:** Editar el archivo y recargar el navegador.

**Datos persistentes en localStorage:**
- `overtimeHistory` — array de objetos de cálculo
- `usdExchangeRate` — tasa CLP/USD guardada entre sesiones
