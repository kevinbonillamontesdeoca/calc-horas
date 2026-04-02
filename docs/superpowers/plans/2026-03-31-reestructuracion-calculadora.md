# Reestructuración Calculadora de Horas Extras — Plan de Implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reestructurar completamente la calculadora — nuevo diseño Warm Neutral sin Bootstrap, flujo en 2 pasos (valor hora desde sueldo → días con horas extras), ingreso de múltiples días por sesión, y unificación en la arquitectura JS modular.

**Architecture:** Se reescriben `index.html`, `css/style.css` y `js/ui.js`. Se extienden `js/calculator.js` y `js/storage.js` con funciones nuevas. Se eliminan `js/script.js` y `style.css` (raíz). No hay build system — verificación abriendo `index.html` en el navegador.

**Tech Stack:** HTML5, CSS3 (sin frameworks), JavaScript ES6+ vanilla, localStorage, Google Fonts (Inter CDN).

---

## Mapa de archivos

| Acción | Archivo | Responsabilidad |
|---|---|---|
| Modificar | `js/calculator.js` | Agregar `calculateHourlyRate` y actualizar export |
| Modificar | `js/storage.js` | Agregar claves y funciones para sueldo/horas |
| Reescribir | `css/style.css` | Tema Warm Neutral completo sin Bootstrap |
| Reescribir | `index.html` | Estructura HTML del nuevo flujo en 2 pasos |
| Reescribir | `js/ui.js` | Lógica UI: valor hora reactivo, días, resultado, historial |
| Eliminar | `js/script.js` | Legacy — reemplazado por módulos |
| Eliminar | `style.css` (raíz) | Legacy — reemplazado por `css/style.css` |

---

## Task 1: Agregar `calculateHourlyRate` a `js/calculator.js`

**Files:**
- Modify: `js/calculator.js`

- [ ] **Step 1: Agregar la función después de `roundCurrency`**

Abre `js/calculator.js`. Localiza el bloque de `roundCurrency` (línea ~131) e inserta la nueva función antes del export:

```js
/**
 * Calcula el valor hora a partir del sueldo mensual y horas semanales contratadas
 * Fórmula: sueldo / (horasSem × 52 / 12)
 * @param {number} monthlySalary - Sueldo mensual bruto en CLP
 * @param {number} weeklyHours - Horas semanales contratadas
 * @returns {number} Valor hora en CLP, redondeado a 2 decimales
 */
function calculateHourlyRate(monthlySalary, weeklyHours) {
    if (!monthlySalary || monthlySalary <= 0) return 0;
    if (!weeklyHours || weeklyHours <= 0) return 0;
    const monthlyHours = weeklyHours * 52 / 12;
    return roundCurrency(monthlySalary / monthlyHours);
}
```

- [ ] **Step 2: Actualizar el export `window.calculator`**

Reemplaza el bloque export al final del archivo:

```js
// Exportar para uso en otros módulos y testing
window.calculator = {
    MULTIPLIERS,
    THRESHOLDS,
    calculateDiurnalOvertime,
    calculateNocturnalOvertime,
    calculateOvertimeTotal,
    calculateHourlyRate,
    convertToUSD,
    roundCurrency
};
```

- [ ] **Step 3: Verificar en consola del navegador**

Abre `index.html` en el navegador (o cualquier HTML que cargue `js/calculator.js`), abre DevTools → Consola y ejecuta:

```js
window.calculator.calculateHourlyRate(800000, 45)
// Esperado: 4102.56 (800000 / 195)

window.calculator.calculateHourlyRate(0, 45)
// Esperado: 0

window.calculator.calculateHourlyRate(800000, 0)
// Esperado: 0
```

- [ ] **Step 4: Commit**

```bash
git add js/calculator.js
git commit -m "feat: add calculateHourlyRate to calculator module"
```

---

## Task 2: Extender `js/storage.js` con persistencia de sueldo y horas

**Files:**
- Modify: `js/storage.js`

- [ ] **Step 1: Agregar las dos nuevas claves a `STORAGE_KEYS`**

En `js/storage.js`, reemplaza el objeto `STORAGE_KEYS`:

```js
const STORAGE_KEYS = {
    OVERTIME_HISTORY: 'overtimeHistory',
    USD_EXCHANGE_RATE: 'usdExchangeRate',
    MONTHLY_SALARY: 'lastMonthlySalary',
    WEEKLY_HOURS: 'lastWeeklyHours'
};
```

- [ ] **Step 2: Agregar funciones getter/setter para sueldo mensual**

Al final del bloque de funciones específicas (antes del `window.storage = {...}`), agrega:

