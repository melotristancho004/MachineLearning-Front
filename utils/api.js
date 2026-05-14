/**
 * Función para enviar mensajes al backend utilizando fetch API.
 * @param { string} endpoint - El endpoint del backend al que se desea enviar el mensaje (por ejemplo, "/model/message").
 * @param { string} mensajeUsuario - El mensaje que el usuario desea enviar al backend.
 * @returns { Promise<{response: Response, data: any}> } - Un objeto que contiene la respuesta del backend y los datos obtenidos.
 */

export async function sendMessageBack(endpoint = "", mensajeUsuario = "") {
    // Construir la URL completa del backend.
    // Cambiar la base si el backend no está en localhost o se despliega en otro host.
    try {
        const url = `${"http://127.0.0.1:8000"}${endpoint}`; // URL del backend

        // Enviar petición POST con JSON: { message: "..." }
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: mensajeUsuario })
        });

        // Parsear respuesta JSON esperada: { message: ..., prediction: ... }
        const data = await response.json();

        return { response, data };

    } catch (error) {
        // Relanzar con un mensaje más claro para el frontend.
        console.error("Error en sendMessageBack:", error);
        throw new Error("No se pudo conectar con el backend. Verifica que esté ejecutándose en http://127.0.0.1:8000.");
    }
}