/**
 * Módulo de cálculo de horas extras
 * Contiene funciones puras sin dependencias del DOM
 * Según legislación laboral chilena
 */

// ============================================
// CONSTANTES - Multiplicadores legales
// ============================================

const MULTIPLIERS = {
    FLAT: {
        LOW:  1.25,
        MID:  1.50,
        HIGH: 1.75
    },
    SUNDAY_HOLIDAY: 2.0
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
 * Calcula el pago por horas extras con un multiplicador plano
 * @param {number} hours - Cantidad de horas extras
 * @param {number} baseRate - Valor por hora normal en CLP
 * @param {number} multiplier - Multiplicador a aplicar (ej: 1.25)
 * @returns {number} Pago calculado, redondeado a 2 decimales
 */
function calculateFlatOvertime(hours, baseRate, multiplier) {
    if (!hours || hours <= 0) return 0;
    return roundCurrency(hours * baseRate * multiplier);
}

/**
 * Calcula el total de horas extras con multiplicadores planos y recargo domingo
 * @param {Object} params
 * @param {number} params.baseRate     - Valor por hora normal
 * @param {number} params.normalHours  - Horas normales trabajadas
 * @param {number} params.hours125     - Horas extras a 1.25x
 * @param {number} params.hours150     - Horas extras a 1.50x
 * @param {number} params.hours175     - Horas extras a 1.75x
 * @param {boolean} params.isSunday    - Si es domingo o festivo
 * @returns {Object} Resultado con todos los valores calculados
 */
function calculateOvertimeTotal({ baseRate, normalHours, hours125, hours150, hours175, isSunday }) {
    const normalPay = roundCurrency(baseRate * normalHours);
    const pay125    = calculateFlatOvertime(hours125, baseRate, MULTIPLIERS.FLAT.LOW);
    const pay150    = calculateFlatOvertime(hours150, baseRate, MULTIPLIERS.FLAT.MID);
    const pay175    = calculateFlatOvertime(hours175, baseRate, MULTIPLIERS.FLAT.HIGH);

    const overtimeTotal = pay125 + pay150 + pay175;
    const subtotal      = normalPay + overtimeTotal;
    const sundayPremium = isSunday ? subtotal : 0;
    const totalPay      = subtotal + sundayPremium;

    return { normalPay, pay125, pay150, pay175, overtimeTotal, subtotal, sundayPremium, totalPay };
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
    calculateFlatOvertime,
    calculateOvertimeTotal,
    calculateHourlyRate,
    convertToUSD,
    roundCurrency
};
