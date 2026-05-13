# MachineLearning-Front

Frontend estático que permite escribir un mensaje y enviar la solicitud al backend de FastAPI para obtener una predicción del modelo.

## Descripción

La aplicación muestra una interfaz simple con un área de texto, un botón para enviar el mensaje y una vista de respuesta. Cuando el usuario envía el texto, el frontend llama al endpoint `POST /model/message` del backend y renderiza la predicción devuelta.

## Estructura

- `index.html`: estructura principal de la interfaz.
- `style.css`: estilos visuales de la página.
- `script.js`: lógica de interacción con el usuario.
- `utils/api.js`: función que realiza la petición HTTP al backend.

## Requisitos

- Un navegador moderno.
- El backend de este proyecto ejecutándose localmente en `http://127.0.0.1:8000`.

## Cómo usarlo

1. Inicia primero el backend.
2. Abre este frontend en el navegador.
3. Escribe un mensaje en el cuadro de texto.
4. Presiona el botón `¿Qué piensa la ia?` o usa `Enter`.
5. Espera la respuesta con la predicción del modelo.

## Cómo abrirlo

Como el proyecto usa módulos ES en `script.js`, es recomendable servirlo desde un servidor local y no abrir el archivo directamente con `file://`.

Opciones comunes:

- Extensión Live Server en VS Code.
- Un servidor estático simple, por ejemplo con `python -m http.server` dentro de la carpeta `MachineLearning-Front`.

Ejemplo con Python:

```bash
python -m http.server 5500
```

Luego abre `http://127.0.0.1:5500`.

## Comunicación con el backend

El frontend envía peticiones a:

```text
http://127.0.0.1:8000/model/message
```

El cuerpo enviado es un JSON con esta forma:

```json
{
  "message": "mi mensaje"
}
```

La respuesta esperada contiene la predicción del modelo.

## Notas

- Si cambias el puerto del backend, actualiza la base URL en `utils/api.js`.
- El frontend muestra un loader mientras espera la respuesta.
- La salida se agrega al contenedor de resultados en la misma vista.