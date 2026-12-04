(() => {
    const menu = document.querySelector(".menu-panel");
    const botonConfig = document.querySelector("#abrir-configuracion");
    const esEstudiante = document.body.dataset.perfil === "estudiante";

    function marcar(boton) {
        for (const opcion of menu.querySelectorAll("button")) opcion.removeAttribute("aria-current");
        boton.setAttribute("aria-current", "page");
    }

    menu.addEventListener("click", evento => {
        const boton = evento.target.closest("button");
        if (boton) marcar(boton);
    }, true);

    function fechaLarga(timestamp) {
        return new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short" })
            .format(timestamp);
    }

    if (!esEstudiante) {
        const inicio = document.querySelector("#tutor-inicio");
        const config = document.querySelector("#configuracion-tutor-vista");
        const estudiantes = document.querySelector("#tutor-estudiantes-vista");
        const botonInicio = menu.querySelector('[data-vista="Inicio"]');
        const botonEstudiantes = menu.querySelector("[data-estudiantes-vinculados]");
        const salidaCodigo = document.querySelector("#codigo-tutor-activo");
        const lista = document.querySelector("#estudiantes-vinculados");

        function mostrar(vista, boton) {
            for (const panel of [inicio, config, estudiantes]) panel.hidden = panel !== vista;
            marcar(boton);
            vista.querySelector("[tabindex='-1']")?.focus();
        }

        function pintarCodigo() {
            const invitacion = vinculosDemo.codigoActual();
            salidaCodigo.textContent = vinculosDemo.invitacionVigente(invitacion)
                ? invitacion.codigo + " · Vence el " + fechaLarga(invitacion.vence)
                : "Aún no tienes un código vigente.";
        }

        function pintarEstudiantes() {
            lista.replaceChildren();
            for (const vinculo of vinculosDemo.estudiantes()) {
                const ficha = document.createElement("details");
                ficha.className = "fila vinculo-ficha";
                const nombre = document.createElement("summary");
                nombre.textContent = vinculo.estudiante;
                ficha.append(nombre);
                const autorizados = Object.entries(vinculo.datos);
                if (!autorizados.length) {
                    const sinDatos = document.createElement("p");
                    sinDatos.textContent = "El estudiante todavía no ha autorizado datos académicos.";
                    ficha.append(sinDatos);
                }
                for (const [categoria, informacion] of autorizados) {
                    const titulo = document.createElement("h3");
                    titulo.textContent = vinculosDemo.permisos[categoria];
                    const datos = document.createElement("ul");
                    for (const linea of informacion) {
                        const elemento = document.createElement("li");
                        elemento.textContent = linea;
                        datos.append(elemento);
                    }
                    ficha.append(titulo, datos);
                }
                lista.append(ficha);
            }
            if (!lista.childElementCount) lista.textContent = "Todavía no hay estudiantes vinculados.";
        }

        botonInicio.addEventListener("click", () => mostrar(inicio, botonInicio), true);
        botonConfig.addEventListener("click", () => {
            mostrar(config, botonConfig);
            pintarCodigo();
        });
        for (const boton of document.querySelectorAll("[data-estudiantes-vinculados]")) {
            boton.addEventListener("click", () => {
                mostrar(estudiantes, botonEstudiantes);
                pintarEstudiantes();
            });
        }
        document.querySelector("#generar-codigo-tutor").addEventListener("click", () => {
            const aviso = document.querySelector("#aviso-codigo-tutor");
            try {
                vinculosDemo.crearCodigo();
                pintarCodigo();
                aviso.textContent = "Código de invitación generado.";
            } catch {
                aviso.textContent = "No se pudo guardar el código en este navegador.";
            }
        });
        window.addEventListener("storage", evento => {
            if (vinculosDemo.esCambio(evento)) {
                if (!estudiantes.hidden) pintarEstudiantes();
                if (!config.hidden) pintarCodigo();
            }
        });
        return;
    }

    const config = document.querySelector("#vista-configuracion");
    const buscar = config.querySelector("#buscar-tutor");
    const permisos = config.querySelector("#permisos-tutor");
    const codigo = buscar.elements.codigo;
    const nombreTutor = config.querySelector("#nombre-tutor-vinculado");
    const estado = config.querySelector("#estado-vinculacion");
    const error = config.querySelector("#error-codigo-tutor");
    const aviso = config.querySelector("#aviso-vinculacion");
    const quitar = config.querySelector("#desvincular-tutor");
    const confirmar = permisos.querySelector('button[type="submit"]');
    const cancelar = config.querySelector("#cancelar-vinculacion");
    const resumen = config.querySelector("#resumen-permisos-tutor");
    const opciones = [...permisos.querySelectorAll('input[type="checkbox"]')];
    let revisado = null;

    function pintar() {
        const vinculo = vinculosDemo.vinculoEstudiante();
        revisado = null;
        buscar.reset();
        permisos.reset();
        codigo.removeAttribute("aria-invalid");
        error.textContent = "";
        buscar.hidden = Boolean(vinculo);
        permisos.hidden = !vinculo;
        quitar.hidden = !vinculo;
        cancelar.hidden = true;
        resumen.hidden = !vinculo;
        resumen.textContent = vinculo ? "Datos autorizados · "
            + (Object.keys(vinculo.datos).map(categoria => vinculosDemo.permisos[categoria]).join(", ") || "Ninguno") : "";
        estado.textContent = vinculo ? "Tutor vinculado" : "Sin tutor vinculado";
        nombreTutor.textContent = vinculo?.tutor.nombre || "";
        confirmar.textContent = vinculo ? "Guardar permisos" : "Aceptar vinculación";
        for (const opcion of opciones) opcion.checked = Boolean(vinculo && Object.hasOwn(vinculo.datos, opcion.value));
    }

    function codigoInvalido() {
        revisado = null;
        codigo.setAttribute("aria-invalid", "true");
        error.textContent = "El código es inválido o ha vencido";
        permisos.hidden = true;
        codigo.focus();
    }

    function datosAutorizados() {
        const autorizados = new FormData(permisos).getAll("permiso");
        const datos = {};
        const actividades = window.studyFlowActividades();
        if (autorizados.includes("cursos")) {
            datos.cursos = window.studyFlowCursos
                ? window.studyFlowCursos().map(curso => curso.nombre + " · " + curso.inicio + "–" + curso.fin)
                : Array.from(document.querySelectorAll(".sf-cursos-grid .sf-curso"), curso =>
                    curso.querySelector("h2").textContent + " · " + curso.querySelector("p").textContent);
        }
        if (autorizados.includes("actividades")) {
            datos.actividades = actividades.map(actividad =>
                [actividad.tipo, actividad.titulo, actividad.curso, actividad.fecha, actividad.completada ? "Completada" : "Pendiente"].join(" · "));
            if (!datos.actividades.length) datos.actividades.push("Sin actividades registradas.");
        }
        if (autorizados.includes("progreso")) {
            datos.progreso = [actividades.filter(actividad => actividad.completada).length
                + " de " + actividades.length + " actividades completadas."];
        }
        return datos;
    }

    botonConfig.addEventListener("click", () => {
        for (const selector of [".resumen", ".columns", "#vista-mis-cursos", "#vista-registrar-curso"]) {
            document.querySelector(selector).hidden = true;
        }
        ocultarPantallasTareas();
        ocultarPantallaCalendarios();
        config.hidden = false;
        aviso.textContent = "";
        pintar();
        config.querySelector("h1").focus();
    });

    menu.addEventListener("click", evento => {
        const boton = evento.target.closest("button");
        if (boton && boton !== botonConfig && !config.hidden) {
            config.hidden = true;
            if (!["Inicio", "Mis cursos", "Tareas", "Calendarios"].includes(boton.dataset.vista)) {
                document.querySelector(".resumen").hidden = false;
                document.querySelector(".columns").hidden = false;
            }
        }
    }, true);
    document.addEventListener("studyflow:actividad", () => { config.hidden = true; });

    codigo.addEventListener("input", () => {
        revisado = null;
        permisos.hidden = true;
        codigo.removeAttribute("aria-invalid");
        error.textContent = "";
        aviso.textContent = "";
    });

    buscar.addEventListener("submit", evento => {
        evento.preventDefault();
        revisado = vinculosDemo.buscarCodigo(codigo.value.trim().toUpperCase());
        if (!revisado) {
            codigoInvalido();
            return;
        }
        permisos.reset();
        permisos.hidden = false;
        cancelar.hidden = false;
        nombreTutor.textContent = revisado.tutor.nombre;
        nombreTutor.focus();
    });

    cancelar.addEventListener("click", () => { pintar(); codigo.focus(); });

    permisos.addEventListener("submit", evento => {
        evento.preventDefault();
        try {
            const actual = vinculosDemo.vinculoEstudiante();
            const invitacion = actual || (revisado && vinculosDemo.buscarCodigo(revisado.codigo));
            if (!invitacion) {
                codigoInvalido();
                return;
            }
            vinculosDemo.guardarVinculo(invitacion, datosAutorizados());
            pintar();
            aviso.textContent = actual ? "Permisos actualizados." : "Vinculación aceptada.";
            nombreTutor.focus();
        } catch {
            aviso.textContent = "No se pudo guardar la vinculación en este navegador.";
        }
    });
    quitar.addEventListener("click", () => {
        try {
            vinculosDemo.desvincular();
            pintar();
            aviso.textContent = "Tutor desvinculado. Se retiró el acceso a tus datos.";
            codigo.focus();
        } catch {
            aviso.textContent = "No se pudo quitar la vinculación en este navegador.";
        }
    });
})();
