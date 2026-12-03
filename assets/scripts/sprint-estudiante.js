(() => {
    const dialogo = document.querySelector("#sprint-dialogo");
    const cuerpo = document.querySelector("#sprint-contenido");
    const titulo = document.querySelector("#sprint-titulo");
    const aviso = document.querySelector("#sprint-aviso");
    const recordatorios = document.querySelector("#recordatorios-estudiante");
    const tutor = "Nicolás Ibanco";
    const fechaLarga = new Intl.DateTimeFormat("es-PE", {
        weekday: "short", day: "numeric", month: "short"
    });
    const materiales = [
        { id: "derivadas", curso: "Cálculo I", titulo: "Reglas de derivación", nota: "Aplica la regla de la potencia, el producto y la cadena. Practica derivando (2x + 1)³ y verifica el resultado paso a paso." },
        { id: "limites", curso: "Cálculo I", titulo: "Repaso de límites", nota: "Empieza con sustitución directa. Si obtienes 0/0, intenta factorizar y simplificar antes de evaluar el límite." },
        { id: "arreglos", curso: "Programación I", titulo: "Guía de arreglos", nota: "Recorre un arreglo con un índice desde cero hasta su longitud menos uno. Practica calculando el máximo y el promedio." },
        { id: "pruebas", curso: "Programación I", titulo: "Casos de prueba", nota: "Prueba un arreglo vacío, uno de un elemento y uno con valores repetidos. Documenta el resultado esperado de cada caso." },
        { id: "ensayo", curso: "Comunicación", titulo: "Estructura del ensayo", nota: "Redacta una tesis específica, desarrolla una idea por párrafo y termina retomando el argumento central." },
        { id: "normalizacion", curso: "Base de Datos", titulo: "Normalización de tablas", nota: "Identifica claves y dependencias funcionales. Separa los atributos que dependen de una parte de la clave o de otros atributos no clave." }
    ];
    const acuerdos = [
        { titulo: "Practicar derivadas antes de la próxima sesión", curso: "Cálculo I", detalle: "Resuelve cinco ejercicios de la guía. Anota en qué paso tienes dudas y lleva tus procedimientos a la tutoría.", estado: "Pendiente" },
        { titulo: "Preparar un plan de estudio semanal", curso: "Organización académica", detalle: "Separa tres bloques de 30 minutos en tu calendario y reserva uno para repasar los temas que te resultaron más difíciles.", estado: "En curso" }
    ];
    const tutoriales = [
        { titulo: "Registra una actividad", pasos: ["Abre Tareas desde el menú del panel.", "Elige Nueva actividad y selecciona Tarea o Evaluación.", "Completa el curso, el título, la fecha y la hora de entrega. Guarda la actividad."] },
        { titulo: "Organiza una sesión de estudio", pasos: ["Abre Calendarios.", "Selecciona Programar sesión y elige curso, fecha, hora y duración.", "Revisa si hay cruces de horario antes de confirmar."] },
        { titulo: "Conecta con tu tutor", pasos: ["Abre Tutoría e introduce el código de invitación de tu tutor.", "Verifica el nombre y marca los datos que quieras compartir.", "Pulsa Vincular tutor. Puedes cambiar los permisos desde Tutoría."] }
    ];

    function cuenta() {
        try {
            return sessionStorage.getItem("studyflow:cuenta-estudiante") || "vista-demo";
        } catch {
            return "vista-demo";
        }
    }

    function leer(nombre, inicial) {
        try {
            return JSON.parse(localStorage.getItem("studyflow:sprint:" + cuenta() + ":" + nombre)) ?? inicial;
        } catch {
            return inicial;
        }
    }

    function guardar(nombre, valor) {
        try {
            localStorage.setItem("studyflow:sprint:" + cuenta() + ":" + nombre, JSON.stringify(valor));
            return true;
        } catch {
            aviso.textContent = "No se pudo guardar el cambio en este navegador.";
            return false;
        }
    }

    function crear(etiqueta, texto, clase) {
        const nodo = document.createElement(etiqueta);
        if (texto !== undefined) nodo.textContent = texto;
        if (clase) nodo.className = clase;
        return nodo;
    }

    function boton(texto, accion, secundario = false) {
        const control = crear("button", texto, secundario ? "vinculo-secundario" : "");
        control.type = "button";
        control.addEventListener("click", accion);
        return control;
    }

    function fechaLocal(dias) {
        const fecha = new Date();
        fecha.setDate(fecha.getDate() + dias);
        return [fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate()]
            .map(numero => String(numero).padStart(2, "0")).join("-");
    }

    function momento(entrada) {
        return new Date(entrada.fecha + "T" + (entrada.hora || "23:59"));
    }

    function cuando(entrada) {
        return fechaLarga.format(momento(entrada)) + " · " + (entrada.hora || "23:59");
    }

    function actividades() {
        return window.studyFlowActividades();
    }

    function abrirActividad(id) {
        if (dialogo.open) dialogo.close();
        const notificaciones = document.querySelector("#notificaciones");
        if (notificaciones.open) notificaciones.close();
        document.dispatchEvent(new CustomEvent("studyflow:actividad", { detail: id }));
    }

    function abrirVista(nombre, renderizar) {
        titulo.textContent = nombre;
        cuerpo.replaceChildren();
        aviso.textContent = "";
        renderizar();
        if (!dialogo.open) dialogo.showModal();
        titulo.focus();
    }

    function fila(tituloFila, detalle) {
        const item = crear("article", undefined, "sf-sprint-fila");
        item.append(crear("strong", tituloFila), crear("p", detalle));
        return item;
    }

    function solicitudes() {
        abrirVista("Solicitar tutoría", () => {
            cuerpo.append(crear("p", "Horarios de demostración de " + tutor + " · hora local."));
            const horarios = [{ fecha: fechaLocal(1), hora: "15:00" }, { fecha: fechaLocal(2), hora: "11:30" }, { fecha: fechaLocal(4), hora: "17:00" }];
            const enviadas = leer("solicitudes", []);
            const formulario = crear("form");
            formulario.innerHTML = '<label for="horario-tutoria">Horario disponible</label><select id="horario-tutoria" name="horario" required><option value="">Elige un horario</option></select><label for="motivo-tutoria">Motivo (opcional)</label><textarea id="motivo-tutoria" name="motivo" rows="3" maxlength="200"></textarea><button type="submit">Enviar solicitud</button>';
            const selector = formulario.elements.horario;
            for (const horario of horarios) {
                const id = horario.fecha + "T" + horario.hora;
                if (!enviadas.some(solicitud => solicitud.id === id)) {
                    selector.add(new Option(cuando(horario), id));
                }
            }
            if (selector.options.length > 1) cuerpo.append(formulario);
            else cuerpo.append(crear("p", "Ya solicitaste todos los horarios de esta demostración."));
            for (const enviada of enviadas.filter(entrada => momento(entrada) >= new Date())) {
                cuerpo.append(fila("Solicitud enviada", cuando(enviada) + " · Pendiente de confirmación"));
            }
            formulario.addEventListener("submit", evento => {
                evento.preventDefault();
                const id = selector.value;
                const [fecha, hora] = id.split("T");
                const actualizadas = leer("solicitudes", []);
                const disponible = horarios.some(horario => id === horario.fecha + "T" + horario.hora);
                if (!disponible || actualizadas.some(solicitud => solicitud.id === id) || momento({ fecha, hora }) <= new Date()) {
                    aviso.textContent = "El horario ya no está disponible. Vuelve a seleccionar.";
                    return;
                }
                if (guardar("solicitudes", [...actualizadas, { id, fecha, hora, motivo: formulario.elements.motivo.value.trim() }])) {
                    solicitudes();
                    aviso.textContent = "Solicitud enviada. Tu tutoría está pendiente de confirmación.";
                }
            });
        });
    }

    function verAcuerdos() {
        abrirVista("Acuerdos de tutoría", () => {
            cuerpo.append(crear("p", "Compromisos de demostración acordados con " + tutor + "."));
            for (const acuerdo of acuerdos) {
                const detalle = crear("details", undefined, "sf-sprint-fila");
                detalle.append(crear("summary", acuerdo.titulo), crear("p", acuerdo.curso + " · " + acuerdo.estado), crear("p", acuerdo.detalle));
                cuerpo.append(detalle);
            }
        });
    }

    function mensajes() {
        abrirVista("Mensajes con tu tutor", () => {
            cuerpo.append(crear("p", "Conversación de demostración con " + tutor + "."));
            const historial = crear("div", undefined, "sf-sprint-chat");
            historial.setAttribute("role", "log");
            historial.setAttribute("aria-label", "Conversación");
            const mensajesGuardados = leer("mensajes", []);
            for (const mensaje of mensajesGuardados) {
                historial.append(fila("Tú", mensaje.texto), fila(tutor + " · Respuesta simulada", mensaje.respuesta));
            }
            if (mensajesGuardados.length === 0) historial.append(crear("p", "Todavía no hay mensajes."));
            const formulario = crear("form");
            formulario.innerHTML = '<label for="mensaje-tutor">Tu mensaje</label><textarea id="mensaje-tutor" name="mensaje" rows="3" maxlength="500" required></textarea><button type="submit">Enviar mensaje</button>';
            cuerpo.append(historial, formulario);
            historial.scrollTop = historial.scrollHeight;
            formulario.addEventListener("submit", evento => {
                evento.preventDefault();
                const texto = formulario.elements.mensaje.value.trim();
                if (!texto) {
                    aviso.textContent = "Escribe un mensaje antes de enviarlo.";
                    return;
                }
                const respuesta = "Recibí tu mensaje. Anota tus dudas y podremos revisarlas en la próxima tutoría.";
                if (guardar("mensajes", [...leer("mensajes", []), { texto, respuesta }])) {
                    mensajes();
                    aviso.textContent = "Mensaje enviado. Ya puedes leer la respuesta simulada.";
                    cuerpo.querySelector("textarea").focus();
                }
            });
        });
    }

    function fichaMaterial(material) {
        const ficha = crear("details", undefined, "sf-sprint-fila");
        ficha.append(crear("summary", material.titulo), crear("p", material.nota));
        return ficha;
    }

    function recursos() {
        abrirVista("Materiales de estudio", () => {
            for (const curso of [...new Set(materiales.map(material => material.curso))].sort()) {
                const seccion = crear("section");
                seccion.append(crear("h3", curso));
                for (const material of materiales.filter(entrada => entrada.curso === curso)) {
                    seccion.append(fichaMaterial(material));
                }
                cuerpo.append(seccion);
            }
        });
    }

    function vincularMateriales() {
        const id = document.querySelector("#sf-detalle-tarea").dataset.actividad;
        const actividad = actividades().find(entrada => entrada.id === id);
        if (!actividad) return;
        abrirVista("Materiales de la actividad", () => {
            cuerpo.append(crear("p", actividad.titulo + " · " + actividad.curso));
            const disponibles = materiales.filter(entrada => entrada.curso === actividad.curso);
            if (!disponibles.length) {
                cuerpo.append(crear("p", "Aún no hay materiales de demostración para este curso."));
                return;
            }
            const existentes = leer("materiales", {})[id] || [];
            const formulario = crear("form");
            for (const material of disponibles) {
                const opcion = crear("input");
                opcion.type = "checkbox";
                opcion.name = "material";
                opcion.value = material.id;
                opcion.checked = existentes.includes(material.id);
                const etiqueta = crear("label", undefined, "sf-sprint-opcion");
                etiqueta.append(opcion, material.titulo);
                formulario.append(etiqueta, fichaMaterial(material));
            }
            formulario.append(crear("button", "Guardar materiales"));
            cuerpo.append(formulario);
            formulario.addEventListener("submit", evento => {
                evento.preventDefault();
                const vinculos = { ...leer("materiales", {}), [id]: new FormData(formulario).getAll("material") };
                if (guardar("materiales", vinculos)) aviso.textContent = "Materiales de la actividad actualizados.";
            });
        });
    }

    function tutorial() {
        let indice = 0;
        function pintar() {
            abrirVista("Guía paso a paso", () => {
                const guia = tutoriales[indice];
                const selector = crear("select");
                selector.setAttribute("aria-label", "Elegir tutorial");
                tutoriales.forEach((entrada, posicion) => selector.add(new Option(entrada.titulo, posicion)));
                selector.value = String(indice);
                selector.addEventListener("change", () => {
                    indice = Number(selector.value);
                    pintar();
                    cuerpo.querySelector("select").focus();
                });
                const pasos = crear("ol");
                for (const paso of guia.pasos) pasos.append(crear("li", paso));
                cuerpo.append(selector, pasos);
            });
        }
        pintar();
    }

    function configurarSilencio() {
        abrirVista("Horario de silencio", () => {
            cuerpo.append(crear("p", "Pausa los avisos en la campana durante el horario que elijas."));
            const formulario = crear("form");
            formulario.innerHTML = '<label class="sf-sprint-opcion"><input name="activo" type="checkbox"> Activar horario de silencio</label><div class="sf-sprint-horario"><label>Desde<input name="inicio" type="time" required></label><label>Hasta<input name="fin" type="time" required></label></div><button type="submit">Guardar horario</button>';
            const actual = leer("silencio", { activo: false, inicio: "22:00", fin: "07:00" });
            const { activo, inicio, fin } = formulario.elements;
            activo.checked = actual.activo;
            inicio.value = actual.inicio;
            fin.value = actual.fin;
            function actualizarCampos() {
                inicio.disabled = fin.disabled = !activo.checked;
            }
            activo.addEventListener("change", actualizarCampos);
            actualizarCampos();
            cuerpo.append(formulario);
            formulario.addEventListener("submit", evento => {
                evento.preventDefault();
                if (activo.checked && inicio.value === fin.value) {
                    aviso.textContent = "Elige una hora de inicio y una de fin diferentes.";
                    return;
                }
                if (guardar("silencio", { activo: activo.checked, inicio: inicio.value, fin: fin.value })) {
                    aviso.textContent = activo.checked ? "Horario de silencio guardado." : "Horario de silencio desactivado.";
                }
            });
        });
    }

    function enSilencio(ahora) {
        const horario = leer("silencio", null);
        if (!horario?.activo) return false;
        const hora = [ahora.getHours(), ahora.getMinutes()].map(numero => String(numero).padStart(2, "0")).join(":");
        return horario.inicio < horario.fin
            ? hora >= horario.inicio && hora < horario.fin
            : hora >= horario.inicio || hora < horario.fin;
    }

    function mostrarRecordatorios() {
        recordatorios.replaceChildren();
        const ahora = new Date();
        if (enSilencio(ahora)) {
            recordatorios.append(crear("p", "El horario de silencio está activo. Puedes consultar tus compromisos en Tareas o Calendarios."));
            return;
        }
        const proximos = actividades().filter(actividad => !actividad.completada)
            .map(actividad => ({ ...actividad, esActividad: true }));
        proximos.push(...window.studyFlowSesiones().map(sesion => ({
            ...sesion, tipo: "Sesión", titulo: sesion.actividad
        })));
        const limite = new Date(ahora);
        limite.setDate(limite.getDate() + 7);
        const ordenar = entradas => entradas.filter(entrada => momento(entrada) >= ahora && momento(entrada) <= limite)
            .sort((a, b) => momento(a) - momento(b));
        const entradas = ordenar(proximos);
        if (!entradas.length) {
            recordatorios.append(crear("p", "No tienes compromisos próximos en los siguientes siete días."));
            recordatorios.append(crear("h3", "Ejemplos de recordatorios"));
            for (const entrada of ordenar([
                { titulo: "Práctica de derivadas", fecha: fechaLocal(1), hora: "18:00", tipo: "Tarea" },
                { titulo: "Control de lectura", fecha: fechaLocal(2), hora: "15:00", tipo: "Evaluación" },
                { titulo: "Repaso de programación", fecha: fechaLocal(3), hora: "16:00", tipo: "Sesión" }
            ])) {
                recordatorios.append(fila(entrada.tipo + " · " + entrada.titulo, cuando(entrada)));
            }
            return;
        }
        for (const entrada of entradas) {
            const item = fila(entrada.tipo + " · " + entrada.titulo, cuando(entrada));
            if (entrada.esActividad) item.append(boton("Ver actividad", () => abrirActividad(entrada.id), true));
            recordatorios.append(item);
        }
    }

    function verCurso(curso) {
        abrirVista(curso, () => {
            const pendientes = actividades().filter(actividad => actividad.curso === curso && !actividad.completada);
            if (!pendientes.length) cuerpo.append(crear("p", "Este curso no tiene actividades pendientes."));
            for (const entrada of pendientes.sort((a, b) => momento(a) - momento(b))) {
                const estado = momento(entrada) < new Date() ? "Vencida" : "Pendiente";
                const item = fila(entrada.titulo, estado + " · " + cuando(entrada));
                item.append(boton("Ver detalle", () => abrirActividad(entrada.id), true));
                cuerpo.append(item);
            }
        });
    }

    function prepararCursos() {
        const lista = document.querySelector(".sf-cursos-grid");
        const cursos = [...new Set(actividades().map(actividad => actividad.curso))];
        const registrados = new Set([...lista.querySelectorAll("article h2")].map(h2 => h2.textContent));
        for (const curso of cursos.filter(nombre => !registrados.has(nombre))) {
            const tarjeta = crear("article", undefined, "sf-curso");
            tarjeta.dataset.cursoAdicional = "";
            tarjeta.append(crear("h2", curso), crear("p", "Curso de tus actividades"),
                crear("p"), boton("Ver tareas", () => verCurso(curso)));
            lista.append(tarjeta);
        }
        for (const tarjeta of lista.querySelectorAll("article")) {
            const curso = tarjeta.querySelector("h2").textContent;
            const pendientes = actividades().filter(actividad => actividad.curso === curso && !actividad.completada);
            const vencidas = pendientes.filter(actividad => momento(actividad) < new Date()).length;
            const porEntregar = pendientes.length - vencidas;
            tarjeta.querySelectorAll("p")[1].textContent = porEntregar + " por entregar · " + vencidas + " sin entregar a tiempo";
            if (!tarjeta.hasAttribute("data-curso-adicional")) {
                tarjeta.querySelector("button").onclick = () => verCurso(curso);
            }
        }
    }

    const vistas = {
        solicitud: solicitudes, acuerdos: verAcuerdos, mensajes, recursos,
        materiales: vincularMateriales, tutorial, silencio: configurarSilencio
    };
    for (const control of document.querySelectorAll("[data-sprint]")) {
        control.addEventListener("click", () => vistas[control.dataset.sprint]());
    }
    document.querySelector("#abrir-notificaciones").addEventListener("click", mostrarRecordatorios);
    document.querySelector('.menu-panel [data-vista="Mis cursos"]').addEventListener("click", prepararCursos);
})();