```js
/**
 * Obtiene el último sueldo mensual guardado
 * @returns {number|null} Sueldo mensual o null
 */
function getMonthlySalary() {
    return getStorageItem(STORAGE_KEYS.MONTHLY_SALARY, null);
}

/**
 * Guarda el sueldo mensual
 * @param {number} salary - Sueldo mensual bruto en CLP
 * @returns {boolean} True si se guardó exitosamente
 */
function setMonthlySalary(salary) {
    if (typeof salary !== 'number' || salary <= 0) return false;
    return setStorageItem(STORAGE_KEYS.MONTHLY_SALARY, salary);
}

/**
 * Obtiene las últimas horas semanales contratadas guardadas
 * @returns {number|null} Horas semanales o null
 */
function getWeeklyHours() {
    return getStorageItem(STORAGE_KEYS.WEEKLY_HOURS, null);
}

/**
 * Guarda las horas semanales contratadas
 * @param {number} hours - Horas semanales contratadas
 * @returns {boolean} True si se guardó exitosamente
 */
function setWeeklyHours(hours) {
    if (typeof hours !== 'number' || hours <= 0 || hours > 80) return false;
    return setStorageItem(STORAGE_KEYS.WEEKLY_HOURS, hours);
}
```

- [ ] **Step 3: Actualizar el export `window.storage`**

Reemplaza el bloque export al final del archivo:

```js
window.storage = {
    STORAGE_KEYS,
    getStorageItem,
    setStorageItem,
    removeStorageItem,
    getOvertimeHistory,
    addOvertimeHistoryEntry,
    clearOvertimeHistory,
    getExchangeRate,
    setExchangeRate,
    getMonthlySalary,
    setMonthlySalary,
    getWeeklyHours,
    setWeeklyHours,
    exportHistoryToCSV
};
```

- [ ] **Step 4: Commit**

```bash
git add js/storage.js
git commit -m "feat: add monthly salary and weekly hours persistence to storage module"
```

---

## Task 3: Reescribir `css/style.css` con tema Warm Neutral

**Files:**
- Rewrite: `css/style.css`

- [ ] **Step 1: Reemplazar todo el contenido de `css/style.css`**

