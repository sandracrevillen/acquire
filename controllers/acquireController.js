// acquire/controllers/acquireController.js

// Importaciones necesarias (asumiendo nombres estándar)
const fetchKunna = require('../services/kunnaService').fetchKunna;
const Document = require('../models/AcquireData'); 

// *** DEFINICIONES REQUERIDAS POR EL MODELO ***
// Asumiendo estos valores o sacándolos de variables de entorno (.env)
const KUNNA_ALIAS = process.env.KUNNA_ALIAS || '6339651'; // Alias del contador (Requerido: alias)
const SCALER_VERSION = process.env.SCALER_VERSION || 'v1.0'; // Versión del scaler (Requerido: scalerVersion)

// --- UTILITY FUNCTIONS ---

/**
 * Calcula el rango de tiempo necesario para la petición a Kunna.
 */
function calculateDateRange() {
    const today = new Date();
    
    // 1. timeEnd: Mañana a medianoche
    const timeEnd = new Date(today);
    timeEnd.setDate(today.getDate() + 1);
    timeEnd.setHours(0, 0, 0, 0);

    // 2. timeStart: 7 días antes de timeEnd 
    const timeStart = new Date(timeEnd);
    timeStart.setDate(timeEnd.getDate() - 7); 
    
    const targetDate = timeEnd; 

    return { timeStart, timeEnd, targetDate };
}

/**
 * Mapea los datos de Kunna ({ columns, values }) al formato del documento
 * que será guardado en MongoDB, incluyendo los campos de validación.
 */
function mapKunnaDataToFeatures(kunnaResult, targetDate) {
    const { columns, values } = kunnaResult;

    if (values.length < 7) {
        throw new Error(`Insufficient data received from Kunna: ${values.length} records found, 7 required.`);
    }

    const dailyValues = values
        .slice(0, 7)
        .map(row => parseFloat(row[1]));

    const features = [...dailyValues].reverse();

    return {
        // --- CAMPOS REQUERIDOS POR EL ESQUEMA DE MONGOOSE (CORRECCIÓN) ---
        alias: KUNNA_ALIAS,              // Añadido
        featureCount: features.length,   // Añadido (debe ser 7)
        scalerVersion: SCALER_VERSION,   // Añadido
        // -----------------------------------------------------------------
        
        features: features,       // Array de 7 valores para la predicción
        dailyValues: dailyValues, 
        targetDate: targetDate,
        // Metadatos adicionales
        kunnaMeta: {
            alias: KUNNA_ALIAS,
            dayCount: dailyValues.length
        },
        fetchMeta: {
            timeStart: columns.timeStart || '', 
            timeEnd: columns.timeEnd || '',   
            source: 'acquire'
        }
    };
}


// --- MAIN CONTROLLER FUNCTION: POST /data ---

async function acquireData(req, res) {
    try {
        const { timeStart, timeEnd, targetDate } = calculateDateRange();
        
        console.log(`[ACQUIRE] Solicitando datos de Kunna desde ${timeStart.toISOString()} hasta ${timeEnd.toISOString()}`);

        const kunnaResult = await fetchKunna(timeStart, timeEnd);

        // 3. Mapear los datos al formato del documento (con los campos requeridos)
        const documentData = mapKunnaDataToFeatures(kunnaResult, targetDate);

        // 4. Crear el documento e insertarlo en mongo-acquire
        const document = await Document.create(documentData);
        const documentId = document._id;

        console.log(`[ACQUIRE] Documento guardado con ID: ${documentId}. Features: ${document.features.length} puntos.`);
        
        // 5. RESPUESTA AL ORQUESTADOR
        res.status(201).json({
            status: "success",
            documentId: documentId,
            features: document.features 
        });

    } catch (error) {
        console.error("[ACQUIRE] Error en la adquisición de datos:", error.message);
        
        // El error de validación de Mongoose ocurre aquí:
        if (error.name === 'ValidationError') {
            return res.status(500).json({
                error: "Internal Server Error",
                message: error.message 
            });
        }
        
        // Manejar errores de servicios externos o falta de datos
        if (error.message.startsWith('KUNNA_') || error.message.includes('Insufficient data')) {
            return res.status(503).json({ 
                error: "External Data Service Error", 
                message: error.message 
            });
        }

        // Error interno genérico
        res.status(500).json({ error: "Internal Server Error", message: error.message });
    }
}

// --- FUNCIÓN DE SALUD ---
function getHealth(req, res) {
    res.status(200).json({
        "status": "ok",
        "service": "acquire"
    });
}


module.exports = {
    acquireData,
    getHealth 
};