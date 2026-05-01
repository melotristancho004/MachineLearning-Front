/**
 * Función para enviar mensajes al backend utilizando fetch API.
 * @param { string} endpoint - El endpoint del backend al que se desea enviar el mensaje (por ejemplo, "/model/message").
 * @param { string} mensajeUsuario - El mensaje que el usuario desea enviar al backend.
 * @returns { Promise<{response: Response, data: any}> } - Un objeto que contiene la respuesta del backend y los datos obtenidos.
 */

export async function sendMessageBack(endpoint = "", mensajeUsuario = "") {
    try {
        const url = `${"http://127.0.0.1:8000"}${endpoint}`; // url del backend

        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: mensajeUsuario })
        });
        const data = await response.json();

        return { response, data };

    } catch (error) {
        console.error("Error en sendMessageBack:", error);
        throw error; // Re-lanzar el error para que pueda ser manejado por el llamador
    }
}