```css
/* ============================================================
   Calculadora de Horas Extras — Warm Neutral Theme
   Sin Bootstrap. Responsive mobile-first.
   ============================================================ */

/* ── Reset y base ── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
    font-family: 'Inter', sans-serif;
    background: #f0ebe3;
    color: #3d2f22;
    min-height: 100vh;
    padding: 24px 16px 48px;
    line-height: 1.5;
}

/* ── Layout ── */
.container {
    max-width: 520px;
    margin: 0 auto;
}

/* ── Header ── */
header {
    text-align: center;
    margin-bottom: 24px;
}
header h1 {
    font-size: 20px;
    font-weight: 600;
    color: #3d2f22;
    letter-spacing: -0.3px;
}
header p {
    font-size: 12px;
    color: #a89880;
    margin-top: 3px;
    text-transform: uppercase;
    letter-spacing: 0.8px;
}

/* ── Cards ── */
.card {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 12px;
    box-shadow: 0 1px 3px rgba(61, 47, 34, 0.07);
}

.card-label {
    font-size: 10px;
    font-weight: 600;
    color: #a89880;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 14px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.step-num {
    width: 18px;
    height: 18px;
    background: #3d2f22;
    color: #f5f0eb;
    border-radius: 50%;
    font-size: 9px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

/* ── Formulario ── */
.field {
    margin-bottom: 10px;
}
.field label {
    display: block;
    font-size: 11px;
    color: #a89880;
    margin-bottom: 4px;
}
.field input[type="number"],
.field input[type="date"] {
    width: 100%;
    background: #f5f0eb;
    border: none;
    border-radius: 7px;
    padding: 10px 12px;
    font-size: 14px;
    color: #3d2f22;
    font-family: 'Inter', sans-serif;
    outline: none;
    transition: background 0.15s;
}
.field input[type="number"]:focus,
.field input[type="date"]:focus {
    background: #ede7dd;
}

.field-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
}
.field-row-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 8px;
}

/* ── Valor hora resultado ── */
.valor-hora-result {
    background: #3d2f22;
    border-radius: 10px;
    padding: 18px 20px;
    margin: 14px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
}
.vhr-label {
    font-size: 11px;
    color: #a89880;
    margin-bottom: 4px;
}
.vhr-amount {
    font-size: 28px;
    font-weight: 700;
    color: #f5f0eb;
    letter-spacing: -0.5px;
}
.vhr-formula {
    font-size: 10px;
    color: #7a6a5a;
    margin-top: 3px;
}
.vhr-edit {
    background: rgba(255, 255, 255, 0.1);
    border: none;
    border-radius: 6px;
    padding: 8px 12px;
    font-size: 11px;
    color: #f5f0eb;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    white-space: nowrap;
    line-height: 1.4;
    flex-shrink: 0;
}

/* Input edición manual del valor hora */
.manual-rate-wrap {
    display: none;
    margin-bottom: 10px;
}
.manual-rate-wrap label {
    font-size: 11px;
    color: #a89880;
    display: block;
    margin-bottom: 4px;
}
.manual-rate-wrap input {
    width: 100%;
    background: #f5ede3;
    border: 1.5px solid #c4a882;
    border-radius: 7px;
    padding: 10px 12px;
    font-size: 15px;
    font-weight: 600;
    color: #3d2f22;
    font-family: 'Inter', sans-serif;
    outline: none;
}

/* Chip tasa activa */
.active-rate {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #f5ede3;
    border-radius: 20px;
    padding: 4px 10px;
    margin-bottom: 14px;
}
.active-rate span {
    font-size: 11px;
    color: #7a5030;
}
.active-rate strong {
    font-size: 12px;
    color: #3d2f22;
}

/* ── Toggle ── */
.toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 0;
    margin-top: 10px;
}
.toggle-row span {
    font-size: 12px;
    color: #5a4a3a;
}
.toggle-sm {
    width: 28px;
    height: 16px;
    background: #d4c9bc;
    border-radius: 8px;
    position: relative;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.2s;
}
.toggle-sm.on {
    background: #8a5c30;
}
.toggle-sm::after {
    content: '';
    position: absolute;
    width: 10px;
    height: 10px;
    background: #fff;
    border-radius: 50%;
    top: 3px;
    left: 3px;
    transition: left 0.2s;
}
.toggle-sm.on::after {
    left: 15px;
}

/* ── Días ── */
.day-entry {
    border: 1.5px solid #f0ebe4;
    border-radius: 10px;
    padding: 14px;
    margin-bottom: 10px;
}
.day-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}
.day-badge {
    font-size: 11px;
    font-weight: 600;
    color: #7a6a5a;
    background: #f5f0eb;
    border-radius: 20px;
    padding: 3px 10px;
}
.day-remove {
    width: 22px;
    height: 22px;
    background: #f5f0eb;
    border: none;
    border-radius: 50%;
    font-size: 15px;
    color: #a89880;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
}
.hour-field label {
    display: block;
    font-size: 10px;
    color: #a89880;
    margin-bottom: 3px;
}
.hour-field input {
    width: 100%;
    background: #f5f0eb;
    border: none;
    border-radius: 6px;
    padding: 8px 10px;
    font-size: 14px;
    color: #3d2f22;
    font-family: 'Inter', sans-serif;
    outline: none;
    text-align: center;
    transition: background 0.15s;
}
.hour-field input:focus {
    background: #ede7dd;
}

/* ── Botones ── */
.btn-primary {
    width: 100%;
    background: #3d2f22;
    color: #f5f0eb;
    border: none;
    border-radius: 8px;
    padding: 13px;
    font-size: 14px;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    margin-top: 4px;
    transition: opacity 0.15s;
}
.btn-primary:hover { opacity: 0.88; }

.btn-secondary {
    width: 100%;
    background: #f5f0eb;
    color: #3d2f22;
    border: none;
    border-radius: 8px;
    padding: 11px;
    font-size: 13px;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    margin-top: 8px;
}

.btn-add-day {
    width: 100%;
    background: transparent;
    border: 1.5px dashed #c4b9ac;
    border-radius: 10px;
    padding: 12px;
    font-size: 13px;
    color: #a89880;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    margin-bottom: 10px;
    transition: border-color 0.15s, color 0.15s;
}
.btn-add-day:hover {
    border-color: #a89880;
    color: #7a6a5a;
}

.btn-ghost {
    flex: 1;
    background: #f5f0eb;
    border: none;
    border-radius: 7px;
    padding: 8px;
    font-size: 11px;
    font-weight: 500;
    color: #5a4a3a;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: background 0.15s;
}
.btn-ghost:hover { background: #ede7dd; }

/* ── Resultado ── */
.result-card { display: none; }

.result-total {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 14px;
}
.amount-clp {
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -1px;
}
.amount-usd {
    font-size: 13px;
    color: #a89880;
    text-align: right;
}

.result-breakdown {
    border-top: 1px solid #f0ebe4;
    padding-top: 12px;
}
.breakdown-day-label {
    font-size: 10px;
    color: #a89880;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin: 10px 0 4px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 6px;
}
.breakdown-day-label:first-child { margin-top: 0; }
.breakdown-row {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: #7a6a5a;
    padding: 3px 0;
}
.breakdown-row.subtotal {
    font-weight: 500;
    color: #5a4a3a;
}
.breakdown-row.grand-total {
    font-weight: 700;
    color: #3d2f22;
    border-top: 1px solid #f0ebe4;
    margin-top: 6px;
    padding-top: 7px;
    font-size: 13px;
}
.badge-dom {
    background: #f5ede3;
    color: #a06030;
    font-size: 9px;
    font-weight: 600;
    padding: 2px 7px;
    border-radius: 20px;
}

/* ── Historial ── */
.history-totals {
    background: #f5f0eb;
    border-radius: 7px;
    padding: 10px 12px;
    display: flex;
    justify-content: space-between;
    margin-bottom: 14px;
    gap: 8px;
}
.history-totals span {
    font-size: 11px;
    color: #7a6a5a;
}
.history-totals strong {
    font-size: 13px;
    color: #3d2f22;
    display: block;
}
.history-actions {
    display: flex;
    gap: 8px;
    margin-bottom: 14px;
}

.table-wrap {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
}
table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11px;
    min-width: 580px;
}
thead th {
    background: #f5f0eb;
    color: #a89880;
    font-weight: 600;
    text-align: right;
    padding: 7px 10px;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    white-space: nowrap;
}
thead th:first-child { text-align: left; }
tbody td {
    padding: 8px 10px;
    text-align: right;
    color: #5a4a3a;
    border-bottom: 1px solid #f5f0eb;
    white-space: nowrap;
}
tbody td:first-child {
    text-align: left;
    font-weight: 500;
    color: #3d2f22;
}
tbody tr:last-child td { border-bottom: none; }

.empty-history {
    text-align: center;
    padding: 20px;
    font-size: 12px;
    color: #c4b9ac;
}

/* ── Footer ── */
footer {
    text-align: center;
    margin-top: 32px;
    font-size: 11px;
    color: #c4b9ac;
}
```

