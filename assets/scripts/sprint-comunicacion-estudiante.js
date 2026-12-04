/* Mensajes, tutorial de ayuda, horario de silencio y notificaciones. */
(() => {
    const { cuerpo, aviso, cuenta, leer, guardar, crear, boton, fechaLocal, momento, cuando, actividades, abrirActividad, abrirVista, fila } = window.sprintEstudiante;

    const borradoresMensajes = new Map();
    const tutorDemo = { id: "demo", nombre: "Nicolás Ibanco", rol: "Tutor de demostración" };
    const tutoriales = [
        { titulo: "Registra una actividad", pasos: ["Abre Tareas desde el menú del panel.", "Elige Nueva actividad y selecciona Tarea o Evaluación.", "Completa el curso, el título, la fecha y la hora de entrega. Guarda la actividad."] },
        { titulo: "Organiza una sesión de estudio", pasos: ["Abre Calendarios.", "Selecciona Programar sesión y elige curso, fecha, hora y duración.", "Revisa si hay cruces de horario antes de confirmar."] },
        { titulo: "Conecta con tu tutor", pasos: ["Abre Configuración y busca Vinculación con tutor.", "Verifica el nombre y marca los datos que quieras compartir.", "Pulsa Aceptar vinculación. Puedes cambiar los permisos en esta misma sección."] }
    ];

    function mensajes() {
        let vinculado = null;
        try {
            vinculado = vinculosDemo.vinculoEstudiante()?.tutor;
        } catch {
            // El chat de demostración sigue disponible.
        }

        function leerHistorial(contacto) {
            const anterior = contacto === tutorDemo ? leer("mensajes", []) : [];
            return leer("mensajes-tutor:" + contacto.id, anterior);
        }

        if (!vinculado) {
            abrirVista("Mensajes", () => {
                const tarjeta = crear("section", undefined, "card");
                tarjeta.append(crear("h2", "Aún no tienes un tutor vinculado"),
                    crear("p", "Vincula a tu tutor desde Configuración para iniciar una conversación."),
                    boton("Ir a Configuración", () => document.querySelector("#abrir-configuracion").click()));
                cuerpo.append(tarjeta);
            }, null);
            return;
        }
        const contactos = [{ ...vinculado, rol: "Tutor vinculado" }];
        if (vinculado && leerHistorial(tutorDemo).length) contactos.push(tutorDemo);
        let seleccionado = null;

        abrirVista("Mensajes", () => {
            const introduccion = crear("p", "Consulta tu historial y conversa con tu tutor.");
            const distribucion = crear("div", undefined, "sf-mensajes");
            const lateral = crear("section", undefined, "card sf-mensajes-lateral");
            lateral.setAttribute("aria-labelledby", "conversaciones-titulo");
            const tituloLista = crear("h2", "Conversaciones");
            tituloLista.id = "conversaciones-titulo";
            const etiqueta = crear("label", "Buscar tutor");
            etiqueta.htmlFor = "buscar-tutor-mensajes";
            const filtro = crear("input");
            Object.assign(filtro, { id: etiqueta.htmlFor, type: "search", placeholder: "Buscar por nombre", autocomplete: "off" });
            const limpiar = boton("Limpiar", () => {
                filtro.value = "";
                actualizarFiltro();
                filtro.focus();
            }, true);
            limpiar.hidden = true;
            const busqueda = crear("div", undefined, "sf-mensajes-busqueda");
            busqueda.append(filtro, limpiar);
            const lista = crear("ul", undefined, "sf-mensajes-lista");
            const resultado = crear("p", undefined, "sf-mensajes-estado");
            resultado.setAttribute("role", "status");
            lateral.append(tituloLista, etiqueta, busqueda, lista, resultado);

            const chat = crear("section", undefined, "card sf-mensajes-chat");
            chat.setAttribute("aria-labelledby", "conversacion-titulo");
            const cabecera = crear("div", undefined, "sf-mensajes-cabecera");
            const contactoTitulo = crear("h2");
            contactoTitulo.id = "conversacion-titulo";
            contactoTitulo.tabIndex = -1;
            const contactoRol = crear("p");
            cabecera.append(contactoTitulo, contactoRol);
            const historial = crear("div", undefined, "sf-mensajes-historial");
            historial.setAttribute("role", "log");
            historial.setAttribute("aria-label", "Historial de mensajes");
            historial.setAttribute("tabindex", "0");

            const formulario = crear("form");
            formulario.innerHTML = '<label for="mensaje-tutor">Tu mensaje</label><div class="sf-mensajes-envio"><textarea id="mensaje-tutor" name="mensaje" rows="2" maxlength="500" placeholder="Escribe un mensaje…" aria-describedby="ayuda-mensaje-tutor" required></textarea><button type="submit" disabled>Enviar</button></div><p id="ayuda-mensaje-tutor">Demo · Las respuestas son simuladas. Para enviar, escribe al menos un carácter.</p>';
            const campo = formulario.elements.mensaje;
            const enviar = formulario.querySelector("button");
            const confirmacion = crear("p", undefined, "sf-mensajes-estado");
            confirmacion.setAttribute("role", "status");
            formulario.append(confirmacion);
            chat.append(cabecera, historial, formulario);
            distribucion.append(lateral, chat);
            cuerpo.append(introduccion, distribucion);

            const opciones = contactos.map(contacto => {
                const item = crear("li");
                const opcion = crear("button", undefined, "sf-mensajes-contacto");
                opcion.type = "button";
                const iniciales = contacto.nombre.trim().split(/\s+/).slice(0, 2).map(parte => parte[0]).join("").toUpperCase();
                const avatar = crear("span", iniciales, "sf-mensajes-avatar");
                avatar.setAttribute("aria-hidden", "true");
                const informacion = crear("span");
                const activa = crear("small", "Conversación abierta");
                informacion.append(crear("strong", contacto.nombre), crear("small", contacto.rol), activa);
                opcion.append(avatar, informacion);
                opcion.addEventListener("click", () => {
                    seleccionado = contacto;
                    pintarContacto();
                    contactoTitulo.focus();
                });
                item.append(opcion);
                lista.append(item);
                return { contacto, item, opcion, activa };
            });

            function actualizarFiltro() {
                const consulta = normalizar(filtro.value.trim());
                for (const { contacto, item } of opciones) {
                    item.hidden = !normalizar(contacto.nombre).includes(consulta);
                }
                limpiar.hidden = !filtro.value;
                const visibles = opciones.filter(({ item }) => !item.hidden).length;
                resultado.textContent = consulta && !visibles
                    ? "No encontramos tutores. Prueba otro nombre o limpia la búsqueda."
                    : consulta ? (visibles === 1 ? "1 conversación" : visibles + " conversaciones") : "";
            }

            function burbuja(remitente, mensaje, clase, instante) {
                const entrada = crear("article", undefined, "sf-mensajes-burbuja " + clase);
                entrada.append(crear("strong", remitente));
                if (instante) {
                    const fecha = new Date(instante);
                    if (Number.isFinite(fecha.getTime())) {
                        const hora = crear("time", fecha.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }));
                        hora.dateTime = fecha.toISOString();
                        entrada.append(hora);
                    }
                }
                entrada.append(crear("p", mensaje));
                return entrada;
            }

            function agregarPar(mensaje) {
                historial.append(burbuja("Tú", mensaje.texto, "sf-mensaje-propio", mensaje.fecha),
                    burbuja(seleccionado.nombre + " · Respuesta simulada", mensaje.respuesta, "sf-mensaje-tutor", mensaje.fecha));
            }

            function claveBorrador() {
                return cuenta() + ":" + seleccionado.id;
            }

            function pintarContacto() {
                for (const { contacto, opcion, activa } of opciones) {
                    const abierto = contacto === seleccionado;
                    opcion.setAttribute("aria-pressed", String(abierto));
                    activa.hidden = !abierto;
                }
                formulario.hidden = !seleccionado;
                if (!seleccionado) {
                    contactoTitulo.textContent = "Selecciona una conversación";
                    contactoRol.textContent = "Abre el chat con tu tutor para ver el historial.";
                    historial.replaceChildren();
                    return;
                }
                contactoTitulo.textContent = seleccionado.nombre;
                contactoRol.textContent = seleccionado.rol;
                historial.replaceChildren();
                const guardados = leerHistorial(seleccionado);
                for (const mensaje of guardados) agregarPar(mensaje);
                if (!guardados.length) historial.append(crear("p", "Todavía no hay mensajes. Escribe el primero.", "sf-mensajes-vacio"));
                historial.scrollTop = historial.scrollHeight;
                campo.value = borradoresMensajes.get(claveBorrador()) || "";
                enviar.disabled = !campo.value.trim();
                confirmacion.textContent = "";
                aviso.textContent = "";
            }

            filtro.addEventListener("input", actualizarFiltro);
            campo.addEventListener("input", () => {
                borradoresMensajes.set(claveBorrador(), campo.value);
                enviar.disabled = !campo.value.trim();
                confirmacion.textContent = "";
                aviso.textContent = "";
            });
            formulario.addEventListener("submit", evento => {
                evento.preventDefault();
                const texto = campo.value.trim();
                if (!texto) return;
                const nuevos = leerHistorial(seleccionado);
                const mensaje = {
                    texto, fecha: new Date().toISOString(),
                    respuesta: "Recibí tu mensaje. Anota tus dudas y podremos revisarlas en la próxima tutoría."
                };
                if (!guardar("mensajes-tutor:" + seleccionado.id, [...nuevos, mensaje])) {
                    confirmacion.textContent = "Tu texto sigue en el cuadro. Intenta enviarlo otra vez.";
                    return;
                }
                historial.querySelector(".sf-mensajes-vacio")?.remove();
                agregarPar(mensaje);
                historial.scrollTop = historial.scrollHeight;
                borradoresMensajes.delete(claveBorrador());
                campo.value = "";
                enviar.disabled = true;
                confirmacion.textContent = "Mensaje enviado. Ya puedes leer la respuesta simulada.";
                campo.focus();
            });
            pintarContacto();
        }, null);
    }

    function tutorial() {
        let indice = 0;
        function pintar() {
            abrirVista("Guía paso a paso", () => {
                const guia = tutoriales[indice];
                const selector = crear("select");
                selector.setAttribute("aria-label", "Elegir tutorial");
                tutoriales.forEach((entrada, posicion) => selector.add(new Option(entrada.titulo, String(posicion))));
                selector.value = String(indice);
                selector.addEventListener("change", () => {
                    indice = Number(selector.value);
                    pintar();
                    cuerpo.querySelector("select").focus();
                });
                const pasos = crear("ol");
                for (const paso of guia.pasos) pasos.append(crear("li", paso));
                cuerpo.append(selector, pasos);
            }, null);
        }
        pintar();
    }

    const diasSilencio = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

    function configurarSilencio() {
        abrirVista("Horario de silencio", () => {
            cuerpo.append(crear("p", "Pausa los avisos en la campana durante el horario que elijas."));
            const formulario = crear("form");
            formulario.innerHTML = '<label class="sf-sprint-opcion"><input name="activo" type="checkbox"> Activar horario de silencio</label><div class="sf-sprint-horario"><label>Desde<input name="inicio" type="time" required></label><label>Hasta<input name="fin" type="time" required></label></div><fieldset class="sf-silencio-dias"><legend>Días de inicio</legend></fieldset><button type="submit">Guardar horario</button>';
            const actual = leer("silencio", { activo: false, inicio: "22:00", fin: "07:00" });
            const { activo, inicio, fin } = formulario.elements;
            const dias = formulario.querySelector("fieldset");
            for (const [indice, nombre] of diasSilencio.entries()) {
                const control = crear("input");
                Object.assign(control, { type: "checkbox", name: "dia", value: indice, checked: !actual.dias || actual.dias.includes(indice) });
                const etiqueta = crear("label");
                etiqueta.append(control, " " + nombre);
                dias.append(etiqueta);
            }
            activo.checked = actual.activo;
            inicio.value = actual.inicio;
            fin.value = actual.fin;
            function actualizarCampos() {
                dias.disabled = inicio.disabled = fin.disabled = !activo.checked;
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
                const seleccion = new FormData(formulario).getAll("dia").map(Number);
                if (activo.checked && !seleccion.length) {
                    aviso.textContent = "Selecciona al menos un día para el horario de silencio.";
                    return;
                }
                if (guardar("silencio", { activo: activo.checked, inicio: inicio.value, fin: fin.value, dias: activo.checked ? seleccion : actual.dias })) {
                    aviso.textContent = activo.checked ? "Horario de silencio guardado." : "Horario de silencio desactivado.";
                }
            });
        }, () => document.querySelector("#abrir-configuracion").click());
    }

    function enSilencio(ahora) {
        const horario = leer("silencio", null);
        if (!horario?.activo) return false;
        const hora = [ahora.getHours(), ahora.getMinutes()].map(numero => String(numero).padStart(2, "0")).join(":");
        const dia = ahora.getDay();
        const activo = diaInicio => !horario.dias || horario.dias.includes(diaInicio);
        if (horario.inicio < horario.fin) return activo(dia) && hora >= horario.inicio && hora < horario.fin;
        return (activo(dia) && hora >= horario.inicio) || (activo((dia + 6) % 7) && hora < horario.fin);
    }

    function pintarRecordatorios() {
        const recordatorios = crear("div", undefined, "sf-recordatorios");
        cuerpo.append(recordatorios);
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
            if (ajustesEstudiante.leer("ciclos", { archivo: [] }).archivo.length) return;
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
        const retenidos = entradas.filter(entrada => {
            const generado = new Date(momento(entrada).getTime() - 60 * 60 * 1000);
            return generado <= ahora && enSilencio(generado);
        });
        const grupo = crear("section", undefined, "card");
        if (retenidos.length) {
            grupo.append(crear("h2", "Notificaciones agrupadas"),
                crear("p", retenidos.length + " recordatorios retenidos durante el silencio."));
            recordatorios.append(grupo);
        }
        for (const entrada of entradas) {
            const item = fila(entrada.tipo + " · " + entrada.titulo, cuando(entrada));
            if (entrada.esActividad) item.append(boton("Ver actividad", () => abrirActividad(entrada.id), true));
            (retenidos.includes(entrada) ? grupo : recordatorios).append(item);
        }
    }

    Object.assign(sprintEstudiante.vistas, { mensajes, tutorial, silencio: configurarSilencio });
    sprintEstudiante.pintarRecordatorios = pintarRecordatorios;
})();
