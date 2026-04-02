/**
 * Módulo de gestión de almacenamiento (localStorage)
 * Maneja persistencia de datos en el navegador
 * Con error handling para modos incógnito o storage lleno
 */

// ============================================
// CONSTANTES - Claves de localStorage
// ============================================

const STORAGE_KEYS = {
    OVERTIME_HISTORY: 'overtimeHistory',
    USD_EXCHANGE_RATE: 'usdExchangeRate',
    MONTHLY_SALARY: 'lastMonthlySalary',
    WEEKLY_HOURS: 'lastWeeklyHours'
};

// ============================================
// FUNCIONES DE ALMACENAMIENTO - Con error handling
// ============================================

/**
 * Obtiene un item del localStorage con manejo de errores
 * @param {string} key - Clave del storage
 * @param {*} defaultValue - Valor por defecto si no existe o hay error
 * @returns {*} Datos parseados o defaultValue
 */
function getStorageItem(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.warn(`Error reading ${key} from localStorage:`, error);
        return defaultValue;
    }
}

/**
 * Guarda un item en localStorage con manejo de errores
 * @param {string} key - Clave del storage
 * @param {*} value - Valor a guardar (será stringificado)
 * @returns {boolean} True si se guardó exitosamente
 */
function setStorageItem(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error(`Error saving ${key} to localStorage:`, error);
        return false;
    }
}

/**
 * Elimina un item del localStorage con manejo de errores
 * @param {string} key - Clave del storage
 * @returns {boolean} True si se eliminó exitosamente
 */
function removeStorageItem(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.error(`Error removing ${key} from localStorage:`, error);
        return false;
    }
}

// ============================================
// FUNCIONES ESPECÍFICAS - Historial y configuración
// ============================================

/**
 * Obtiene el historial de cálculos
 * @returns {Array} Array de entradas de historial
 */
function getOvertimeHistory() {
    return getStorageItem(STORAGE_KEYS.OVERTIME_HISTORY, []);
}

/**
 * Agrega una entrada al historial
 * @param {Object} entry - Entrada con datos del cálculo
 * @returns {boolean} True si se guardó exitosamente
 */
function addOvertimeHistoryEntry(entry) {
    const history = getOvertimeHistory();
    history.push(entry);
    return setStorageItem(STORAGE_KEYS.OVERTIME_HISTORY, history);
}

/**
 * Limpia todo el historial
 * @returns {boolean} True si se eliminó exitosamente
 */
function clearOvertimeHistory() {
    return removeStorageItem(STORAGE_KEYS.OVERTIME_HISTORY);
}

/**
 * Obtiene la tasa de cambio USD guardada
 * @returns {number|null} Tasa de cambio o null
 */
function getExchangeRate() {
    return getStorageItem(STORAGE_KEYS.USD_EXCHANGE_RATE, null);
}

/**
 * Guarda la tasa de cambio USD
 * @param {number} rate - Tasa de cambio (CLP por 1 USD)
 * @returns {boolean} True si se guardó exitosamente
 */
function setExchangeRate(rate) {
    if (typeof rate !== 'number' || rate <= 0) {
        console.warn('Invalid exchange rate:', rate);
        return false;
    }
    return setStorageItem(STORAGE_KEYS.USD_EXCHANGE_RATE, rate);
}

/**
 * Exporta el historial a formato CSV
 * @returns {string|null} Contenido CSV o null si no hay datos
 */
function exportHistoryToCSV() {
    const history = getOvertimeHistory();

    if (!history || history.length === 0) {
        return null;
    }

    const headers = 'Fecha,Base,Horas normales,Diurnas 1er tramo,Diurnas 2do tramo,Nocturnas 1er tramo,Nocturnas 2do tramo,Domingo,CLP,USD';

    const rows = history.map(entry => {
        const dateStr = entry.fecha || entry.timestamp;
        const date = dateStr && dateStr.length === 10
            ? new Date(dateStr + 'T12:00:00').toLocaleDateString('es-CL')
            : new Date(entry.timestamp).toLocaleDateString('es-CL');
        const isSunday = entry.isSunday ? 'Sí' : 'No';

        return `${date},${entry.baseRateCLP},${entry.normalHours},${entry.dayOvertimeFirstTier},${entry.dayOvertimeSecondTier},${entry.nightOvertimeFirstTier},${entry.nightOvertimeSecondTier},${isSunday},${entry.totalCLP},${entry.totalUSD}`;
    });

    return `${headers}\n${rows.join('\n')}`;
}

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

// Exportar para uso en otros módulos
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
