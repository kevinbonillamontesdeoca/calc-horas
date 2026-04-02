/**
 * Módulo de cálculo de horas extras
 * Contiene funciones puras sin dependencias del DOM
 * Según legislación laboral chilena
 */

// ============================================
// CONSTANTES - Multiplicadores legales
// ============================================

const MULTIPLIERS = {
    DIURNAL: {
        FIRST_2_HOURS: 1.5,    // 6:00-22:00: primeras 2 horas
        AFTER_2_HOURS: 2.0     // 6:00-22:00: desde la 3ra hora
    },
    NOCTURNAL: {
        FIRST_2_HOURS: 1.75,   // 22:00-6:00: primeras 2 horas
        AFTER_2_HOURS: 2.25    // 22:00-6:00: desde la 3ra hora
    },
    SUNDAY_HOLIDAY: 2.0        // Recargo 100% (doble del subtotal)
};

const THRESHOLDS = {
    FIRST_TIER: 2,              // Horas antes de cambiar multiplicador
    MAX_HOURS_DAY: 24,          // Máximo horas en un día
    MIN_RATE: 0                 // Valor mínimo por hora
};

// ============================================
// FUNCIONES DE CÁLCULO - Puras
// ============================================

/**
 * Calcula el pago por horas extras diurnas (6:00-22:00)
 * @param {number} hours - Cantidad de horas extras diurnas
 * @param {number} baseRate - Valor por hora normal en CLP
 * @returns {number} Pago por horas diurnas, redondeado a 2 decimales
 */
function calculateDiurnalOvertime(hours, baseRate) {
    if (!hours || hours <= 0) return 0;

    let diurnalPay = 0;
    if (hours > THRESHOLDS.FIRST_TIER) {
        diurnalPay = THRESHOLDS.FIRST_TIER * baseRate * MULTIPLIERS.DIURNAL.FIRST_2_HOURS +
                     (hours - THRESHOLDS.FIRST_TIER) * baseRate * MULTIPLIERS.DIURNAL.AFTER_2_HOURS;
    } else {
        diurnalPay = hours * baseRate * MULTIPLIERS.DIURNAL.FIRST_2_HOURS;
    }

    return roundCurrency(diurnalPay);
}

/**
 * Calcula el pago por horas extras nocturnas (22:00-6:00)
 * @param {number} hours - Cantidad de horas extras nocturnas
 * @param {number} baseRate - Valor por hora normal en CLP
 * @returns {number} Pago por horas nocturnas, redondeado a 2 decimales
 */
function calculateNocturnalOvertime(hours, baseRate) {
    if (!hours || hours <= 0) return 0;

    let nocturnalPay = 0;
    if (hours > THRESHOLDS.FIRST_TIER) {
        nocturnalPay = THRESHOLDS.FIRST_TIER * baseRate * MULTIPLIERS.NOCTURNAL.FIRST_2_HOURS +
                       (hours - THRESHOLDS.FIRST_TIER) * baseRate * MULTIPLIERS.NOCTURNAL.AFTER_2_HOURS;
    } else {
        nocturnalPay = hours * baseRate * MULTIPLIERS.NOCTURNAL.FIRST_2_HOURS;
    }

    return roundCurrency(nocturnalPay);
}

/**
 * Calcula el total de horas extras con recargo de domingo/festivo
 * @param {Object} params - Parámetros de cálculo
 * @param {number} params.baseRate - Valor por hora normal
 * @param {number} params.normalHours - Horas normales trabajadas
 * @param {number} params.dayOvertime - Horas extras diurnas
 * @param {number} params.nightOvertime - Horas extras nocturnas
 * @param {boolean} params.isSunday - Si es domingo o festivo
 * @returns {Object} Resultado con todos los valores calculados
 */
function calculateOvertimeTotal({ baseRate, normalHours, dayOvertime, nightOvertime, isSunday }) {
    const normalPay = roundCurrency(baseRate * normalHours);

    // Calcular cada tramo directamente con su multiplicador correcto
    const d1h = Math.min(THRESHOLDS.FIRST_TIER, dayOvertime);
    const d2h = Math.max(0, dayOvertime - THRESHOLDS.FIRST_TIER);
    const dayOvertime1 = roundCurrency(d1h * baseRate * MULTIPLIERS.DIURNAL.FIRST_2_HOURS);
    const dayOvertime2 = roundCurrency(d2h * baseRate * MULTIPLIERS.DIURNAL.AFTER_2_HOURS);

    const n1h = Math.min(THRESHOLDS.FIRST_TIER, nightOvertime);
    const n2h = Math.max(0, nightOvertime - THRESHOLDS.FIRST_TIER);
    const nightOvertime1 = roundCurrency(n1h * baseRate * MULTIPLIERS.NOCTURNAL.FIRST_2_HOURS);
    const nightOvertime2 = roundCurrency(n2h * baseRate * MULTIPLIERS.NOCTURNAL.AFTER_2_HOURS);

    const overtimeTotal = dayOvertime1 + dayOvertime2 + nightOvertime1 + nightOvertime2;
    const subtotal = normalPay + overtimeTotal;

    const sundayPremium = isSunday ? subtotal : 0;
    const totalPay = subtotal + sundayPremium;

    return {
        normalPay,
        dayOvertime: {
            firstTier: dayOvertime1,
            secondTier: dayOvertime2,
            total: dayOvertime1 + dayOvertime2
        },
        nightOvertime: {
            firstTier: nightOvertime1,
            secondTier: nightOvertime2,
            total: nightOvertime1 + nightOvertime2
        },
        overtimeTotal,
        subtotal,
        sundayPremium,
        totalPay
    };
}

/**
 * Convierte CLP a USD
 * @param {number} clp - Monto en pesos chilenos
 * @param {number} rate - Tasa de cambio (CLP por 1 USD)
 * @returns {number} Monto en dólares
 */
function convertToUSD(clp, rate) {
    if (!rate || rate <= 0) return 0;
    return roundCurrency(clp / rate);
}

/**
 * Redondea un valor a 2 decimales para moneda
 * @param {number} amount - Monto a redondear
 * @returns {number} Monto redondeado
 */
function roundCurrency(amount) {
    return parseFloat(amount.toFixed(2));
}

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
