(() => {
    const vista = document.querySelector("#sprint-vista");
    const menu = document.querySelector(".menu-panel");
    const acciones = document.querySelector("#sprint-acciones");
    const cuerpo = document.querySelector("#sprint-contenido");
    const titulo = document.querySelector("#sprint-titulo");
    const aviso = document.querySelector("#sprint-aviso");
    const borradoresMensajes = new Map();
    const tutorDemo = { id: "demo", nombre: "Nicolás Ibanco", rol: "Tutor de demostración" };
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
    const tutoriales = [
        { titulo: "Registra una actividad", pasos: ["Abre Tareas desde el menú del panel.", "Elige Nueva actividad y selecciona Tarea o Evaluación.", "Completa el curso, el título, la fecha y la hora de entrega. Guarda la actividad."] },
        { titulo: "Organiza una sesión de estudio", pasos: ["Abre Calendarios.", "Selecciona Programar sesión y elige curso, fecha, hora y duración.", "Revisa si hay cruces de horario antes de confirmar."] },
        { titulo: "Conecta con tu tutor", pasos: ["Abre Configuración y busca Vinculación con tutor.", "Verifica el nombre y marca los datos que quieras compartir.", "Pulsa Aceptar vinculación. Puedes cambiar los permisos en esta misma sección."] }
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
        vista.hidden = true;
        document.dispatchEvent(new CustomEvent("studyflow:actividad", { detail: id }));
    }

    function volverInicio() {
        menu.querySelector('[data-vista="Inicio"]').click();
    }

    function abrirVista(nombre, renderizar, volver = volverInicio) {
        const paneles = [".resumen", ".columns", "#vista-mis-cursos", "#vista-registrar-curso",
            "#vista-tutoria", "#vista-configuracion"];
        for (const selector of paneles) document.querySelector(selector).hidden = true;
        ocultarPantallasTareas();
        ocultarPantallaCalendarios();
        titulo.textContent = nombre;
        cuerpo.replaceChildren();
        acciones.replaceChildren();
        if (volver) acciones.append(boton("Volver", volver, true));
        aviso.textContent = "";
        vista.hidden = false;
        renderizar();
        titulo.focus();
    }

    function fila(tituloFila, detalle) {
        const item = crear("article", undefined, "sf-sprint-fila");
        item.append(crear("strong", tituloFila), crear("p", detalle));
        return item;
    }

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

        const contactos = vinculado ? [{ ...vinculado, rol: "Tutor vinculado" }] : [tutorDemo];
        if (vinculado && leerHistorial(tutorDemo).length) contactos.push(tutorDemo);
        let seleccionado = contactos[0];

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
        }, () => abrirActividad(id));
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
        }, () => menu.querySelector(`[data-vista="Mis cursos"]`).click());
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
            const historial = ajustesEstudiante.leer("ciclos", { archivo: [] }).archivo;
            tarjeta.hidden = historial.some(ciclo => ciclo.cursos.includes(curso)) && !cursos.includes(curso);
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
        mensajes, recursos,
        materiales: vincularMateriales, tutorial, silencio: configurarSilencio
    };
    for (const control of document.querySelectorAll("[data-sprint]")) {
        control.addEventListener("click", () => vistas[control.dataset.sprint]());
    }
    document.querySelector("#abrir-notificaciones").addEventListener("click", () => {
        menu.querySelector('[aria-current="page"]')?.removeAttribute("aria-current");
        abrirVista("Notificaciones", pintarRecordatorios);
    });
    menu.addEventListener("click", evento => {
        if (!evento.target.closest("button") || vista.hidden) return;
        vista.hidden = true;
        document.querySelector(".resumen").hidden = false;
        document.querySelector(".columns").hidden = false;
    }, true);
    document.addEventListener("studyflow:actividad", () => { vista.hidden = true; });
    document.querySelector('.menu-panel [data-vista="Mis cursos"]').addEventListener("click", prepararCursos);
})();
