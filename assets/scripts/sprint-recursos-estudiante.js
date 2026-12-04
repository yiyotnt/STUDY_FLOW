/* Biblioteca, materiales de actividades y consulta de tareas por curso. */
(() => {
    const { menu, acciones, cuerpo, titulo, aviso, cuenta, leer, guardar, crear, boton, momento, cuando, actividades, abrirActividad, abrirVista, fila } = window.sprintEstudiante;

    const materiales = [
        { id: "derivadas", curso: "Cálculo I", titulo: "Reglas de derivación", nota: "Aplica la regla de la potencia, el producto y la cadena. Practica derivando (2x + 1)³ y verifica el resultado paso a paso." },
        { id: "limites", curso: "Cálculo I", titulo: "Repaso de límites", nota: "Empieza con sustitución directa. Si obtienes 0/0, intenta factorizar y simplificar antes de evaluar el límite." },
        { id: "arreglos", curso: "Programación I", titulo: "Guía de arreglos", nota: "Recorre un arreglo con un índice desde cero hasta su longitud menos uno. Practica calculando el máximo y el promedio." },
        { id: "pruebas", curso: "Programación I", titulo: "Casos de prueba", nota: "Prueba un arreglo vacío, uno de un elemento y uno con valores repetidos. Documenta el resultado esperado de cada caso." },
        { id: "ensayo", curso: "Comunicación", titulo: "Estructura del ensayo", nota: "Redacta una tesis específica, desarrolla una idea por párrafo y termina retomando el argumento central." },
        { id: "normalizacion", curso: "Base de Datos", titulo: "Normalización de tablas", nota: "Identifica claves y dependencias funcionales. Separa los atributos que dependen de una parte de la clave o de otros atributos no clave." }
    ];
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

    Object.assign(sprintEstudiante.vistas, { recursos, materiales: vincularMateriales });
    sprintEstudiante.prepararCursos = prepararCursos;
})();
