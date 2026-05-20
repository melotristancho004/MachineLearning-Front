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
// Atributos de accesibilidad para la región de respuesta
containerResponse.setAttribute('role', 'region');
containerResponse.setAttribute('aria-live', 'polite');


// Función que renderiza la respuesta del backend en la interfaz
// Mapas para iconos y traducciones de emociones (claves en minúsculas)
const EMOTION_META = {
    miedo: { label: 'Miedo', emoji: '😨' },
    enojo: { label: 'Enojo', emoji: '😠' },
    feliz: { label: 'Feliz', emoji: '😊' },
    triste: { label: 'Triste', emoji: '😢' }
};

function showResponse(content) {
    containerResponse.innerHTML = "";

    const card = document.createElement("div");
    card.id = "responseBack";
    card.className = "response-card";

    // Si se pasa un string simple (error u otro mensaje), renderizarlo como texto resaltado
    if (typeof content === "string") {
        card.innerHTML = `<div class="response-error"><strong>Mensaje:</strong> ${content}</div>`;
        containerResponse.appendChild(card);
        return;
    }

    // Suponemos que 'content' es el objeto de datos devuelto por el backend
    const data = content;
    const prediction = (data.prediction || "-").toString().toLowerCase();
    const meta = EMOTION_META[prediction] || { label: prediction, emoji: '❓' };
    const confidence = Number(data.confidence ?? data.probabilities?.[prediction] ?? 0);
    const threshold = Number(data.threshold ?? 55);
    const isSafe = !!data.safe;

    // Título y emoción dominante
    const titleRow = document.createElement("div");
    titleRow.className = "response-title";
    titleRow.innerHTML = `
        <div class="dominant">
            <div class="label">Emoción dominante</div>
            <div class="emotion-badge">${meta.emoji} ${meta.label}</div>
        </div>
        <div class="summary">
            <div class="label">Certeza</div>
            <div class="confidence-value">${confidence.toFixed(2)}%</div>
        </div>
        <div class="chevron" aria-hidden="true">▾</div>
    `;
    card.appendChild(titleRow);

    // Hacer la tarjeta colapsable: atributos accesibles (listeners añadidos más abajo)
    titleRow.style.cursor = 'pointer';
    titleRow.setAttribute('role', 'button');
    titleRow.setAttribute('tabindex', '0');

    // Contenedor colapsable que agrupa los detalles (barras y lista)
    const details = document.createElement('div');
    details.className = 'response-details';

    // Barra de confianza (inicia a 0, almacenamos target en data-target)
    const confBar = document.createElement("div");
    confBar.className = "progress-wrap";
    const confPercent = Math.max(0, Math.min(100, confidence));
    confBar.innerHTML = `
        <div class="progress">
            <div class="progress-inner" data-target="${confPercent}" style="width: 0%"></div>
        </div>
    `;
    details.appendChild(confBar);

    // Información auxiliar: predicción segura y umbral
    const aux = document.createElement("div");
    aux.className = "response-aux";
    aux.innerHTML = `
        <div><strong>Predicción segura:</strong> ${isSafe ? "Sí" : "No"}</div>
        <div><strong>Umbral:</strong> ${threshold.toFixed(2)}%</div>
    `;
    details.appendChild(aux);

    // Lista de probabilidades con barras (cada barra inicia en 0 y guarda target)
    if (data.probabilities && typeof data.probabilities === 'object') {
        const listWrap = document.createElement('div');
        listWrap.className = 'probabilities';

        const listTitle = document.createElement('div');
        listTitle.className = 'list-title';
        listTitle.textContent = 'Todos los porcentajes:';
        listWrap.appendChild(listTitle);

        const ul = document.createElement('ul');
        ul.className = 'prob-list';

        Object.entries(data.probabilities).forEach(([emotion, prob]) => {
            const li = document.createElement('li');
            li.className = 'prob-item';

            const label = document.createElement('div');
            label.className = 'prob-label';
            const emoKey = String(emotion).toLowerCase();
            const emoMeta = EMOTION_META[emoKey] || { label: emotion, emoji: '' };
            label.textContent = `${emoMeta.emoji} ${emoMeta.label}`;

            const value = document.createElement('div');
            value.className = 'prob-value';
            const probNum = Math.max(0, Math.min(100, Number(prob)));
            value.textContent = `${probNum.toFixed(2)}%`;

            const barWrap = document.createElement('div');
            barWrap.className = 'prob-bar-wrap';
            barWrap.innerHTML = `<div class="prob-bar"><div class="prob-bar-inner" data-target="${probNum}" style="width: 0%"></div></div>`;

            li.appendChild(label);
            li.appendChild(value);
            li.appendChild(barWrap);
            ul.appendChild(li);
        });

        listWrap.appendChild(ul);
        details.appendChild(listWrap);
    }

    card.appendChild(details);

    // Iniciar la tarjeta en estado colapsado
    card.classList.add('collapsed');
    card.style.cursor = 'pointer';
    titleRow.setAttribute('aria-expanded', 'false');
    titleRow.setAttribute('title', 'Expandir detalles');

    // Función para animar las barras según el estado (expandir = true)
    const setBarWidths = (expand) => {
        const inners = card.querySelectorAll('.progress-inner, .prob-bar-inner');
        inners.forEach(el => {
            const target = Number(el.dataset.target) || 0;
            el.style.width = expand ? `${target}%` : '0%';
        });
    };

    // Hacer la tarjeta colapsable: click en cualquier parte del card
    const toggleCollapse = () => {
        const isCollapsed = card.classList.toggle('collapsed');
        // si ahora está colapsada, aria-expanded = false
        titleRow.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
        // actualizar título para soporte nativo del tooltip
        titleRow.setAttribute('title', isCollapsed ? 'Expandir detalles' : 'Contraer detalles');
        // animar barras: si se expande, llenar; si se colapsa, vaciar
        setBarWidths(!isCollapsed);
    };

    // Listener en el card para permitir click en cualquier área
    card.addEventListener('click', (e) => {
        // Permitir click en cualquier parte del card
        toggleCollapse();
    });

    // Soporte para teclado en el titleRow
    titleRow.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleCollapse(); }
    });

    // Pequeña animación de entrada
    card.classList.add('appear');
    containerResponse.appendChild(card);

    // Enfocar el título para mejorar accesibilidad/lectura por teclado
    try { titleRow.focus(); } catch (e) { /* no crítico */ }

    // Si la tarjeta no está colapsada (por si se cambia el comportamiento), aseguramos las barras
    // (aquí iniciamos con collapsed => barras en 0 hasta que el usuario expanda)
}


