(() => {
    const menu = document.querySelector(".menu-panel");
    const portada = document.querySelector("#vista-configuracion");
    const vista = document.querySelector("#config-detalle");
    const titulo = document.querySelector("#config-detalle-titulo");
    const contenido = document.querySelector("#config-detalle-contenido");
    const aviso = document.querySelector("#config-detalle-aviso");
    const abrirConfig = document.querySelector("#abrir-configuracion");
    const volver = () => abrirConfig.click();
    const duracionPorDefecto = "60";
    const ordenes = { original: "Orden de registro", fecha: "Fecha de entrega", prioridad: "Prioridad", importancia: "Importancia (alta a baja)", lejana: "Fecha de entrega (más lejana)" };
    const basePerfil = {
        nombre: sessionStorage.getItem("studyflow:saludo:estudiante") || "Estudiante",
        carrera: "", ciclo: "1", foto: ""
    };

    function correoActual() {
        return sessionStorage.getItem("studyflow:correo-estudiante")
            || sessionStorage.getItem("studyflow:cuenta-estudiante") || "";
    }
    const perfil = () => ajustesEstudiante.leer("perfil-academico", basePerfil);
    const preferencias = () => ajustesEstudiante.leer("preferencias", { orden: "original", duracion: duracionPorDefecto });
    const ciclos = () => ajustesEstudiante.leer("ciclos", { activos: "2026-II", archivo: [] });

    function tarjeta(nombre) {
        portada.hidden = true;
        vista.hidden = false;
        titulo.textContent = nombre;
        aviso.textContent = "";
        contenido.replaceChildren();
        titulo.focus();
        const card = document.createElement("section");
        card.className = "card configuracion-detalle-card";
        contenido.append(card);
        return card;
    }

    function guardar(nombre, valor) {
        try {
            ajustesEstudiante.guardar(nombre, valor);
            return true;
        } catch {
            aviso.textContent = "No se pudo guardar el cambio en este navegador.";
            return false;
        }
    }

    function texto(tipo, contenidoTexto) {
        const nodo = document.createElement(tipo);
        nodo.textContent = contenidoTexto;
        return nodo;
    }

    function control(label, accion) {
        const boton = texto("button", label);
        boton.type = "button";
        boton.addEventListener("click", accion);
        return boton;
    }

    function pintarResumen() {
        const actual = perfil();
        const opciones = preferencias();
        const silencio = ajustesEstudiante.leer("silencio", {});
        document.querySelector("#config-resumen-seguridad").textContent = "Verificación en dos pasos · "
            + (ajustesEstudiante.leer("verificacion", false) ? "Activada" : "Desactivada");
        document.querySelector("#config-resumen-silencio").textContent = silencio.activo
            ? "Horario de silencio · " + silencio.inicio + " a " + silencio.fin
            : "Horario de silencio · Desactivado";
        document.querySelector("#config-resumen-ciclo").textContent = ciclos().activos ? ciclos().activos + " · Activo" : "Sin ciclo activo";
        document.querySelector("#config-resumen-perfil").textContent = [actual.nombre, actual.carrera, "Ciclo " + actual.ciclo, correoActual()].filter(Boolean).join(" · ");
        document.querySelector("#config-resumen-preferencias").textContent = ordenes[opciones.orden] + " · " + opciones.duracion + " minutos";
    }

    function seguridad() {
        const card = tarjeta("Seguridad de la cuenta");
        card.append(texto("p", "En la demostración, se pide un código de un solo uso al iniciar sesión desde un navegador aún sin verificar."));
        const etiqueta = texto("label", " Activar verificación en dos pasos");
        const habilitar = document.createElement("input");
        habilitar.type = "checkbox";
        habilitar.checked = ajustesEstudiante.leer("verificacion", false);
        etiqueta.prepend(habilitar);
        card.append(etiqueta, control("Guardar seguridad", () => {
            if (guardar("verificacion", habilitar.checked)) {
                guardar("dispositivo-verificado", false);
                aviso.textContent = "Preferencia de seguridad guardada.";
            }
        }));
    }

    function editarPreferencias() {
        const card = tarjeta("Preferencias de estudio");
        const form = document.createElement("form");
        form.innerHTML = '<label for="preferencia-orden">Orden de actividades</label><select id="preferencia-orden" name="orden"></select><label for="preferencia-duracion">Duración de sesión</label><select id="preferencia-duracion" name="duracion"></select><button>Guardar preferencias</button>';
        const actual = preferencias();
        for (const [valor, etiqueta] of Object.entries(ordenes)) form.elements.orden.add(new Option(etiqueta, valor));
        for (const min of [15, 25, 45, 60, 90, 120]) form.elements.duracion.add(new Option(min + " minutos", min));
        form.elements.orden.value = actual.orden;
        form.elements.duracion.value = actual.duracion;
        card.append(form);
        form.addEventListener("submit", evento => {
            evento.preventDefault();
            const valores = { orden: form.elements.orden.value, duracion: form.elements.duracion.value };
            if (!guardar("preferencias", valores)) return;
            document.dispatchEvent(new CustomEvent("studyflow:preferencias", { detail: valores }));
            const resumen = tarjeta("Preferencias guardadas");
            resumen.append(texto("h2", "Orden de actividades"), texto("p", ordenes[valores.orden] + " · Se aplica en Tareas."),
                texto("h2", "Duración de sesión"), texto("p", valores.duracion + " minutos · Valor inicial al programar una sesión."));
        });
    }

    function editarPerfil() {
        const card = tarjeta("Editar perfil académico");
        const actual = perfil();
        const form = document.createElement("form");
        form.innerHTML = '<label>Nombre <input name="nombre" required maxlength="80"></label><label>Carrera <input name="carrera" required maxlength="80"></label><label>Ciclo actual <input name="ciclo" type="number" min="1" max="12" required></label><label>Teléfono de contacto <input name="telefono" type="tel" maxlength="20"></label><label>Foto <input name="foto" type="file" accept="image/png,image/jpeg,image/webp"></label><button>Guardar perfil</button>';
        const { nombre, carrera, ciclo, foto, telefono } = form.elements;
        nombre.value = actual.nombre;
        carrera.value = actual.carrera;
        ciclo.value = actual.ciclo;
        telefono.value = actual.telefono || "";
        const previa = document.createElement("img");
        previa.className = "sf-perfil-foto";
        previa.alt = "Foto del estudiante";
        previa.hidden = !actual.foto;
        if (actual.foto) previa.src = actual.foto;
        card.append(texto("h2", "Datos académicos"), previa, form);
        form.addEventListener("submit", async evento => {
            evento.preventDefault();
            if (!form.reportValidity()) return;
            if (telefono.value.trim() && !/^\+?[\d ()-]{6,20}$/.test(telefono.value.trim())) {
                aviso.textContent = "Revisa el teléfono: usa números y entre 6 y 20 caracteres. Se permiten espacios, paréntesis, guiones y un + inicial.";
                telefono.focus();
                return;
            }
            if (!nombre.value.trim() || !carrera.value.trim()) {
                aviso.textContent = "Completa los datos académicos obligatorios.";
                return;
            }
            const seleccion = foto.files[0];
            let imagen = actual.foto;
            const botonGuardar = form.querySelector("button");
            if (botonGuardar.disabled) return;
            try {
                botonGuardar.disabled = true;
                if (seleccion) {
                    if (!["image/png","image/jpeg","image/webp"].includes(seleccion.type) || seleccion.size > 2 * 1024 * 1024) {
                        aviso.textContent = "Selecciona una foto JPG, PNG o WebP de hasta 2 MB.";
                        return;
                    }
                    const bitmap = await createImageBitmap(seleccion);
                    const lienzo = document.createElement("canvas");
                    const lado = Math.min(bitmap.width, bitmap.height);
                    lienzo.width = lienzo.height = Math.min(lado, 256);
                    lienzo.getContext("2d").drawImage(bitmap, (bitmap.width-lado)/2, (bitmap.height-lado)/2, lado, lado, 0, 0, lienzo.width, lienzo.height);
                    bitmap.close();
                    imagen = lienzo.toDataURL("image/webp", .85);
                }
                if (guardar("perfil-academico", { nombre: nombre.value.trim(), carrera: carrera.value.trim(), ciclo: ciclo.value, telefono: telefono.value.trim(), foto: imagen })) {
                    sessionStorage.setItem("studyflow:saludo:estudiante", nombre.value.trim());
                    editarPerfil();
                    aviso.textContent = "Perfil académico guardado.";
                }
            } catch {
                aviso.textContent = "No se pudo guardar la foto.";
            } finally {
                botonGuardar.disabled = false;
            }
        });
        const correo = document.createElement("form");
        correo.innerHTML = '<h2>Cambiar correo</h2><label>Nuevo correo <input name="nuevo" type="email" required></label><label>Contraseña actual <input name="password" type="password" autocomplete="current-password" required></label><button>Confirmar cambio</button>';
        const actualTexto = texto("p", correoActual() ? "Correo actual · " + correoActual() : "Inicia sesión para cambiar el correo.");
        const emailCard = document.createElement("section");
        emailCard.className = "card configuracion-detalle-card";
        emailCard.append(actualTexto, correo);
        contenido.append(emailCard);
        correo.hidden = !correoActual();
        correo.addEventListener("submit", async evento => {
            evento.preventDefault();
            const anterior = correoActual();
            const nuevo = correo.elements.nuevo.value.trim().toLowerCase();
            const password = correo.elements.password.value;
            correo.elements.password.value = "";
            const confirmar = correo.querySelector("button");
            if (confirmar.disabled) return;
            confirmar.disabled = true;
            try {
                const resultado = await cuentasDemo.cambiarCorreo(anterior, nuevo, password, perfil().nombre);
                if (resultado !== "ok") {
                    aviso.textContent = resultado === "contraseña" ? "Contraseña incorrecta. Tu correo anterior se conserva."
                        : "Ese correo ya está en uso o coincide con tu correo actual.";
                    return;
                }
                sessionStorage.setItem("studyflow:correo-estudiante", nuevo);
                editarPerfil();
                aviso.textContent = "Correo actualizado.";
            } catch {
                aviso.textContent = "No se pudo cambiar el correo de la cuenta de prueba.";
            } finally {
                confirmar.disabled = false;
            }
        });
    }


    function archivo() {
        const card = tarjeta("Archivo académico");
        const { archivo: historial } = ciclos();

        if (!historial.length) {
            card.append(texto("p", "Todavía no hay ciclos archivados."));
            return;
        }

        for (const registro of historial) {
            const detalle = document.createElement("details");
            detalle.append(
                texto("summary", registro.nombre + " · Solo lectura")
            );

            const cursos = Array.isArray(registro.cursos) ? registro.cursos : [];
            const tareas = Array.isArray(registro.tareas) ? registro.tareas : [];
            const sesiones = Array.isArray(registro.sesiones) ? registro.sesiones : [];

            // Cursos archivados
            detalle.append(
                texto("h3", "Cursos archivados"),
                texto("p", cursos.join(", ") || "Sin cursos")
            );

            // Actividades archivadas
            detalle.append(texto("h3", "Actividades archivadas"));

            if (!tareas.length) {
                detalle.append(
                    texto("p", "No se registraron actividades en este ciclo.")
                );
            }

            for (const tarea of tareas) {
                detalle.append(texto("p", [
                    tarea.tipo || "Tarea",
                    tarea.titulo || "Sin título",
                    tarea.curso || "Sin curso",
                    tarea.completada ? "Completada" : "Pendiente"
                ].join(" · ")));
            }

            // Sesiones de estudio archivadas
            detalle.append(texto("h3", "Sesiones de estudio archivadas"));

            if (!sesiones.length) {
                detalle.append(
                    texto("p", "No se registraron sesiones en este ciclo.")
                );
            }

            for (const sesion of sesiones) {
                detalle.append(texto("p", [
                    sesion.actividad || "Sesión de estudio",
                    sesion.fecha || "Sin fecha",
                    sesion.hora || "Sin hora",
                    Number.isFinite(Number(sesion.duracion))
                        ? sesion.duracion + " min"
                        : "Duración no registrada"
                ].join(" · ")));
            }

            card.append(detalle);
        }
    }


    function cicloAcademico() {
        const actual = ciclos();
        const card = tarjeta(actual.activos ? "Confirmar cierre de ciclo" : "Registrar nuevo ciclo");
        if (!actual.activos) {
            const form = document.createElement("form");
            form.innerHTML = '<label>Nombre del ciclo <input name="nombre" required maxlength="20" placeholder="Ej. 2027-I"></label><button>Registrar nuevo ciclo</button>';
            card.append(form);
            form.addEventListener("submit", evento => {
                evento.preventDefault();
                const nombre = form.elements.nombre.value.trim();
                const estado = ciclos();
                if (!nombre || estado.activos || estado.archivo.some(registro => registro.nombre === nombre)) {
                    aviso.textContent = "Elige un nombre distinto para el nuevo ciclo.";
                    return;
                }
                if (guardar("ciclos", { ...estado, activos: nombre })) {
                    document.dispatchEvent(new Event("studyflow:ciclo"));
                    volver();
                }
            });
            return;
        }
        card.append(texto("h2", "¿Cerrar el ciclo " + actual.activos + "?"),
            texto("p", "Las actividades y sesiones se archivarán y saldrán de los recordatorios activos."),
            control("Confirmar cierre", () => {
                const estado = ciclos();
                if (estado.activos !== actual.activos) return;
                const tareas = window.studyFlowActividades();
                const sesiones = window.studyFlowSesiones();
                const sugeridos = estado.archivo.length ? [] : Array.from(
                    document.querySelectorAll(".sf-cursos-grid h2"), curso => curso.textContent);
                const cursos = [...new Set([...(window.studyFlowCursos ? window.studyFlowCursos().map(curso => curso.nombre) : sugeridos), ...tareas.map(tarea => tarea.curso)])];
                const registro = { nombre: estado.activos, tareas, sesiones, cursos };
                if (guardar("ciclos", { activos: null, archivo: [...estado.archivo, registro] })) {
                    document.dispatchEvent(new Event("studyflow:ciclo"));
                    archivo();
                    aviso.textContent = "Ciclo archivado.";
                }
            }), control("Cancelar", volver));
    }

    const acciones = { seguridad, preferencias: editarPreferencias, perfil: editarPerfil, archivo, ciclo: cicloAcademico };
    for (const boton of portada.querySelectorAll("[data-config]")) {
        boton.addEventListener("click", () => acciones[boton.dataset.config]());
    }
    document.querySelector("#config-volver").addEventListener("click", volver);
    menu.addEventListener("click", evento => {
        if (!evento.target.closest("button") || vista.hidden) return;
        vista.hidden = true;
        document.querySelector(".resumen").hidden = false;
        document.querySelector(".columns").hidden = false;
    }, true);
    abrirConfig.addEventListener("click", pintarResumen);
    document.querySelector("#abrir-notificaciones").addEventListener("click", () => { vista.hidden = true; });
    document.addEventListener("studyflow:actividad", () => { vista.hidden = true; });
})();
