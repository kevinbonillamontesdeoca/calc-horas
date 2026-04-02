# Diseño: Reestructuración Calculadora de Horas Extras

**Fecha:** 2026-03-31
**Estado:** Aprobado

---

## Resumen

Reestructuración completa de la calculadora de horas extras: nuevo diseño visual Warm Neutral, flujo por pasos con cálculo automático del valor hora desde el sueldo mensual, ingreso de múltiples días por sesión, y unificación de la arquitectura JS modular.

---

## Decisiones de diseño

| Aspecto | Decisión |
|---|---|
| Paleta | Warm Neutral — fondo `#f0ebe3`, cards `#fff`, acento `#3d2f22`, muted `#a89880` |
| Layout | Una sola columna, max-width 520px centrado |
| Responsive | Mobile-first; tabla del historial con scroll horizontal en móvil |
| CSS | Sin Bootstrap — CSS propio (~150 líneas) |
| Fuente | Inter (Google Fonts CDN) |
| JS | Arquitectura modular existente (`calculator.js`, `storage.js`, `ui.js`) conectada al nuevo HTML |

---

## Flujo de usuario

### Paso 1 — Valor hora
El usuario ingresa:
- **Sueldo mensual bruto** (CLP)
- **Horas semanales contratadas**

El valor hora se calcula en tiempo real: `sueldo ÷ (horas_sem × 52 ÷ 12)` y se muestra prominentemente en un recuadro oscuro. Hay opción "Ajustar manual" para sobreescribir el valor calculado si el empleador usa otro criterio.

También se ingresa aquí la **tasa USD** (persistida en localStorage).

### Paso 2 — Días con horas extras
Con el valor hora visible como chip de referencia, el usuario agrega uno o más días. Cada día tiene:
- Fecha (date picker)
- Horas normales trabajadas
- Horas extra diurnas (6:00–22:00)
- Horas extra nocturnas (22:00–6:00)
- Toggle domingo/festivo

Botón **"+ Agregar día"** para añadir entradas. Botón **"Calcular todos los días"** para ejecutar el cálculo.

### Resultado
Desglose por día con todos los tramos visibles:
- Base (horas normales × valor hora)
- Diurnas 1er tramo (hasta 2h × 1.5)
- Diurnas 2do tramo (desde 3ra h × 2.0)
- Nocturnas 1er tramo (hasta 2h × 1.75)
- Nocturnas 2do tramo (desde 3ra h × 2.25)
- Subtotal → si domingo: ×2
- Total acumulado en CLP y USD

### Historial
Tabla completa con todas las columnas de tramos. Persiste en localStorage. Muestra totales acumulados (CLP, USD, días festivos). Botones exportar CSV y limpiar.

---

## Arquitectura JS

**Enfoque A — Refactor visual + unificación modular:**

- `index.html` — nuevo HTML, carga los tres módulos en orden: `calculator.js` → `storage.js` → `ui.js`
- `css/style.css` — CSS completo reescrito (Warm Neutral, sin Bootstrap)
- `js/calculator.js` — agregar `calculateHourlyRate`; actualizar export `window.calculator`
- `js/storage.js` — agregar `lastMonthlySalary` y `lastWeeklyHours` a `STORAGE_KEYS` y sus funciones getter/setter
- `js/ui.js` — reescrito para el nuevo HTML y nuevo flujo (valor hora, días múltiples)
- `js/script.js` — eliminado (reemplazado por los módulos)
- `style.css` (raíz) — eliminado (reemplazado por `css/style.css`)

**Nuevo módulo de cálculo de valor hora** (va en `js/calculator.js`):
```js
// valorHora = sueldo / (horasSem × 52 / 12)
function calculateHourlyRate(monthlySalary, weeklyHours) {
  const monthlyHours = weeklyHours * 52 / 12;
  return monthlyHours > 0 ? roundCurrency(monthlySalary / monthlyHours) : 0;
}
```

**Formato entrada historial** (actualizado para nuevo flujo):
```js
{
  timestamp,        // ISO string
  fecha,            // fecha del día trabajado (YYYY-MM-DD)
  baseRateCLP,      // valor hora usado
  normalHours,
  dayOvertime,      // horas extra diurnas totales
  nightOvertime,    // horas extra nocturnas totales
  dayOvertimeFirstTier,   // CLP tramo 1 diurno
  dayOvertimeSecondTier,  // CLP tramo 2 diurno
  nightOvertimeFirstTier, // CLP tramo 1 nocturno
  nightOvertimeSecondTier,// CLP tramo 2 nocturno
  isSunday,
  totalCLP,
  totalUSD,
  usdRate
}
```

---

## Persistencia en localStorage

| Clave | Contenido |
|---|---|
| `overtimeHistory` | Array de entradas (formato arriba) |
| `usdExchangeRate` | Tasa CLP/USD |
| `lastMonthlySalary` | Último sueldo mensual ingresado |
| `lastWeeklyHours` | Últimas horas semanales contratadas |

Los últimos dos campos son nuevos — mejoran la UX rellenando el Paso 1 automáticamente en la próxima visita.

---

## Reglas de negocio (sin cambios)

- Diurnas 1er tramo (≤2h): `× 1.5`
- Diurnas 2do tramo (>2h): `× 2.0`
- Nocturnas 1er tramo (≤2h): `× 1.75`
- Nocturnas 2do tramo (>2h): `× 2.25`
- Domingo/festivo: subtotal `× 2` (recargo 100%)

---

## Archivos a modificar / crear / eliminar

| Acción | Archivo |
|---|---|
| Reescribir | `index.html` |
| Reescribir | `css/style.css` |
| Reescribir | `js/ui.js` |
| Agregar función | `js/calculator.js` (`calculateHourlyRate`) |
| Agregar claves y funciones | `js/storage.js` |
| Eliminar | `js/script.js` |
| Eliminar | `style.css` (raíz) |