- [ ] **Step 2: Verificar visualmente**

Abre `index.html` en el navegador. En este punto el HTML aún no existe con la nueva estructura, así que solo verifica que el archivo CSS no tiene errores de sintaxis revisando en DevTools → Sources → `css/style.css`.

- [ ] **Step 3: Commit**

```bash
git add css/style.css
git commit -m "feat: new Warm Neutral CSS theme without Bootstrap"
```

---

## Task 4: Reescribir `index.html`

**Files:**
- Rewrite: `index.html`

- [ ] **Step 1: Reemplazar todo el contenido de `index.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Calculadora de Horas Extras - Chile</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <div class="container">
        <header>
            <h1>Horas Extras</h1>
            <p>Código del Trabajo · Chile</p>
        </header>

        <!-- PASO 1: Valor hora -->
        <div class="card">
            <div class="card-label">
                <span class="step-num">1</span>
                Tu valor hora
            </div>

            <div class="field-row">
                <div class="field">
                    <label for="monthlySalary">Sueldo mensual bruto (CLP)</label>
                    <input type="number" id="monthlySalary" min="0" step="10000" placeholder="Ej: 800000">
                </div>
                <div class="field">
                    <label for="weeklyHours">Horas semanales contratadas</label>
                    <input type="number" id="weeklyHours" min="1" max="80" placeholder="Ej: 45">
                </div>
            </div>

            <div class="valor-hora-result">
                <div>
                    <div class="vhr-label">Tu valor hora es</div>
                    <div class="vhr-amount" id="valorHoraDisplay">—</div>
                    <div class="vhr-formula" id="valorHoraFormula"></div>
                </div>
                <button class="vhr-edit" id="toggleManualBtn" onclick="toggleManualRate()">
                    Ajustar<br>manual
                </button>
            </div>

            <div class="manual-rate-wrap" id="manualRateWrap">
                <label for="manualRate">Valor hora manual (CLP)</label>
                <input type="number" id="manualRate" min="0" placeholder="Ej: 5000">
            </div>

            <div class="field">
                <label for="usdRate">Tasa de cambio USD (1 USD = X CLP)</label>
                <input type="number" id="usdRate" min="1" step="1" placeholder="Ej: 900">
            </div>
        </div>

        <!-- PASO 2: Días -->
        <div class="card">
            <div class="card-label">
                <span class="step-num">2</span>
                Días con horas extras
            </div>

            <div class="active-rate">
                <span>Calculando con</span>
                <strong id="activeRateChip">—</strong>
            </div>

            <div id="daysContainer"></div>

            <button class="btn-add-day" onclick="addDay()">+ Agregar día</button>
            <button class="btn-primary" onclick="calcularTodo()">Calcular todos los días</button>
        </div>

        <!-- RESULTADO -->
        <div class="card result-card" id="resultCard">
            <div class="card-label">
                <span class="step-num">✓</span>
                <span id="resultLabel">Resultado</span>
            </div>
            <div class="result-total">
                <div class="amount-clp" id="totalClp">—</div>
                <div class="amount-usd" id="totalUsd">—</div>
            </div>
            <div class="result-breakdown" id="resultBreakdown"></div>
            <button class="btn-secondary" onclick="scrollToDays()">← Agregar más días</button>
        </div>

        <!-- HISTORIAL -->
        <div class="card">
            <div class="card-label">
                <span class="step-num" style="background:#d4c9bc;color:#a89880;">H</span>
                Historial
            </div>

            <div class="history-totals">
                <div>
                    <span>Acumulado CLP</span>
                    <strong id="histTotalClp">$0</strong>
                </div>
                <div style="text-align:center">
                    <span>Acumulado USD</span>
                    <strong id="histTotalUsd">0.00</strong>
                </div>
                <div style="text-align:right">
                    <span>Días festivos</span>
                    <strong id="histFestivos">0</strong>
                </div>
            </div>

            <div class="history-actions">
                <button class="btn-ghost" onclick="exportCSV()">Exportar CSV</button>
                <button class="btn-ghost" onclick="clearHistory()">Limpiar historial</button>
            </div>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Valor/h</th>
                            <th>Norm.</th>
                            <th>D. 1er</th>
                            <th>D. 2do</th>
                            <th>N. 1er</th>
                            <th>N. 2do</th>
                            <th>Dom.</th>
                            <th>CLP</th>
                            <th>USD</th>
                        </tr>
                    </thead>
                    <tbody id="historyBody">
                        <tr>
                            <td colspan="10" class="empty-history">Sin registros aún</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <footer>
            <p>Calculadora de horas extras según Código del Trabajo de Chile</p>
        </footer>
    </div>

    <script src="js/calculator.js"></script>
    <script src="js/storage.js"></script>
    <script src="js/ui.js"></script>
</body>
</html>
```

