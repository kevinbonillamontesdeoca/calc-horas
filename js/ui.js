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
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;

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
    renumberDays();
}

/** Renumera los badges de día tras agregar o eliminar */
function renumberDays() {
    document.querySelectorAll('#daysContainer .day-entry').forEach((el, i) => {
        el.querySelector('.day-badge').textContent = 'Día ' + (i + 1);
    });
}

/** Elimina una entrada de día por su id */
function removeDay(id) {
    const el = document.getElementById('day-' + id);
    if (el) {
        el.remove();
        renumberDays();
    }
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

        // Calcular usando calculateOvertimeTotal para aplicar multiplicadores correctos
        const result = window.calculator.calculateOvertimeTotal({
            baseRate: vh,
            normalHours: norm,
            dayOvertime: diurna,
            nightOvertime: nocturna,
            isSunday: isDom
        });
        const normalPay = result.normalPay;
        const d1 = result.dayOvertime.firstTier;
        const d2 = result.dayOvertime.secondTier;
        const d1h = Math.min(2, diurna);
        const d2h = Math.max(0, diurna - 2);
        const n1 = result.nightOvertime.firstTier;
        const n2 = result.nightOvertime.secondTier;
        const n1h = Math.min(2, nocturna);
        const n2h = Math.max(0, nocturna - 2);
        const subtotal = result.subtotal;
        const total = result.totalPay;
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
        totalUsd += (+e.totalUSD || 0);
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
            <td>${(+e.totalUSD || 0).toFixed(2)}</td>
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
    link.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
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

// ============================================
// TASA DE CAMBIO
// ============================================

/** Obtiene el dólar observado desde mindicador.cl y actualiza el campo */
async function fetchExchangeRate() {
    const btn = document.getElementById('fetchRateBtn');
    const status = document.getElementById('usdRateStatus');
    btn.disabled = true;
    btn.textContent = '…';
    status.textContent = '';
    status.className = 'usd-rate-status';
    try {
        const res = await fetch('https://mindicador.cl/api/dolar');
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        const valor = Math.round(data.serie[0].valor);
        const fecha = new Date(data.serie[0].fecha);
        const fechaStr = fecha.toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' });
        document.getElementById('usdRate').value = valor;
        window.storage.setExchangeRate(valor);
        status.textContent = '1 USD = $' + valor.toLocaleString('es-CL') + ' CLP · ' + fechaStr;
        status.className = 'usd-rate-status ok';
    } catch {
        status.textContent = 'No se pudo obtener la tasa. Ingrésala manualmente.';
        status.className = 'usd-rate-status error';
    } finally {
        btn.disabled = false;
        btn.textContent = 'Actualizar';
    }
}

// Exponer funciones globales llamadas desde el HTML
window.toggleManualRate = toggleManualRate;
window.fetchExchangeRate = fetchExchangeRate;
window.addDay = addDay;
window.removeDay = removeDay;
window.calcularTodo = calcularTodo;
window.scrollToDays = scrollToDays;
window.exportCSV = exportCSV;
window.clearHistory = clearHistory;
