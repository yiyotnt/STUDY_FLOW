(() => {
    const menu = document.querySelector(".menu-panel");
    const entrada = document.querySelector("#abrir-tutoria");
    const vista = document.querySelector("#vista-tutoria");
    const titulo = document.querySelector("#titulo-tutoria");
    const subtitulo = document.querySelector("#subtitulo-tutoria");
    const acciones = document.querySelector("#acciones-tutoria");
    const contenido = document.querySelector("#contenido-tutoria");
    const aviso = document.querySelector("#aviso-tutoria");
    const formato = new Intl.DateTimeFormat("es-PE", {
        weekday: "long", day: "numeric", month: "long"
    });
    const agendaDemo = [{ dias: 1, hora: "15:30" }, { dias: 3, hora: "11:00" }];
    const acuerdos = [
        { titulo: "Preparar un plan de repaso", estado: "Pendiente", detalle: "Organiza tres bloques de 30 minutos y lleva una lista de los temas que necesitas repasar." },
        { titulo: "Practicar derivadas", estado: "En curso", detalle: "Resuelve cinco ejercicios y anota en qué paso tienes dudas para revisarlas en la próxima sesión." }
    ];
    let borrador = { id: "", motivo: "" };

    function clave() {
        const cuenta = sessionStorage.getItem("studyflow:cuenta-estudiante") || "vista-demo";
        return "studyflow:sprint:" + cuenta + ":solicitudes";
    }

    function solicitudes() {
        try {
            const registros = JSON.parse(localStorage.getItem(clave()));
            return Array.isArray(registros) ? registros : [];
        } catch {
            return [];
        }
    }

    function nombreTutor() {
        try {
            return vinculosDemo.vinculoEstudiante()?.tutor.nombre || "Laura Méndez";
        } catch {
            return "Laura Méndez";
        }
    }

    function horarios() {
        return agendaDemo.map(({ dias, hora }) => {
            const fecha = new Date();
            fecha.setDate(fecha.getDate() + dias);
            const dia = [fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate()]
                .map(numero => String(numero).padStart(2, "0")).join("-");
            return { id: dia + "T" + hora, fecha: dia, hora };
        });
    }

    function horarioTexto({ fecha, hora }) {
        const inicio = new Date(fecha + "T" + hora);
        const fin = new Date(inicio.getTime() + 30 * 60 * 1000);
        const horaFin = [fin.getHours(), fin.getMinutes()].map(n => String(n).padStart(2, "0")).join(":");
        return formato.format(inicio) + " · " + hora + "–" + horaFin;
    }

    function elemento(tipo, texto, clase) {
        const nodo = document.createElement(tipo);
        if (texto !== undefined) nodo.textContent = texto;
        if (clase) nodo.className = clase;
        return nodo;
    }

    function boton(texto, ejecutar, esSecundario = false) {
        const control = elemento("button", texto, esSecundario ? "tutoria-secundario" : "");
        control.type = "button";
        control.addEventListener("click", ejecutar);
        return control;
    }

    function pantalla(nombre, descripcion, esError = false) {
        titulo.textContent = nombre;
        subtitulo.textContent = descripcion;
        subtitulo.classList.toggle("tutoria-error", esError);
        acciones.replaceChildren();
        contenido.replaceChildren();
        aviso.textContent = "";
        titulo.focus();
    }

    function tarjeta(...filas) {
        const contenedor = elemento("div", undefined, "card tutoria-tarjeta");
        for (const [etiqueta, texto] of filas) {
            const fila = elemento("div", undefined, "tutoria-fila");
            fila.append(elemento("h2", etiqueta), elemento("p", texto));
            contenedor.append(fila);
        }
        contenido.append(contenedor);
        return contenedor;
    }

    function inicio() {
        pantalla("Tutoría", "Tu tutor académico · " + nombreTutor());
        acciones.append(boton("Solicitar tutoría", () => preparar(true)),
            boton("Mis solicitudes", listar, true), boton("Ver acuerdos", verAcuerdos, true));
        const siguiente = solicitudes()
            .filter(solicitud => solicitud.estado === "Aceptada" && new Date(solicitud.id) >= new Date())
            .sort((a, b) => a.id.localeCompare(b.id))[0];
        tarjeta(["Próxima sesión", siguiente ? horarioTexto(siguiente) + " · Aceptada" : "Aún no tienes sesiones confirmadas."],
            ["Acuerdo pendiente", acuerdos[0].titulo]);
        contenido.append(elemento("p", "Desde Tutoría puedes solicitar una sesión, revisar tus solicitudes y consultar tus compromisos.", "tutoria-nota"));
    }

    function preparar(nueva = false) {
        if (nueva) borrador = { id: "", motivo: "" };
        pantalla("Solicitar tutoría", "Consulta la disponibilidad de " + nombreTutor() + ".");
        const formulario = elemento("form", undefined, "card tutoria-tarjeta");
        const opciones = elemento("fieldset");
        opciones.append(elemento("legend", "Horarios disponibles"));
        const reservados = new Set(solicitudes().map(solicitud => solicitud.id));
        for (const horario of horarios().filter(opcion => !reservados.has(opcion.id))) {
            const radio = elemento("input");
            Object.assign(radio, { type: "radio", name: "horario", value: horario.id, required: true, checked: borrador.id === horario.id });
            const etiqueta = elemento("label", undefined, "tutoria-horario");
            etiqueta.append(radio, " ", horarioTexto(horario));
            opciones.append(etiqueta);
        }
        if (!opciones.querySelector("input")) {
            tarjeta(["Sin horarios disponibles", "Ya solicitaste los horarios de esta agenda de demostración."]);
            acciones.append(boton("Ver mis solicitudes", listar), boton("Cancelar", inicio, true));
            return;
        }
        const etiqueta = elemento("label", "Motivo de la consulta (opcional)");
        etiqueta.htmlFor = "tutoria-motivo";
        const motivo = elemento("textarea");
        Object.assign(motivo, { id: "tutoria-motivo", name: "motivo", rows: 3, maxLength: 200, value: borrador.motivo });
        formulario.id = "form-tutoria-solicitud";
        formulario.append(opciones, etiqueta, motivo);
        contenido.append(formulario);
        const revisar = elemento("button", "Revisar solicitud");
        revisar.type = "submit";
        revisar.setAttribute("form", formulario.id);
        acciones.append(revisar, boton("Cancelar", inicio, true));
        formulario.addEventListener("submit", evento => {
            evento.preventDefault();
            borrador = { id: formulario.elements.horario.value, motivo: motivo.value.trim() };
            revisarSolicitud();
        });
    }

    function revisarSolicitud() {
        const horario = horarios().find(opcion => opcion.id === borrador.id);
        if (!horario) {
            noDisponible();
            return;
        }
        pantalla("Revisar solicitud", "Verifica los datos antes de enviar.");
        acciones.append(boton("Enviar solicitud", enviar), boton("Editar", () => preparar(), true));
        tarjeta(["Tutor", nombreTutor()], ["Fecha y horario", horarioTexto(horario)],
            ["Motivo de la consulta", borrador.motivo || "Sin motivo indicado."]);
    }

    function detalle(solicitud, enviada) {
        pantalla(enviada ? "Solicitud enviada" : "Detalle de solicitud",
            enviada ? "Tu solicitud se registró correctamente." : nombreTutor() + " · " + horarioTexto(solicitud));
        acciones.append(boton("Ver mis solicitudes", listar), boton("Volver a Tutoría", inicio, true));
        tarjeta([solicitud.estado || "Pendiente de confirmación", (solicitud.tutor || nombreTutor()) + " · " + horarioTexto(solicitud)],
            ["Motivo de la consulta", solicitud.motivo || "Sin motivo indicado."]);
    }

    function noDisponible() {
        pantalla("Horario no disponible", "El horario seleccionado ya no está disponible.", true);
        const reservados = new Set(solicitudes().map(solicitud => solicitud.id));
        const alternativas = horarios().filter(horario => !reservados.has(horario.id));
        tarjeta(["Selecciona otro horario", alternativas.map(horarioTexto).join(" / ") || "No quedan horarios disponibles."],
            ["Motivo conservado", borrador.motivo || "Sin motivo indicado."]);
        acciones.append(boton("Revisar nuevo horario", () => preparar()), boton("Cancelar", inicio, true));
    }

    function enviar() {
        const existentes = solicitudes();
        const duplicada = existentes.find(solicitud => solicitud.id === borrador.id);
        if (duplicada) {
            pantalla("Solicitud duplicada", "Ya tienes una solicitud para este horario.", true);
            acciones.append(boton("Ver solicitud existente", () => detalle(duplicada, false)),
                boton("Elegir otro horario", () => preparar(), true));
            tarjeta([duplicada.estado || "Pendiente de confirmación", horarioTexto(duplicada)]);
            return;
        }
        const horario = horarios().find(opcion => opcion.id === borrador.id);
        if (!horario) {
            noDisponible();
            return;
        }
        const solicitud = { ...horario, tutor: nombreTutor(), motivo: borrador.motivo, estado: "Pendiente de confirmación" };
        try {
            localStorage.setItem(clave(), JSON.stringify([...existentes, solicitud]));
        } catch {
            aviso.textContent = "No se pudo guardar la solicitud en este navegador.";
            return;
        }
        borrador = { id: "", motivo: "" };
        detalle(solicitud, true);
    }

    function listar() {
        pantalla("Mis solicitudes", "Consulta el estado de las solicitudes que enviaste.");
        acciones.append(boton("Solicitar tutoría", () => preparar(true)), boton("Volver a Tutoría", inicio, true));
        const lista = solicitudes().slice().reverse();
        if (!lista.length) tarjeta(["Aún no hay solicitudes", "Puedes solicitar una tutoría desde esta sección."]);
        for (const solicitud of lista) {
            const item = tarjeta([solicitud.estado || "Pendiente de confirmación",
                (solicitud.tutor || nombreTutor()) + " · " + horarioTexto(solicitud)]);
            item.append(boton("Ver detalle", () => detalle(solicitud, false), true));
        }
    }

    function verAcuerdos() {
        pantalla("Acuerdos de tutoría", "Consulta tus compromisos y su estado.");
        acciones.append(boton("Volver a Tutoría", inicio, true));
        const lista = elemento("div", undefined, "card tutoria-tarjeta");
        for (const acuerdo of acuerdos) {
            const detalle = elemento("details", undefined, "tutoria-fila");
            detalle.append(elemento("summary", acuerdo.titulo), elemento("p", acuerdo.estado + " · " + acuerdo.detalle));
            lista.append(detalle);
        }
        contenido.append(lista);
    }

    entrada.addEventListener("click", () => {
        for (const selector of [".resumen", ".columns", "#vista-mis-cursos", "#vista-registrar-curso", "#vista-configuracion"]) {
            document.querySelector(selector).hidden = true;
        }
        ocultarPantallasTareas();
        ocultarPantallaCalendarios();
        vista.hidden = false;
        inicio();
    });
    menu.addEventListener("click", evento => {
        const control = evento.target.closest("button");
        if (!control || control === entrada || vista.hidden) return;
        vista.hidden = true;
        if (!["Inicio", "Mis cursos", "Tareas", "Calendarios"].includes(control.dataset.vista)) {
            document.querySelector(".resumen").hidden = false;
            document.querySelector(".columns").hidden = false;
        }
    }, true);
    document.addEventListener("studyflow:actividad", () => { vista.hidden = true; });
})();
