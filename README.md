# UrbanStyle · Tienda React + TypeScript + Bootstrap

Migración de la plantilla HTML/CSS/JS de UrbanStyle a **React 19** (Vite + TypeScript) con
**React Router**, **Bootstrap 5** (diseño responsivo) y pruebas unitarias con **Jasmine + Karma**.

## Requisitos
- Node.js 20 o superior
- Google Chrome instalado (Karma lo abre en modo *headless*)

## Comandos
| Comando | Qué hace |
|---|---|
| `npm install` | Instala dependencias |
| `npm run dev` | Servidor de desarrollo (http://localhost:5173) |
| `npm run build` | Compila TypeScript y genera `dist/` |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Ejecuta todas las pruebas (Jasmine + Karma, una vez) |
| `npm run test:watch` | Pruebas en modo observador |
| `npm run test:coverage` | Pruebas + informe de cobertura en `coverage/index.html` |
| `npm run typecheck:test` | Verifica los tipos de los archivos `.spec` |

## Estructura
```
src/
├── components/   Boton, Contenedor, Tarjeta, TarjetaCuerpo, TarjetaProducto,
│                 CampoFormulario, BarraNavegacion, PiePagina, MenuCarrito (+ .spec)
├── pages/        Inicio, Productos, ProductoDetalle, Checkout, Contacto,
│                 Suscripcion, Blog, Nosotros, NoEncontrado (+ .spec)
├── context/      CarritoContext (Provider + hook) y carritoReducer (lógica pura)
├── hooks/        useFormulario (formularios controlados + validación)
├── utils/        validaciones, formato de precios, filtros
├── data/         Producto, Paginas, Blog
├── test/         Utilidades compartidas de prueba
└── styles/       app.css (solo estilos propios; el resto es Bootstrap)
docs/             Matriz de casos de prueba
```
# UrbanStyle — Tienda E-Commerce Fullstack

Aplicación web Fullstack desarrollada con **React + TypeScript (Vite)** en el frontend, **Java + Spring Boot** en el backend y **MySQL** como base de datos relacional.

---

## Arquitectura y Puertos
* **Base de Datos (MySQL / XAMPP):** Puerto `3306` (`urbanstyle_db`)
* **Administrador BD (phpMyAdmin):** Puerto `80` (`http://localhost/phpmyadmin`)
* **Backend API (Spring Boot):** Puerto `4040` (`http://localhost:4040/api/v1`)
* **Documentación Interactiva (Swagger):** `http://localhost:4040/swagger-ui.html`
* **Frontend Web (React + Vite):** Puerto `5173` (`http://localhost:5173`)

---

## Guía Paso a Paso para Ejecutar el Proyecto

### 1. Arrancar la Base de Datos (MySQL en XAMPP)
1. Abrir **XAMPP Control Panel** e iniciar **Apache** y **MySQL**.
2. Ingresar en el navegador a `http://localhost/phpmyadmin`.
3. Crear una base de datos nueva llamada `urbanstyle_db`.
4. Seleccionar `urbanstyle_db`, ir a la pestaña **Importar**, elegir el archivo `backup.sql` (ubicado en la carpeta `backend`) y presionar **Importar**.
5. Verificar que se hayan creado las 5 tablas: `usuarios`, `categorias`, `productos`, `boletas` y `detalle_boleta`.

### 2. Arrancar el Backend (Spring Boot — Puerto `4040`)
1. Abrir una terminal en la carpeta `backend` del repositorio `backendurbanstyle`.
2. Verificar en `src/main/resources/application.properties` que las credenciales coincidan con MySQL local (`spring.datasource.username=root` y `spring.datasource.password=` vacío por defecto en XAMPP).
3. Ejecutar el servidor:
   * **Windows:** `mvnw spring-boot:run`
4. Esperar a que la consola indique que Tomcat inició en el puerto `4040`.

### 3. Verificar Resultados y Seguridad en Swagger
1. Abrir `http://localhost:4040/swagger-ui.html` en el navegador.
2. **Probar catálogo público:** Desplegar `GET /api/v1/productos`, hacer clic en **Try it out** -> **Execute** y comprobar que responde código `200` con el listado JSON de productos desde MySQL.
3. **Probar autenticación JWT:** Desplegar `POST /api/v1/auth/login`, hacer clic en **Try it out**, ingresar `{"email": "admin@urbanstyle.cl", "password": "admin123"}` y ejecutar para copiar el `token` devuelto.
4. Hacer clic en el botón superior **Authorize**, pegar el token JWT y confirmar. Desde ese momento se pueden probar endpoints protegidos como `GET /api/v1/boletas` o `POST /api/v1/productos`.

### 4. Arrancar el Frontend (React + Vite — Puerto `5173`)
1. Abrir una terminal en la carpeta raíz del repositorio `urbanstyle-version2`.
2. Instalar dependencias (solo la primera vez):
   ```bash
   npm install
