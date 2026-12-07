import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { renderApp } from "../test/utils";

function guardarSesionPrueba(rol: string, token = "jwt-test-123") {
  localStorage.setItem(
    "urbanstyle_sesion",
    JSON.stringify({
      nombre: "Usuario Prueba",
      correo: "test@urbanstyle.cl",
      rol,
      token,
    }),
  );
  localStorage.setItem("token", token);
  localStorage.setItem("rol", rol);
}

describe("Panel de Administrador (seguridad y CRUD REST)", () => {
  it("ADM-01: sin sesión redirige fuera de /admin y oculta los botones de gestión", () => {
    renderApp("/admin");
    expect(
      screen.getByRole("heading", { level: 1, name: /Streetwear/i }),
    ).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Panel Admin" })).toBeNull();
  });

  it("ADM-02: usuario sin rol ADMIN es redirigido fuera de /admin y no ve botones de gestión", () => {
    guardarSesionPrueba("USER");
    renderApp("/admin");
    expect(
      screen.getByRole("heading", { level: 1, name: /Streetwear/i }),
    ).toBeTruthy();
    const nav = within(screen.getByRole("navigation"));
    expect(nav.queryByRole("link", { name: "Panel Admin" })).toBeNull();
  });

  it("ADM-03: usuario ADMIN ve el enlace, carga GET /productos, agrega por POST y elimina por DELETE refrescando la lista", async () => {
    guardarSesionPrueba("ADMIN", "token-admin-xyz");

    let listaActual = [
      {
        id: 1,
        nombre: "Polerón Base",
        descripcion: "Algodón",
        precio: 29990,
        stock: 10,
        categoria: { id: 1, nombre: "Polerones" },
      },
    ];

    const fetchSpy = spyOn(window, "fetch").and.callFake(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const metodo = (init?.method || "GET").toUpperCase();
        const headers = (init?.headers || {}) as Record<string, string>;

        if (url.endsWith("/categorias")) {
          return new Response(JSON.stringify([{ id: 1, nombre: "Polerones" }]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }

        expect(headers["Authorization"]).toBe("Bearer token-admin-xyz");

        if (url.endsWith("/productos") && metodo === "GET") {
          return new Response(JSON.stringify(listaActual), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }

        if (url.endsWith("/productos") && metodo === "POST") {
          const body = JSON.parse(String(init?.body || "{}"));
          const nuevo = {
            id: 2,
            nombre: body.nombre,
            descripcion: body.descripcion,
            precio: body.precio,
            stock: body.stock,
            categoria: { id: 1, nombre: "Polerones" },
          };
          listaActual = [...listaActual, nuevo];
          return new Response(JSON.stringify(nuevo), {
            status: 201,
            headers: { "Content-Type": "application/json" },
          });
        }

        if (url.endsWith("/productos/1") && metodo === "DELETE") {
          listaActual = listaActual.filter((p) => p.id !== 1);
          return new Response(null, { status: 204 });
        }

        return new Response(null, { status: 404 });
      },
    );

    renderApp("/admin");

    expect(screen.getByRole("link", { name: "Panel Admin" })).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByText("Polerón Base")).toBeTruthy();
    });

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Gorra Nueva" },
    });
    fireEvent.change(screen.getByLabelText("Descripción"), {
      target: { value: "Gorra urbana negra" },
    });
    fireEvent.change(screen.getByLabelText("Precio (CLP)"), {
      target: { value: "19990" },
    });
    fireEvent.change(screen.getByLabelText("Stock"), {
      target: { value: "5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Agregar producto" }));

    await waitFor(() => {
      expect(screen.getByText("Gorra Nueva")).toBeTruthy();
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Eliminar Polerón Base" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));

    await waitFor(() => {
      expect(screen.queryByText("Polerón Base")).toBeNull();
    });
    expect(fetchSpy).toHaveBeenCalled();
  });
});
