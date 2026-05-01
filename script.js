import { sendMessageBack } from "./utils/api.js";
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

const inputMessage = document.getElementById("inputUser");
const btnSendMessage = document.getElementById("btn-sendMessage");
const responseContainer = document.getElementById("responseBack");
const loaderIndicator = document.getElementById("loader");




btnSendMessage.addEventListener("click", async () => {
    try {
        loaderIndicator.style.display = "block";
        const mensajeUsuario = inputMessage.value;
        const response = await sendMessageBack("/model/message", mensajeUsuario);

        
        await delay(1000); // Simula un retraso de 1 segundo

        if (response.response.ok) {

            responseContainer.textContent = response.data.prediction;

        }
    } catch (error) {
        console.error("Error al enviar mensaje al backend:", error);
    } finally {

        loaderIndicator.style.display = "none";

    }
});