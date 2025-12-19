// acquire/services/kunnaService.js

// NOTA: Las variables ahora se leen de process.env gracias a dotenv
// const KUNNA_URL = "https://openapi.kunna.es/data/..."; <--- ¡Eliminar o comentar!
// const ALIAS = "6339651"; <--- ¡Eliminar o comentar!

/**
 * Llama a Kunna con un rango [timeStart, timeEnd]
 * y devuelve el objeto { columns, values }.
 */
async function fetchKunna(timeStart, timeEnd) {
    // Usamos process.env ya que dotenv ha cargado KUNNA_URL y KUNNA_ALIAS
    const url = process.env.KUNNA_URL;
    const ALIAS = process.env.KUNNA_ALIAS; 

    const headers = {
        "Content-Type": "application/json"
    };

    const body = {
        time_start: timeStart.toISOString(),
        time_end: timeEnd.toISOString(),
        filters: [
            { filter: "name", values: ["1d"] },
            { filter: "alias", values: [ALIAS] }
        ],
        limit: 100,
        count: false,
        order: "DESC"
    };

    const response = await fetch(url, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        throw new Error(`KUNNA_BAD_STATUS:${response.status}`);
    }

    const json = await response.json();
    const result = json.result;

    if (!result || !Array.isArray(result.columns) || !Array.isArray(result.values)) {
        throw new Error("KUNNA_INVALID_RESULT");
    }

    return result; // { columns, values }
}

// 💡 ¡DECLARACIÓN CLAVE QUE FALTABA!
module.exports = {
    fetchKunna
};