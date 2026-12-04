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

    function cursosBiblioteca() {
        const opciones = [...document.querySelectorAll("#sf-tarea-curso option")].map(opcion => opcion.value);
        return [...new Set([...opciones, ...actividades().map(actividad => actividad.curso)])].sort((a, b) => a.localeCompare(b, "es"));
    }

    function irATareas() {
        menu.querySelector('[data-vista="Tareas"]').click();
    }

    function bytesLegibles(bytes) {
        return bytes >= 1024 * 1024 ? (bytes / (1024 * 1024)).toLocaleString("es-PE", { maximumFractionDigits: 1 }) + " MB"
            : Math.max(1, Math.round(bytes / 1024)) + " KB";
    }

    function describirMaterial(material) {
        const tipo = material.tipo === "enlace" ? "Enlace"
            : material.archivo ? material.archivo.name.split(".").pop().toUpperCase() + " · " + bytesLegibles(material.archivo.size)
            : "Apunte de demostración · TXT";
        return material.curso + " · " + tipo;
    }

    function urlMaterial(valor) {
        try {
            const url = new URL(valor);
            if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) return url.href;
        } catch {
            // Se muestra el error junto al campo.
        }
        return "";
    }

    function descargarMaterial(material) {
        const archivo = material.archivo || new Blob([material.titulo + "\n\n" + material.nota], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(archivo);
        const enlace = crear("a");
        enlace.href = url;
        enlace.download = material.archivo?.name || material.id + ".txt";
        document.body.append(enlace);
        enlace.click();
        enlace.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function accionMaterial(material) {
        const url = material.tipo === "enlace" ? urlMaterial(material.url) : "";
        if (url) {
            const enlace = crear("a", "Abrir enlace", "sf-recurso-enlace");
            enlace.href = url;
            enlace.target = "_blank";
            enlace.rel = "noopener noreferrer";
            enlace.setAttribute("aria-label", "Abrir " + material.titulo + " en una pestaña nueva");
            return enlace;
        }
        if (material.tipo === "enlace") return crear("span", "Enlace no disponible");
        return boton("Descargar", () => descargarMaterial(material), true);
    }

    async function catalogo(estado) {
        try {
            return [...materiales, ...await bibliotecaEstudiante.listar(cuenta())];
        } catch {
            estado.textContent = "No se pudieron leer tus materiales guardados. Los apuntes de demostración siguen disponibles.";
            return materiales;
        }
    }

    function recursos(cursoElegido = "", confirmacion = "") {
        abrirVista(confirmacion ? "Material guardado" : "Recursos", () => {
            cuerpo.append(crear("p", confirmacion || "Biblioteca de archivos y enlaces por curso."));
            acciones.append(boton("Agregar recurso", () => agregarRecurso(selector.value)), boton("Ir a Tareas", irATareas, true));
            const biblioteca = crear("section", undefined, "sf-biblioteca");
            biblioteca.append(crear("h2", "Biblioteca académica"));
            const etiqueta = crear("label", "Curso");
            etiqueta.htmlFor = "recursos-filtro-curso";
            const selector = crear("select");
            selector.id = etiqueta.htmlFor;
            selector.add(new Option("Todos los cursos", ""));
            const estado = crear("p", "Cargando materiales…", "sf-recursos-estado");
            estado.setAttribute("role", "status");
            const lista = crear("div");
            biblioteca.append(etiqueta, selector, estado, lista);
            cuerpo.append(biblioteca);
            const ayuda = crear("aside", undefined, "sf-recursos-ayuda");
            ayuda.append(crear("strong", "Usa tus materiales en una actividad"),
                crear("p", "En Tareas, abre una actividad y selecciona Vincular desde Recursos."),
                boton("Ir a Tareas", irATareas, true));
            cuerpo.append(ayuda);

            let registros = materiales;
            let cursoActivo = cursoElegido;

            function pintarLista() {
                lista.replaceChildren();
                const visibles = registros.filter(material => !selector.value || material.curso === selector.value);
                if (!visibles.length) lista.append(crear("p", "Todavía no hay materiales en este curso."));
                for (const material of visibles) {
                    const fila = crear("article", undefined, "sf-recurso-fila");
                    const texto = crear("div");
                    texto.append(crear("h3", material.titulo), crear("p", describirMaterial(material)));
                    fila.append(texto, accionMaterial(material));
                    lista.append(fila);
                }
            }

            function pintarCursos() {
                const cursos = new Set([...cursosBiblioteca(), ...registros.map(material => material.curso)]);
                selector.length = 1;
                for (const curso of cursos) selector.add(new Option(curso, curso));
                selector.value = cursos.has(cursoActivo) ? cursoActivo : "";
                pintarLista();
            }

            selector.addEventListener("change", () => {
                cursoActivo = selector.value;
                pintarLista();
            });
            pintarCursos();
            catalogo(estado).then(guardados => {
                if (!biblioteca.isConnected) return;
                registros = guardados;
                if (estado.textContent === "Cargando materiales…") estado.textContent = "";
                pintarCursos();
            });
        }, null);
    }

    function agregarRecurso(cursoInicial) {
        abrirVista("Agregar recurso", () => {
            const descripcion = crear("p", "Registra un material para uno de tus cursos.");
            cuerpo.append(descripcion);
            const form = crear("form", undefined, "sf-recurso-formulario");
            form.id = "form-nuevo-recurso";
            form.noValidate = true;
            form.innerHTML = '<h2>Datos del material</h2><label for="recurso-curso">Curso</label><select id="recurso-curso" name="curso" required><option value="">Selecciona un curso</option></select><p id="error-recurso-curso" class="sf-recurso-error"></p><label for="recurso-titulo">Título</label><input type="text" id="recurso-titulo" name="titulo" maxlength="100" required><p id="error-recurso-titulo" class="sf-recurso-error"></p><fieldset><legend>Tipo de recurso</legend><label><input type="radio" name="tipo" value="archivo" checked> Archivo</label><label><input type="radio" name="tipo" value="enlace"> Enlace</label></fieldset><div id="recurso-campos-archivo"><label for="recurso-archivo">Archivo</label><input type="file" id="recurso-archivo" name="archivo" accept=".pdf,.docx,.pptx"><p>PDF, DOCX y PPTX · Máximo 10 MB</p><p id="error-recurso-archivo" class="sf-recurso-error"></p></div><div id="recurso-campos-enlace" hidden><label for="recurso-enlace">Dirección web</label><input type="url" id="recurso-enlace" name="enlace" placeholder="https://ejemplo.edu/recurso" maxlength="2048"><p id="error-recurso-enlace" class="sf-recurso-error"></p></div>';
            const { curso, titulo: nombre, tipo, archivo, enlace } = form.elements;
            for (const opcion of cursosBiblioteca()) curso.add(new Option(opcion, opcion));
            if (cursoInicial) curso.value = cursoInicial;
            const camposArchivo = form.querySelector("#recurso-campos-archivo");
            const camposEnlace = form.querySelector("#recurso-campos-enlace");
            const guardarControl = crear("button", "Guardar");
            guardarControl.type = "submit";
            guardarControl.setAttribute("form", form.id);
            acciones.append(guardarControl, boton("Cancelar", () => recursos(cursoInicial), true));
            cuerpo.append(form);

            function error(campo, mensaje) {
                const ayuda = form.querySelector("#error-" + campo.id);
                campo.setAttribute("aria-describedby", ayuda.id);
                ayuda.textContent = mensaje;
                if (mensaje) campo.setAttribute("aria-invalid", "true");
                else campo.removeAttribute("aria-invalid");
            }

            function actualizarTipo() {
                const esEnlace = tipo.value === "enlace";
                camposArchivo.hidden = esEnlace;
                camposEnlace.hidden = !esEnlace;
                archivo.disabled = esEnlace;
                enlace.disabled = !esEnlace;
                titulo.textContent = esEnlace ? "Agregar enlace" : "Agregar recurso";
                descripcion.textContent = esEnlace ? "Registra una dirección web como material del curso." : "Registra un material para uno de tus cursos.";
                error(archivo, "");
                error(enlace, "");
                aviso.textContent = "";
            }

            for (const campo of [curso, nombre, archivo, enlace]) {
                error(campo, "");
                campo.addEventListener("input", () => error(campo, ""));
            }
            for (const opcion of tipo) opcion.addEventListener("change", actualizarTipo);
            form.addEventListener("submit", async evento => {
                evento.preventDefault();
                if (guardarControl.disabled) return;
                const archivoElegido = archivo.files[0];
                const esArchivo = tipo.value === "archivo";
                const direccion = esArchivo ? "" : urlMaterial(enlace.value.trim());
                const erroresArchivo = [];
                if (esArchivo && archivoElegido) {
                    if (!/\.(pdf|docx|pptx)$/i.test(archivoElegido.name)) erroresArchivo.push("El formato no está permitido. Usa PDF, DOCX o PPTX.");
                    if (archivoElegido.size > 10 * 1024 * 1024) erroresArchivo.push("El archivo supera el límite de 10 MB.");
                    if (!archivoElegido.size) erroresArchivo.push("El archivo está vacío.");
                }
                error(curso, curso.value ? "" : "Selecciona el curso del recurso.");
                error(nombre, nombre.value.trim() ? "" : "Ingresa el título del recurso.");
                error(archivo, esArchivo && !archivoElegido ? "Selecciona un archivo." : erroresArchivo.join(" "));
                error(enlace, !esArchivo && !direccion ? "Escribe una dirección completa que empiece con https:// o http://." : "");
                const primero = form.querySelector('[aria-invalid="true"]');
                if (primero) {
                    titulo.textContent = erroresArchivo.length ? "Archivo no permitido" : "Completar datos obligatorios";
                    descripcion.textContent = "Conservamos los datos del formulario para que puedas corregirlos.";
                    aviso.textContent = "Revisa el campo indicado e intenta guardar otra vez.";
                    primero.focus();
                    return;
                }
                const cursoGuardado = curso.value;
                const material = { titulo: nombre.value.trim(), curso: cursoGuardado, tipo: tipo.value };
                if (esArchivo) material.archivo = archivoElegido;
                else material.url = direccion;
                guardarControl.disabled = true;
                aviso.textContent = "Guardando material…";
                try {
                    await bibliotecaEstudiante.guardar(cuenta(), material);
                    if (form.isConnected) recursos(cursoGuardado, "El material se guardó en " + cursoGuardado + " y estará disponible en este navegador.");
                } catch {
                    if (form.isConnected) aviso.textContent = "No se pudo guardar el material. Tus datos siguen en el formulario. Intenta otra vez.";
                } finally {
                    guardarControl.disabled = false;
                }
            });
        }, null);
    }

    function vincularMateriales() {
        const id = document.querySelector("#sf-detalle-tarea").dataset.actividad;
        const actividad = actividades().find(entrada => entrada.id === id);
        if (!actividad) return;
        abrirVista("Materiales de la actividad", () => {
            cuerpo.append(crear("p", actividad.titulo + " · " + actividad.curso));
            const estado = crear("p", "Cargando materiales…");
            estado.setAttribute("role", "status");
            cuerpo.append(estado);
            catalogo(estado).then(registros => {
                if (!estado.isConnected) return;
                if (estado.textContent === "Cargando materiales…") estado.textContent = "";
                const disponibles = registros.filter(entrada => entrada.curso === actividad.curso);
                if (!disponibles.length) {
                    cuerpo.append(crear("p", "Todavía no hay materiales para este curso."));
                    return;
                }
                const existentes = leer("materiales", {})[id] || [];
                const formulario = crear("form", undefined, "sf-recurso-formulario");
                for (const material of disponibles) {
                    const opcion = crear("input");
                    Object.assign(opcion, { type: "checkbox", name: "material", value: material.id, checked: existentes.includes(material.id) });
                    const etiqueta = crear("label", undefined, "sf-sprint-opcion");
                    etiqueta.append(opcion, material.titulo);
                    const fila = crear("div", undefined, "sf-recurso-fila");
                    fila.append(etiqueta, accionMaterial(material));
                    formulario.append(fila);
                }
                formulario.append(crear("button", "Guardar materiales"));
                cuerpo.append(formulario);
                formulario.addEventListener("submit", evento => {
                    evento.preventDefault();
                    const seleccion = new FormData(formulario).getAll("material");
                    const vinculos = { ...leer("materiales", {}), [id]: seleccion };
                    if (guardar("materiales", vinculos)) aviso.textContent = "Materiales de la actividad actualizados.";
                });
            });
        }, () => abrirActividad(id));
    }

    const unidadesMeta = { actividades: "actividades completadas", sesiones: "sesiones realizadas" };

    function fechaMeta(fecha) {
        return new Date(fecha + "T12:00:00").toLocaleDateString("es-PE", { day: "numeric", month: "long" });
    }

    function etiquetaSemana(periodo) {
        return fechaMeta(periodo.inicio) + " al " + fechaMeta(periodo.fin);
    }

    function metasGuardadas() {
        try {
            return metasEstudiante.actualizar();
        } catch {
            aviso.textContent = "No se pudo actualizar el historial en este navegador.";
            return ajustesEstudiante.leer("metas-semanales", {});
        }
    }

    function tarjetaProgreso(nombre, texto) {
        const tarjeta = crear("section", undefined, "sf-progreso-card");
        tarjeta.append(crear("h2", nombre), crear("p", texto));
        cuerpo.append(tarjeta);
        return tarjeta;
    }

    function barraMeta(meta, resultado, tarjeta) {
        const barra = crear("progress", undefined, "sf-barra-meta");
        barra.max = meta.objetivo;
        barra.value = Math.min(resultado.cantidad, meta.objetivo);
        barra.setAttribute("aria-label", "Avance de la meta semanal");
        tarjeta.append(barra);
    }

    function progreso() {
        for (const opcion of menu.querySelectorAll("button[aria-current]")) opcion.removeAttribute("aria-current");
        menu.querySelector('[data-sprint="progreso"]').setAttribute("aria-current", "page");
        abrirVista("Progresos", () => {
            const semana = metasEstudiante.semana();
            const guardadas = metasGuardadas();
            cuerpo.append(crear("p", "Consulta tu avance y organiza tus metas de estudio."));
            tarjetaProgreso("Semana del " + etiquetaSemana(semana),
                metasEstudiante.fechas("actividades", semana).length + " actividades completadas · "
                + metasEstudiante.fechas("sesiones", semana).length + " sesiones de concentración finalizadas");
            const meta = guardadas[semana.inicio];
            if (meta) {
                const resultado = metasEstudiante.resumen(meta);
                const panel = tarjetaProgreso("Meta semanal", resultado.cantidad + " de " + meta.objetivo + " " + unidadesMeta[meta.tipo]);
                barraMeta(meta, resultado, panel);
                panel.append(boton(resultado.logro ? "Ver logro" : "Ver meta", () => verMeta(meta)));
            } else {
                tarjetaProgreso("Meta semanal", "Todavía no has definido una meta para esta semana.")
                    .append(boton("Definir meta", () => editarMeta(semana)));
            }
            const siguiente = metasEstudiante.semana(1);
            const futura = guardadas[siguiente.inicio];
            const plan = tarjetaProgreso("Próxima semana", futura ? futura.objetivo + " " + unidadesMeta[futura.tipo] : "Puedes preparar tu siguiente meta con anticipación.");
            plan.append(boton(futura ? "Editar próxima meta" : "Ajustar meta para la próxima semana", () => editarMeta(siguiente, futura, true), true));
            const historial = Object.values(guardadas).filter(registro => registro.resultado)
                .sort((a, b) => b.inicio.localeCompare(a.inicio));
            if (historial.length) {
                const resultados = tarjetaProgreso("Resultados semanales", "Consulta el resultado de una semana cerrada.");
                for (const registro of historial) {
                    resultados.append(boton("Semana del " + etiquetaSemana(registro), () => verMeta(registro), true));
                }
            }
        }, null);
    }

    function editarMeta(semana, meta, futura = false) {
        abrirVista(futura ? "Ajustar meta semanal" : meta ? "Editar meta semanal" : "Definir meta semanal", () => {
            cuerpo.append(crear("p", (futura ? "Próxima semana · " : "Semana del ") + etiquetaSemana(semana)));
            const formulario = crear("form", undefined, "sf-form-meta");
            formulario.id = "form-meta-semanal";
            formulario.innerHTML = '<fieldset class="sf-progreso-card"><legend>Tipo de meta</legend><label><input type="radio" name="tipo" value="actividades" required> Actividades completadas</label><label><input type="radio" name="tipo" value="sesiones" required> Sesiones de estudio realizadas</label></fieldset><div class="sf-progreso-card"><label for="meta-objetivo">Cantidad objetivo</label><input type="number" id="meta-objetivo" name="objetivo" min="1" max="100" step="1" required><p id="meta-unidad"></p></div>';
            const tipo = formulario.elements.tipo;
            const objetivo = formulario.elements.objetivo;
            objetivo.setAttribute("aria-describedby", "meta-unidad");
            tipo.value = meta?.tipo || "actividades";
            objetivo.value = meta?.objetivo || "";
            const unidad = formulario.querySelector("#meta-unidad");
            const actualizarUnidad = () => { unidad.textContent = unidadesMeta[tipo.value] + " durante la semana."; };
            actualizarUnidad();
            formulario.addEventListener("change", actualizarUnidad);
            cuerpo.append(formulario);
            const guardarMeta = crear("button", "Guardar meta");
            guardarMeta.type = "submit";
            guardarMeta.setAttribute("form", formulario.id);
            acciones.append(guardarMeta, boton("Cancelar", () => meta && !futura ? verMeta(meta) : progreso(), true));
            formulario.addEventListener("submit", evento => {
                evento.preventDefault();
                if (semana.fin < metasEstudiante.semana().inicio) {
                    aviso.textContent = "La semana ya cerró. Regresa a Progresos y elige una semana abierta.";
                    return;
                }
                try {
                    const nueva = { ...semana, tipo: tipo.value, objetivo: objetivo.valueAsNumber };
                    metasEstudiante.guardar(semana, nueva.tipo, nueva.objetivo);
                    if (futura) progreso();
                    else verMeta(nueva);
                    aviso.textContent = "Meta guardada.";
                } catch {
                    aviso.textContent = "No se pudo guardar la meta. Puedes volver a intentarlo.";
                }
            });
        }, null);
    }

    function verMeta(meta) {
        const resultado = metasEstudiante.resumen(meta);
        const cerrada = Boolean(meta.resultado);
        const actual = metasEstudiante.semana().inicio === meta.inicio;
        const faltan = Math.max(0, meta.objetivo - resultado.cantidad);
        abrirVista(cerrada ? "Resultado de la semana" : resultado.logro ? "Meta alcanzada" : "Meta semanal", () => {
            metasGuardadas();
            cuerpo.append(crear("p", "Semana del " + etiquetaSemana(meta) + (cerrada ? " · Cerrada" : " · En curso")));
            if (cerrada) {
                const siguiente = metasEstudiante.semana(1);
                acciones.append(boton("Ajustar meta para la próxima semana",
                    () => editarMeta(siguiente, metasGuardadas()[siguiente.inicio], true)));
            } else if (actual && !resultado.logro) acciones.append(boton("Editar meta", () => editarMeta(meta, meta)));
            acciones.append(boton("Volver a Progresos", progreso, Boolean(acciones.childElementCount)));
            const descripcion = cerrada ? "Resultado guardado para esta semana."
                : resultado.logro ? "Cumpliste tu objetivo semanal."
                : "Te faltan " + faltan + " para alcanzar tu meta.";
            const tarjeta = tarjetaProgreso(resultado.cantidad + " de " + meta.objetivo + " " + unidadesMeta[meta.tipo], descripcion);
            barraMeta(meta, resultado, tarjeta);
            if (resultado.logro) tarjetaProgreso("Logro registrado", "Meta semanal · " + fechaMeta(resultado.logro));
        }, null);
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

    const formularioCurso = document.querySelector("#form-registrar-curso");
    const estadoCurso = crear("p");
    estadoCurso.setAttribute("role", "status");
    formularioCurso.append(estadoCurso);

    formularioCurso.addEventListener("submit", evento => {
        evento.preventDefault();
        const nombre = formularioCurso.querySelector("#nombre-curso").value.trim();
        const dias = Array.from(formularioCurso.querySelectorAll("input[type=checkbox]:checked"), campo => campo.value);
        const inicio = formularioCurso.querySelector("#hora-inicio").value;
        const fin = formularioCurso.querySelector("#hora-fin").value;
        if (!nombre || !dias.length || !inicio || !fin || inicio >= fin) {
            estadoCurso.textContent = "Escribe el nombre, selecciona un día y revisa el horario.";
            return;
        }
        const registrados = leer("cursos-registrados", []);
        const nombres = Array.from(document.querySelectorAll(".sf-cursos-grid article:not([data-curso-adicional]) h2"), titulo => titulo.textContent);
        if ([...nombres, ...registrados.map(curso => curso.nombre)]
            .some(existente => existente.localeCompare(nombre, "es", { sensitivity: "base" }) === 0)) {
            estadoCurso.textContent = "Ya tienes un curso con ese nombre.";
            return;
        }
        if (!guardar("cursos-registrados", [...registrados, { nombre, dias, inicio, fin }])) {
            estadoCurso.textContent = "No se pudo guardar el curso. Tus datos siguen en el formulario.";
            return;
        }
        formularioCurso.reset();
        estadoCurso.textContent = "";
        menu.querySelector('[data-vista="Mis cursos"]').click();
    });

    function prepararCursos() {
        const lista = document.querySelector(".sf-cursos-grid");
        for (const tarjeta of lista.querySelectorAll("[data-curso-registrado]")) tarjeta.remove();
        const selectorCursos = document.querySelector("#sf-tarea-curso");
        for (const curso of leer("cursos-registrados", [])) {
            for (const tarjeta of lista.querySelectorAll("[data-curso-adicional]")) {
                if (tarjeta.querySelector("h2").textContent === curso.nombre) tarjeta.remove();
            }
            const tarjeta = crear("article", undefined, "sf-curso");
            tarjeta.dataset.cursoRegistrado = "";
            tarjeta.append(crear("h2", curso.nombre),
                crear("p", curso.dias.join(" y ") + " · " + curso.inicio + "–" + curso.fin),
                crear("p"), crear("button", "Ver tareas"));
            tarjeta.querySelector("button").type = "button";
            lista.append(tarjeta);
            if (![...selectorCursos.options].some(opcion => opcion.value === curso.nombre)) {
                selectorCursos.add(new Option(curso.nombre, curso.nombre));
            }
        }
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
        materiales: vincularMateriales, tutorial, silencio: configurarSilencio, progreso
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
    prepararCursos();
})();
