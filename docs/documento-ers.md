# Especificación de Requisitos de Software (ERS) - UrbanStyle

## 1. Propósito y Alcance del Sistema

**UrbanStyle** es una plataforma web de comercio electrónico orientada a la venta de vestuario urbano (polerones, poleras, gorras y shorts). El sistema permite a los visitantes explorar el catálogo, registrarse, gestionar un carrito de compras y generar órdenes de compra (boletas), mientras que el personal interno administra el inventario y supervisa las ventas según su rol asignado.

---

## 2. Actores y Roles del Sistema

- **Visitante (No autenticado):** Puede navegar por las vistas públicas, filtrar productos por categoría o búsqueda y visualizar detalles de cada prenda.
- **Cliente (`CLIENTE`):** Usuario registrado que puede iniciar sesión, mantener su carrito de compras, confirmar pedidos (generación de boletas con descuento automático de stock) y consultar su historial de compras.
- **Vendedor (`VENDEDOR`):** Usuario interno con acceso restringido a `/vendedor` para consultar todas las boletas emitidas y el detalle de cada orden.
- **Administrador (`ADMIN`):** Usuario con privilegios totales en `/admin` para crear, actualizar y eliminar productos y categorías, además de visualizar usuarios y boletas.

---

## 3. Requisitos Funcionales (RF)

- **RF-01 Gestión de Catálogo:** El sistema debe listar productos dinámicamente desde la API REST, permitiendo filtrar por categoría y término de búsqueda.
- **RF-02 Carrito de Compras:** El usuario puede agregar productos, modificar cantidades, calcular subtotales/total en CLP y vaciar el carrito.
- **RF-03 Registro e Inicio de Sesión:** El sistema debe permitir el registro de clientes y autenticación segura mediante correo electrónico y contraseña.
- **RF-04 Emisión de Boletas y Control de Stock:** Al confirmar una compra, el backend valida stock disponible, registra la boleta con su detalle y descuenta las unidades del inventario.
- **RF-05 Administración de Inventario:** El rol `ADMIN` puede registrar nuevos productos (con nombre, descripción, precio, stock, categoría e imagen) y eliminar registros existentes.
- **RF-06 Control de Acceso por Roles:** El sistema debe restringir vistas y endpoints según el rol (`CLIENTE`, `VENDEDOR`, `ADMIN`).

---

## 4. Requisitos No Funcionales (RNF)

- **RNF-01 Seguridad:** Contraseñas encriptadas con **BCrypt** y autorización stateless basada en tokens **JWT** con expiración configurada.
- **RNF-02 Usabilidad y Responsividad:** Interfaz adaptable a dispositivos móviles, tablets y escritorio mediante **Bootstrap 5** y validación de formularios en tiempo real.
- **RNF-03 Portabilidad y Despliegue:** Backend contenerizado mediante **Docker** (`docker-compose.yml`) con base de datos **PostgreSQL 16** y compatibilidad dual con **MySQL 8**.
- **RNF-04 Mantenibilidad y Calidad:** Código modular en React + TypeScript con pruebas unitarias automatizadas en **Jasmine y Karma**, y API documentada con **Swagger UI**.
