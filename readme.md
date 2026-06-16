# Mapa Interactivo UTEM

Este es el motor de accesibilidad y mapa interactivo para los campus. 

## ⚙️ Requisitos y Configuración Inicial

Para que el mapa renderice correctamente en tu navegador local, es estrictamente necesario configurar una clave de acceso (API Key) gratuita de Mapbox. Por motivos de seguridad, la clave no está incluida en este repositorio.

### Pasos para obtener tu clave de Mapbox:
1. Crea una cuenta gratuita en [Mapbox](https://account.mapbox.com/auth/signup/).
2. Una vez que inicies sesión, ve a tu cuenta o "Dashboard".
3. Desplázate hasta la sección inferior llamada **"Access Tokens"**.
4. Copia tu token público por defecto (*Default public token*). Este siempre empieza con las letras `pk.`.

### ¿Dónde colocar la clave en el código?
Una vez que tengas tu token copiado, debes ir al código fuente de este proyecto:

1. Abre el archivo `script.js`.
2. En la **línea 2**, reemplaza las comillas vacías con tu token. 

Debería verse así:
```javascript
// 1. TU API KEY
mapboxgl.accessToken = 'pk.tu_clave_super_larga_aqui';