const vinculosDemo = (() => {
    const prefijo = "studyflow:hu13:v2:";
    const permisos = {
        cursos: "Cursos y horarios",
        actividades: "Tareas y evaluaciones",
        progreso: "Progreso académico"
    };
    const vigencia = 7 * 24 * 60 * 60 * 1000;

    function cuenta(perfil) {
        return {
            id: sessionStorage.getItem("studyflow:cuenta-" + perfil) || "demo@example.com",
            nombre: sessionStorage.getItem("studyflow:saludo:" + perfil)
                || (perfil === "tutor" ? "Nicolás Ibanco" : "Estudiante de demostración")
        };
    }

    function leer(clave) {
        return JSON.parse(localStorage.getItem(prefijo + clave));
    }

    function escribir(clave, valor) {
        localStorage.setItem(prefijo + clave, JSON.stringify(valor));
    }

    function registros(tipo) {
        const inicio = prefijo + tipo + ":";
        return Object.keys(localStorage).filter(clave => clave.startsWith(inicio))
            .map(clave => leer(clave.slice(prefijo.length))).filter(Boolean);
    }

    function invitacionVigente(invitacion) {
        return Boolean(invitacion && invitacion.vence > Date.now());
    }

    function buscarCodigo(codigo) {
        return registros("codigo").find(invitacion => invitacion.codigo === codigo && invitacionVigente(invitacion));
    }

    function crearCodigo() {
        const tutor = cuenta("tutor");
        const existentes = new Set(registros("codigo").map(invitacion => invitacion.codigo));
        let codigo;
        do {
            const bytes = crypto.getRandomValues(new Uint8Array(5));
            codigo = "SF-" + Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
        } while (existentes.has(codigo));
        const invitacion = { codigo, tutor, vence: Date.now() + vigencia };
        escribir("codigo:" + tutor.id, invitacion);
        return invitacion;
    }

    function vinculoEstudiante() {
        return leer("estudiante:" + cuenta("estudiante").id);
    }

    function guardarVinculo(invitacion, datos) {
        const estudiante = cuenta("estudiante");
        escribir("estudiante:" + estudiante.id, { estudiante: estudiante.nombre, tutor: invitacion.tutor, datos });
    }

    function desvincular() {
        localStorage.removeItem(prefijo + "estudiante:" + cuenta("estudiante").id);
    }

    return {
        permisos, crearCodigo, buscarCodigo, invitacionVigente, vinculoEstudiante, guardarVinculo, desvincular,
        codigoActual: () => leer("codigo:" + cuenta("tutor").id),
        estudiantes: () => registros("estudiante").filter(vinculo => vinculo.tutor.id === cuenta("tutor").id),
        esCambio: evento => evento.key === null || evento.key.startsWith(prefijo)
    };
})();
