# ⛅ WeatherApp Pro

![Angular](https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-B7178C?style=for-the-badge&logo=reactivex&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-563D7C?style=for-the-badge&logo=bootstrap&logoColor=white)

WeatherApp Pro es un *dashboard* meteorológico de alto rendimiento desarrollado como una Single Page Application (SPA). Permite a los usuarios consultar datos climáticos en tiempo real de múltiples ciudades simultáneamente, ofreciendo una experiencia de usuario fluida y reactiva mediante el consumo de APIs externas.

## ✨ Características Principales

* **🌍 Búsqueda Multiciudad:** Consulta y compara el clima de múltiples ubicaciones en paralelo utilizando programación reactiva.
* **📊 Métricas Detalladas:** Visualización de temperatura, humedad, velocidad del viento y gráficas de pronóstico.
* **⚡ Arquitectura Reactiva:** Gestión eficiente de flujos de datos asíncronos mediante RxJS (`forkJoin`, `switchMap`).
* **🛡️ Manejo Resiliente de Errores:** Intercepción de fallos de red o límites de API, mostrando estados controlados y amigables en la interfaz.
* **🔒 Seguridad de Entorno:** Gestión de API Keys mediante variables de entorno (`environment.ts`).

## 🛠️ Stack Tecnológico

* **Framework:** Angular 
* **Lenguaje:** TypeScript
* **Programación Reactiva:** RxJS
* **Estilos:** HTML5, SCSS, Bootstrap
* **API Externa:** [Open-Meteo API](https://open-meteo.com/) / Geocoding API

## 🚀 Instalación y Configuración Local

Sigue estos pasos para desplegar el proyecto en tu entorno de desarrollo local:

### 1. Requisitos Previos
Asegúrate de tener instalados:
* [Node.js](https://nodejs.org/) (versión recomendada LTS)
* [Angular CLI](https://angular.io/cli) (`npm install -g @angular/cli`)

### 2. Clonar el Repositorio
```bash
git clone [https://github.com/TU_USUARIO/weather-app-pro.git](https://github.com/TU_USUARIO/weather-app-pro.git)
cd weather-app-pro
3. Instalar Dependencias
Bash
npm install
4. Configurar Variables de Entorno
Crea o modifica los archivos de entorno en la ruta src/environments/. Necesitarás configurar los endpoints y llaves de la API (si aplica).

Ejemplo de environment.ts:

TypeScript
export const environment = {
  production: false,
  weatherApiUrl: '[https://api.open-meteo.com/v1/forecast](https://api.open-meteo.com/v1/forecast)',
  geocodingApiUrl: '[https://geocoding-api.open-meteo.com/v1/search](https://geocoding-api.open-meteo.com/v1/search)'
};
5. Desplegar Servidor de Desarrollo
Bash
ng serve
Abre tu navegador y navega a http://localhost:4200/. La aplicación se recargará automáticamente si realizas cambios en el código fuente.

🧠 Arquitectura y Patrones Implementados
Este proyecto fue estructurado siguiendo principios Clean Code y modularidad, inspirado en arquitecturas sólidas empresariales:

Servicios (Services): Aislamiento estricto de la lógica de negocio y llamadas HTTP en capas de servicios inyectables.

Manejo de Suscripciones: Uso de la tubería async y buenas prácticas de "unsubscribe" para prevenir fugas de memoria (Memory Leaks).

Tipado Estricto: Interfaces y Modelos bien definidos para garantizar la integridad de las respuestas JSON del servidor.

🤖 Desarrollo Asistido por IA
Este proyecto integra Inteligencia Artificial como Pair Programmer durante su ciclo de vida, utilizada estratégicamente para:

Optimizar la resolución de condiciones de carrera en peticiones HTTP concurrentes (RxJS).

Refactorizar estructuras de código para cumplir con estándares de tipado estricto.

Estructurar el manejo global de excepciones en el lado del cliente.

📄 Licencia
Este proyecto es de código abierto y está disponible bajo la licencia MIT.
