DMIN o VENDEDOR).

404 Not Found: El recurso solicitado no existe en la base de datos.

---

```markdown
# Documento de APIs e Integración Fullstack - UrbanStyle

## 1. Arquitectura de Integración

La solución sigue una arquitectura cliente-servidor desacoplada basada en servicios RESTful:

- **Capa de Presentación (Frontend):** Aplicación SPA desarrollada en **React + TypeScript** (puerto `5173`), estilizada con **Bootstrap 5** y hojas CSS externas (`style.css`).
- **Capa de Lógica y Seguridad (Backend):** API REST desarrollada en **Spring Boot (Java 17)** (puerto `4040`) con **Spring Security**, validación stateless mediante **JWT** y documentación OpenAPI (**Swagger UI**).
- **Capa de Persistencia (Base de Datos):** Soporte dual configurado mediante variables de entorno: **PostgreSQL 16** en contenedor Docker (`docker-compose.yml`, puerto `5433:5432`) y **MySQL 8** en entorno local XAMPP (`3306`), gestionado por **Spring Data JPA / Hibernate**.

---

## 2. Flujo de Comunicación Frontend ↔ Backend

1. **Cliente HTTP Centralizado (`src/services/api.ts`):** Todas las peticiones desde React pasan por el helper genérico `apiFetch<T>()`, el cual apunta a `http://localhost:4040/api/v1`, establece la cabecera `Content-Type: application/json` e inyecta automáticamente `Authorization: Bearer <token>` leyendo la sesión persistida en `localStorage`.
2. **Control de CORS (`SecurityConfig.java`):** El backend habilita explícitamente los orígenes `http://localhost:5173` y `http://127.0.0.1:5173` para los métodos `GET`, `POST`, `PUT`, `DELETE` y `OPTIONS`.
3. **Mapeo y Resiliencia (`src/data/Producto.ts`):** La función `mapearProductoBackend()` normaliza los objetos recibidos desde Spring Boot (`ProductoBackend`) hacia la interfaz `Producto` utilizada por los componentes React, validando rutas de imágenes locales (`/imagen/...`) y externas (`https://...`).

---

## 3. Seguridad, Persistencia de Sesión y Control de Acceso

- **Cifrado de Contraseñas:** `BCryptPasswordEncoder` asegura que ninguna contraseña se almacene en texto plano en la base de datos.
- **Filtro JWT (`JwtAuthenticationFilter.java`):** Intercepta cada petición HTTP entrante, extrae el token Bearer, valida su firma y vigencia (`JwtService.java`) e inyecta la identidad y autoridad (`ROLE_ADMIN`, `ROLE_VENDEDOR`, `ROLE_CLIENTE`) en el `SecurityContextHolder`.
- **Persistencia ante Recargas (`AuthContext.tsx`):** Al recargar el navegador (`F5`), el contexto restaura el usuario y el token desde `localStorage`, manteniendo la sesión activa sin perder el carrito ni los permisos.
- **Doble Barrera de Autorización:**
  - _Frontend:_ Los componentes guardia `<RutaAdmin>` y `<RutaVendedor>` bloquean la navegación por URL directa (`/admin`, `/vendedor`) redirigiendo a usuarios sin privilegios.
  - _Backend:_ `SecurityConfig` protege los endpoints críticos (`POST/PUT/DELETE /api/v1/productos/**` con `.hasRole("ADMIN")`), rechazando cualquier intento no autorizado con HTTP `403 Forbidden`.

---

## 4. Despliegue Integrado con Docker Compose

Al ejecutar `docker compose up --build` en la raíz del proyecto backend:

1. Se levanta el contenedor `urbanstyle_postgres` (`postgres:16-alpine`) con healthcheck activo (`pg_isready`).
2. Se compila el artefacto JAR mediante construcción multi-etapa (`maven:3.9-eclipse-temurin-17` → `eclipse-temurin:17-jre-alpine`).
3. El contenedor `urbanstyle_backend` arranca en el puerto `4040`, Hibernate genera automáticamente las 5 tablas relacionales (`usuarios`, `categorias`, `productos`, `boletas`, `detalle_boleta`) y `DataInitializer` pobla los usuarios de prueba y el catálogo inicial.
```
