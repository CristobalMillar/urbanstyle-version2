# Documentación de APIs REST - UrbanStyle Backend

## 1. Información General

- **Base URL Local / Docker:** `http://localhost:4040/api/v1`
- **Documentación Interactiva (Swagger UI):** `http://localhost:4040/swagger-ui.html`
- **Formato de intercambio:** `application/json` (UTF-8)
- **Autenticación:** Bearer Token JWT (`Authorization: Bearer <token>`)

---

## 2. Credenciales de Prueba Precargadas (`DataInitializer`)

| Rol          | Correo Electrónico       | Contraseña    | Permisos                                                          |
| :----------- | :----------------------- | :------------ | :---------------------------------------------------------------- |
| **ADMIN**    | `admin@urbanstyle.cl`    | `admin123`    | Gestión total de productos, categorías, usuarios y órdenes.       |
| **VENDEDOR** | `vendedor@urbanstyle.cl` | `vendedor123` | Consulta de catálogo, boletas y detalle de órdenes.               |
| **CLIENTE**  | `cliente@urbanstyle.cl`  | `cliente123`  | Consulta de catálogo, creación de órdenes y vista de sus compras. |

---

## 3. Catálogo de Endpoints REST

### 3.1 Autenticación (`/api/v1/auth`)

| Método | Endpoint                | Acceso  | Descripción                                                                  |
| :----- | :---------------------- | :------ | :--------------------------------------------------------------------------- |
| `POST` | `/api/v1/auth/registro` | Público | Registra un nuevo usuario con rol `CLIENTE` y contraseña cifrada con BCrypt. |
| `POST` | `/api/v1/auth/login`    | Público | Valida credenciales y retorna el token JWT junto con nombre, email y rol.    |

**Ejemplo Request (`POST /api/v1/auth/login`):**

```json
{
  "email": "admin@urbanstyle.cl",
  "password": "admin123"
}
```