- [ ] **Step 2: Verificar que carga sin errores**

Abre `index.html` en el navegador. En este punto `js/ui.js` aún no está reescrito, así que pueden aparecer errores en consola — es esperado. Verifica que:
- La fuente Inter carga correctamente
- El layout se ve como dos cards vacías con los colores correctos
- No hay errores de CSS en DevTools

- [ ] **Step 3: Commit**

```bash
git add index.html
git commit -m "feat: new HTML structure for two-step flow"
```

---

## Task 5: Reescribir `js/ui.js`

**Files:**
- Rewrite: `js/ui.js`

- [ ] **Step 1: Reemplazar todo el contenido de `js/ui.js`**

```js
/**
 * Módulo UI — Calculadora de Horas Extras
 * Maneja el flujo en dos pasos: valor hora + días con horas extras
 * Depende de: window.calculator, window.storage
 */

// ============================================
// ESTADO
// ============================================
let dayCount = 0;
let manualMode = false;

// ============================================
// HELPERS
// ============================================

/** Formatea número como moneda CLP sin decimales */
function fmtCLP(n) {
    return '$' + new Intl.NumberFormat('es-CL').format(Math.round(n));
}

/** Formatea fecha a string legible.
 *  Acepta YYYY-MM-DD (añade T12:00 para evitar offset de timezone)
 *  o ISO completo (p.ej. timestamp de entradas legacy) */
function fmtFecha(dateStr) {
    if (!dateStr) return '—';
    const d = dateStr.length === 10
        ? new Date(dateStr + 'T12:00:00')
        : new Date(dateStr);
    return d.toLocaleDateString('es-CL', {
        day: 'numeric', month: 'short', year: 'numeric'
    });
}

/** Obtiene el valor hora activo (manual o calculado) */
function getValorHora() {
    if (manualMode) {
        const v = parseFloat(document.getElementById('manualRate').value);
        return (!isNaN(v) && v > 0) ? v : 0;
    }
    const salary = parseFloat(document.getElementById('monthlySalary').value) || 0;
    const hours = parseFloat(document.getElementById('weeklyHours').value) || 0;
    return window.calculator.calculateHourlyRate(salary, hours);
}

// ============================================
// PASO 1 — VALOR HORA
// ============================================

/** Actualiza el display del valor hora en tiempo real */
function updateValorHora() {
    const salary = parseFloat(document.getElementById('monthlySalary').value) || 0;
    const weeklyHours = parseFloat(document.getElementById('weeklyHours').value) || 0;

    if (salary <= 0 || weeklyHours <= 0) {
        document.getElementById('valorHoraDisplay').textContent = '—';
        document.getElementById('valorHoraFormula').textContent = '';
        document.getElementById('activeRateChip').textContent = '—';
        return;
    }

    const monthlyHours = window.calculator.roundCurrency(weeklyHours * 52 / 12);
    const vh = window.calculator.calculateHourlyRate(salary, weeklyHours);

    document.getElementById('valorHoraDisplay').textContent = fmtCLP(vh);
    document.getElementById('valorHoraFormula').textContent =
        fmtCLP(salary) + ' ÷ ' + monthlyHours + 'h (' + weeklyHours + 'h/sem × 52÷12)';

    updateActiveRateChip();

    // Persistir
    window.storage.setMonthlySalary(salary);
    window.storage.setWeeklyHours(weeklyHours);
}

/** Actualiza el chip de tasa activa en el Paso 2 */
function updateActiveRateChip() {
    const vh = getValorHora();
    document.getElementById('activeRateChip').textContent =
        vh > 0 ? (fmtCLP(vh) + ' / hora') : '—';
}

/** Alterna entre modo automático y manual para el valor hora */
function toggleManualRate() {
    manualMode = !manualMode;
    const wrap = document.getElementById('manualRateWrap');
    const btn = document.getElementById('toggleManualBtn');
    wrap.style.display = manualMode ? 'block' : 'none';
    btn.innerHTML = manualMode ? 'Usar<br>automático' : 'Ajustar<br>manual';
    if (!manualMode) updateValorHora();
    else updateActiveRateChip();
}

// ============================================
// PASO 2 — DÍAS
// ============================================

/** Agrega una nueva entrada de día al formulario */
function addDay() {
    dayCount++;
    const today = new Date();
    today.setDate(today.getDate() - (dayCount - 1));
    const dateStr = today.toISOString().split('T')[0];

    const div = document.createElement('div');
    div.className = 'day-entry';
    div.id = 'day-' + dayCount;
    div.innerHTML = `
        <div class="day-header">
            <span class="day-badge">Día ${dayCount}</span>
            <button class="day-remove" onclick="removeDay(${dayCount})">×</button>
        </div>
        <div class="field" style="margin-bottom:10px;">
            <label>Fecha</label>
            <input type="date" class="d-fecha" value="${dateStr}">
        </div>
        <div class="field-row-3">
            <div class="hour-field">
                <label>Hrs normales</label>
                <input type="number" class="d-norm" value="8" min="0" max="24">
            </div>
            <div class="hour-field">
                <label>Hrs diurnas extra</label>
                <input type="number" class="d-diurna" value="0" min="0" max="24">
            </div>
            <div class="hour-field">
                <label>Hrs nocturnas extra</label>
                <input type="number" class="d-nocturna" value="0" min="0" max="24">
            </div>
        </div>
        <div class="toggle-row">
            <span>Domingo o festivo</span>
            <div class="toggle-sm" onclick="this.classList.toggle('on')"></div>
        </div>
    `;
    document.getElementById('daysContainer').appendChild(div);
}

/** Elimina una entrada de día por su id */
function removeDay(id) {
    const el = document.getElementById('day-' + id);
    if (el) el.remove();
}

/** Scroll hacia el contenedor de días */
function scrollToDays() {
    document.getElementById('daysContainer').scrollIntoView({ behavior: 'smooth' });
}

// ============================================
// CÁLCULO PRINCIPAL
// ============================================

/** Calcula todas las entradas de días y muestra el resultado */
function calcularTodo() {
    const vh = getValorHora();
    if (vh <= 0) {
        alert('Ingresa un sueldo mensual y horas semanales válidos en el Paso 1.');
        return;
    }

    const usdRate = parseFloat(document.getElementById('usdRate').value) || 900;
    const days = document.querySelectorAll('#daysContainer .day-entry');

    if (days.length === 0) {
        alert('Agrega al menos un día en el Paso 2.');
        return;
    }

    let grandTotal = 0;
    let breakdownHtml = '';
    const newEntries = [];

    days.forEach(day => {
        const fecha = day.querySelector('.d-fecha').value;
        const norm = parseFloat(day.querySelector('.d-norm').value) || 0;
        const diurna = parseFloat(day.querySelector('.d-diurna').value) || 0;
        const nocturna = parseFloat(day.querySelector('.d-nocturna').value) || 0;
        const isDom = day.querySelector('.toggle-sm').classList.contains('on');

        // Calcular tramos usando módulo calculator
        const normalPay = window.calculator.roundCurrency(norm * vh);
        const d1h = Math.min(2, diurna);
        const d2h = Math.max(0, diurna - 2);
        const n1h = Math.min(2, nocturna);
        const n2h = Math.max(0, nocturna - 2);

        const d1 = window.calculator.calculateDiurnalOvertime(d1h, vh);
        const d2 = window.calculator.calculateDiurnalOvertime(d2h, vh);
        const n1 = window.calculator.calculateNocturnalOvertime(n1h, vh);
        const n2 = window.calculator.calculateNocturnalOvertime(n2h, vh);

        const subtotal = window.calculator.roundCurrency(normalPay + d1 + d2 + n1 + n2);
        const total = isDom
            ? window.calculator.roundCurrency(subtotal * 2)
            : subtotal;
        const totalUSD = window.calculator.convertToUSD(total, usdRate);

        grandTotal += total;

        // HTML del desglose para este día
        const fechaLabel = fmtFecha(fecha);
        breakdownHtml += `<div class="breakdown-day-label">${fechaLabel}${isDom ? '<span class="badge-dom">Dom/Festivo</span>' : ''}</div>`;
        if (norm) breakdownHtml += `<div class="breakdown-row"><span>Base (${norm}h × ${fmtCLP(vh)})</span><span>${fmtCLP(normalPay)}</span></div>`;
        if (d1) breakdownHtml += `<div class="breakdown-row"><span>Diurnas 1er tramo (${d1h}h × 1.5)</span><span>${fmtCLP(d1)}</span></div>`;
        if (d2) breakdownHtml += `<div class="breakdown-row"><span>Diurnas 2do tramo (${d2h}h × 2.0)</span><span>${fmtCLP(d2)}</span></div>`;
        if (n1) breakdownHtml += `<div class="breakdown-row"><span>Nocturnas 1er tramo (${n1h}h × 1.75)</span><span>${fmtCLP(n1)}</span></div>`;
        if (n2) breakdownHtml += `<div class="breakdown-row"><span>Nocturnas 2do tramo (${n2h}h × 2.25)</span><span>${fmtCLP(n2)}</span></div>`;
        if (isDom) {
            breakdownHtml += `<div class="breakdown-row subtotal"><span>Subtotal</span><span>${fmtCLP(subtotal)}</span></div>`;
            breakdownHtml += `<div class="breakdown-row"><span>Recargo domingo (×2)</span><span>${fmtCLP(total)}</span></div>`;
        } else {
            breakdownHtml += `<div class="breakdown-row subtotal"><span>Subtotal</span><span>${fmtCLP(total)}</span></div>`;
        }

        // Entrada para historial
        newEntries.push({
            timestamp: new Date().toISOString(),
            fecha,
            baseRateCLP: Math.round(vh),
            normalHours: norm,
            dayOvertime: diurna,
            nightOvertime: nocturna,
            dayOvertimeFirstTier: d1,
            dayOvertimeSecondTier: d2,
            nightOvertimeFirstTier: n1,
            nightOvertimeSecondTier: n2,
            isSunday: isDom,
            totalCLP: Math.round(total),
            totalUSD,
            usdRate
        });
    });

    const dayWord = days.length === 1 ? 'día' : 'días';
    breakdownHtml += `<div class="breakdown-row grand-total"><span>Total ${days.length} ${dayWord}</span><span>${fmtCLP(grandTotal)}</span></div>`;

    // Mostrar resultado
    document.getElementById('totalClp').textContent = fmtCLP(grandTotal);
    document.getElementById('totalUsd').textContent = '≈ ' + window.calculator.convertToUSD(grandTotal, usdRate).toFixed(2) + ' USD';
    document.getElementById('resultBreakdown').innerHTML = breakdownHtml;
    document.getElementById('resultLabel').textContent = 'Resultado — ' + days.length + ' ' + dayWord;

    const resultCard = document.getElementById('resultCard');
    resultCard.style.display = 'block';
    resultCard.scrollIntoView({ behavior: 'smooth' });

    // Guardar en historial
    newEntries.forEach(entry => window.storage.addOvertimeHistoryEntry(entry));
    renderHistory();
}

// ============================================
// HISTORIAL
// ============================================

/** Renderiza la tabla de historial desde localStorage */
function renderHistory() {
    const history = window.storage.getOvertimeHistory();
    const tbody = document.getElementById('historyBody');

    if (!history || history.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="empty-history">Sin registros aún</td></tr>';
        document.getElementById('histTotalClp').textContent = '$0';
        document.getElementById('histTotalUsd').textContent = '0.00';
        document.getElementById('histFestivos').textContent = '0';
        return;
    }

    let totalClp = 0, totalUsd = 0, festivos = 0;
    let rows = '';

    history.forEach(e => {
        totalClp += e.totalCLP;
        totalUsd += e.totalUSD;
        if (e.isSunday) festivos++;

        const d1 = e.dayOvertimeFirstTier ? new Intl.NumberFormat('es-CL').format(Math.round(e.dayOvertimeFirstTier)) : '—';
        const d2 = e.dayOvertimeSecondTier ? new Intl.NumberFormat('es-CL').format(Math.round(e.dayOvertimeSecondTier)) : '—';
        const n1 = e.nightOvertimeFirstTier ? new Intl.NumberFormat('es-CL').format(Math.round(e.nightOvertimeFirstTier)) : '—';
        const n2 = e.nightOvertimeSecondTier ? new Intl.NumberFormat('es-CL').format(Math.round(e.nightOvertimeSecondTier)) : '—';
        const fechaLabel = fmtFecha(e.fecha || e.timestamp);

        rows += `<tr>
            <td>${fechaLabel}</td>
            <td>${new Intl.NumberFormat('es-CL').format(e.baseRateCLP)}</td>
            <td>${e.normalHours}</td>
            <td>${d1}</td>
            <td>${d2}</td>
            <td>${n1}</td>
            <td>${n2}</td>
            <td>${e.isSunday ? 'Sí' : 'No'}</td>
            <td><strong>${new Intl.NumberFormat('es-CL').format(e.totalCLP)}</strong></td>
            <td>${e.totalUSD.toFixed(2)}</td>
        </tr>`;
    });

    tbody.innerHTML = rows;
    document.getElementById('histTotalClp').textContent = fmtCLP(totalClp);
    document.getElementById('histTotalUsd').textContent = window.calculator.roundCurrency(totalUsd).toFixed(2);
    document.getElementById('histFestivos').textContent = festivos;
}

/** Exporta el historial a CSV */
function exportCSV() {
    const csv = window.storage.exportHistoryToCSV();
    if (!csv) {
        alert('No hay historial para exportar.');
        return;
    }
    const link = document.createElement('a');
    link.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURI(csv));
    link.setAttribute('download', 'horas_extras_historial.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/** Limpia todo el historial */
function clearHistory() {
    if (!confirm('¿Eliminar todo el historial?')) return;
    window.storage.clearOvertimeHistory();
    renderHistory();
    document.getElementById('resultCard').style.display = 'none';
}

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Restaurar valores guardados
    const savedSalary = window.storage.getMonthlySalary();
    const savedHours = window.storage.getWeeklyHours();
    const savedUsd = window.storage.getExchangeRate();

    if (savedSalary) document.getElementById('monthlySalary').value = savedSalary;
    if (savedHours) document.getElementById('weeklyHours').value = savedHours;
    if (savedUsd) document.getElementById('usdRate').value = savedUsd;

    // Listeners reactivos
    document.getElementById('monthlySalary').addEventListener('input', updateValorHora);
    document.getElementById('weeklyHours').addEventListener('input', updateValorHora);
    document.getElementById('manualRate').addEventListener('input', updateActiveRateChip);
    document.getElementById('usdRate').addEventListener('input', () => {
        const rate = parseFloat(document.getElementById('usdRate').value);
        if (!isNaN(rate) && rate > 0) window.storage.setExchangeRate(rate);
    });

    // Calcular valor hora inicial si hay datos guardados
    if (savedSalary && savedHours) updateValorHora();

    // Primer día por defecto
    addDay();

    // Cargar historial
    renderHistory();
});

// Exponer funciones globales llamadas desde el HTML
window.toggleManualRate = toggleManualRate;
window.addDay = addDay;
window.removeDay = removeDay;
window.calcularTodo = calcularTodo;
window.scrollToDays = scrollToDays;
window.exportCSV = exportCSV;
window.clearHistory = clearHistory;
```

