import { sendMessageBack } from "./utils/api.js";
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

const inputMessage = document.getElementById("inputUser");
const btnSendMessage = document.getElementById("btn-sendMessage");
const loaderIndicator = document.getElementById("loader");

const containerResponse = document.getElementById("containerResponse");

function showResponse(message){
    const p = document.createElement("p");
    p.id = "responseBack";
    p.textContent = message;

    containerResponse.appendChild(p);
}



btnSendMessage.addEventListener("click", async () => {
    try {
        loaderIndicator.style.display = "block";
        const mensajeUsuario = inputMessage.value;
        const response = await sendMessageBack("/model/message", mensajeUsuario);

        
        await delay(1000); // Simula un retraso de 1 segundo

        if (response.response.ok) {
            showResponse(response.data.prediction);
        }
    } catch (error) {
        console.error("Error al enviar mensaje al backend:", error);
    } finally {

        loaderIndicator.style.display = "none";

    }
});

inputMessage.addEventListener("keydown", async (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        btnSendMessage.click(); // reutiliza tu lógica actual del botón
    }
});