// Evento principal: al hacer click en el botón se envía el mensaje al backend
btnSendMessage.addEventListener("click", async () => {
    try {
        // Mostrar indicador de carga mientras esperamos la respuesta
        loaderIndicator.style.display = "block";
        loaderIndicator.setAttribute('aria-hidden', 'false');
        containerResponse.innerHTML = "";
        const mensajeUsuario = inputMessage.value;

        // Llamada al helper que usa fetch para comunicarse con la API
        const response = await sendMessageBack("/model/message", mensajeUsuario);

        // Pequeña espera visual para mejorar la UX (opcional)
        await delay(1000);

        // Si la respuesta HTTP es correcta, mostrar la predicción
        if (response.response.ok) {
            const data = response.data;
            // Pasamos el objeto de datos completo a la nueva función de renderizado
            showResponse(data);
        }
    } catch (error) {
        console.error("Error al enviar mensaje al backend:", error);
        showResponse(`<strong>Error:</strong> ${error.message || "No se pudo obtener respuesta del backend."}`);
    } finally {
        // Ocultar indicador de carga pase lo que pase
        loaderIndicator.style.display = "none";
        loaderIndicator.setAttribute('aria-hidden', 'true');
    }
});

// Soporte para enviar el formulario con Enter (sin Shift)
inputMessage.addEventListener("keydown", async (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        btnSendMessage.click(); // reutiliza la lógica del botón
    }
});

// Habilitar/deshabilitar botón según el contenido del textarea
function updateButtonState() {
    const hasText = inputMessage.value && inputMessage.value.trim().length > 0;
    btnSendMessage.disabled = !hasText;
}
inputMessage.addEventListener('input', updateButtonState);
// Inicializar estado del botón
updateButtonState();