- [ ] **Step 2: Verificar el flujo completo en el navegador**

Abre `index.html` y verifica cada punto:

1. **Paso 1 — valor hora reactivo:**
   - Ingresa sueldo `800000` y horas `45` → debe mostrar `$4.103` en tiempo real
   - Cambia horas a `40` → debe mostrar `$4.615` (`800000 ÷ 173.3h`)
   - Haz clic en "Ajustar manual" → aparece campo extra; escribe `5000` → el chip del Paso 2 muestra `$5.000 / hora`
   - Haz clic en "Usar automático" → vuelve al valor calculado

2. **Paso 2 — días:**
   - Verifica que aparece un día por defecto con la fecha de hoy
   - Haz clic en "+ Agregar día" → aparece Día 2 con fecha de ayer
   - Ingresa horas en Día 1: normales `8`, diurnas `3`, nocturnas `1`, activa toggle domingo
   - Ingresa horas en Día 2: normales `8`, diurnas `1`
   - Haz clic en "Calcular todos los días"

3. **Resultado:**
   - Verifica que aparece el desglose por día con todos los tramos
   - Día 1 debe tener badge "Dom/Festivo" y mostrar recargo ×2
   - El total acumulado en CLP y USD debe aparecer al fondo

4. **Historial:**
   - Verifica que ambos días aparecen en la tabla con todos los tramos
   - Verifica totales acumulados (CLP, USD, días festivos)
   - Recarga la página → historial debe persistir

