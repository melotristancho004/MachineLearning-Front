import { sendMessageBack } from "./utils/api.js";

// Pequeña utilidad para esperar un tiempo (usada para simular latencia)
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Referencias a elementos del DOM
const inputMessage = document.getElementById("inputUser");
const btnSendMessage = document.getElementById("btn-sendMessage");
const loaderIndicator = document.getElementById("loader");
const containerResponse = document.getElementById("containerResponse");


// Función que renderiza la respuesta del backend en la interfaz
function showResponse(message){
    const p = document.createElement("p");
    p.id = "responseBack";
    p.textContent = message;

    containerResponse.appendChild(p);
}


// Evento principal: al hacer click en el botón se envía el mensaje al backend
btnSendMessage.addEventListener("click", async () => {
    try {
        // Mostrar indicador de carga mientras esperamos la respuesta
        loaderIndicator.style.display = "block";
        const mensajeUsuario = inputMessage.value;

        // Llamada al helper que usa fetch para comunicarse con la API
        const response = await sendMessageBack("/model/message", mensajeUsuario);

        // Pequeña espera visual para mejorar la UX (opcional)
        await delay(1000);

        // Si la respuesta HTTP es correcta, mostrar la predicción
        if (response.response.ok) {
            showResponse(response.data.prediction);
        }
    } catch (error) {
        console.error("Error al enviar mensaje al backend:", error);
    } finally {
        // Ocultar indicador de carga pase lo que pase
        loaderIndicator.style.display = "none";
    }
});


// Soporte para enviar el formulario con Enter (sin Shift)
inputMessage.addEventListener("keydown", async (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        btnSendMessage.click(); // reutiliza la lógica del botón
    }
});