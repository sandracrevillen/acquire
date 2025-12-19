// acquire/utils/targetDate.js
/**
 * Define la target date: si es después de las 23h, se predice para mañana.
 * @returns {Date} La targetDate (23:00 de hoy o mañana).
 */
function getTargetDate() {
    const now = new Date();
    const targetDate = new Date(now);

    // Si son más de las 23:00, predecimos para mañana
    if (now.getHours() >= 23) {
        targetDate.setDate(targetDate.getDate() + 1);
    }
    
    // Establece la hora a las 23:00
    targetDate.setHours(23, 0, 0, 0);

    return targetDate;
}

/**
 * Calcula el rango de tiempo [timeStart, timeEnd] para la petición a Kunna.
 * @param {Date} targetDate 
 * @returns {{timeStart: Date, timeEnd: Date}}
 */
function calculateTimeRange(targetDate) {
    // Time_end = target date - 1
    const timeEnd = new Date(targetDate);
    timeEnd.setDate(timeEnd.getDate() - 1);
    
    // Time_start = time_end – 3
    const timeStart = new Date(timeEnd);
    timeStart.setDate(timeStart.getDate() - 3);

    // Ajustar a las 23:00
    timeEnd.setHours(23, 0, 0, 0);
    timeStart.setHours(23, 0, 0, 0);

    return { timeStart, timeEnd };
}

module.exports = {
    getTargetDate,
    calculateTimeRange
};