5. **Persistencia del Paso 1:**
   - Recarga la página → sueldo y horas deben restaurarse automáticamente

- [ ] **Step 3: Commit**

```bash
git add js/ui.js
git commit -m "feat: rewrite ui module for two-step flow with multi-day input"
```

---

## Task 6: Eliminar archivos legacy

**Files:**
- Delete: `js/script.js`
- Delete: `style.css` (raíz)

- [ ] **Step 1: Eliminar los archivos**

```bash
rm js/script.js
rm style.css
```

- [ ] **Step 2: Verificar que el app sigue funcionando**

Recarga `index.html` en el navegador. Abre DevTools → Console y verifica que no hay errores de `404` ni referencias a los archivos eliminados.

- [ ] **Step 3: Commit final**

```bash
git add -A
git commit -m "chore: remove legacy script.js and root style.css"
```

---

## Verificación final

Después de completar todos los tasks, realiza esta prueba end-to-end:

1. Abre `index.html` en el navegador (Chrome/Firefox/Edge/Safari)
2. Ingresa sueldo `1.000.000` y horas `45` → valor hora debe mostrar `$5.128`
3. Agrega 3 días con distintas combinaciones de horas y toggles
4. Calcula → verifica que el desglose es correcto para cada día
5. Abre DevTools → Application → Local Storage → verifica las 4 claves: `overtimeHistory`, `usdExchangeRate`, `lastMonthlySalary`, `lastWeeklyHours`
6. Exporta CSV → abre en Excel/Google Sheets y verifica columnas
7. Limpia historial → tabla vuelve a "Sin registros aún"
8. Abre en móvil (o usa DevTools responsive) → verifica que la tabla del historial tiene scroll horizontal y el formulario se ve correctamente
