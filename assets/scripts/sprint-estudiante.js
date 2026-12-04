/* Base compartida del Sprint 2 y seguimiento de metas de progreso. */
window.sprintEstudiante = (() => {
    const vista = document.querySelector("#sprint-vista");
    const menu = document.querySelector(".menu-panel");
    const acciones = document.querySelector("#sprint-acciones");
    const cuerpo = document.querySelector("#sprint-contenido");
    const titulo = document.querySelector("#sprint-titulo");
    const aviso = document.querySelector("#sprint-aviso");
    const fechaLarga = new Intl.DateTimeFormat("es-PE", {
        weekday: "short", day: "numeric", month: "short"
    });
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


    function calendarioSesiones(semana) {
        const fechasRegistradas = new Set(metasEstudiante.fechas("sesiones", semana));
        const tarjeta = crear("section", undefined, "sf-progreso-card");
        tarjeta.append(crear("h2", "Mis días de estudio"));

        const diasActivos = fechasRegistradas.size;
        tarjeta.append(crear("p", diasActivos === 1
            ? "1 día con sesiones de estudio esta semana."
            : diasActivos + " días con sesiones de estudio esta semana."));

        const calendario = crear("div", undefined, "sf-dias-estudio");
        calendario.setAttribute("aria-label", "Actividad de estudio de lunes a domingo");
        calendario.style.display = "grid";
        calendario.style.gridTemplateColumns = "repeat(7, minmax(0, 1fr))";
        calendario.style.gap = "8px";
        calendario.style.marginTop = "12px";

        const nombres = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
        const fecha = new Date(semana.inicio + "T12:00:00");
        const hoy = metasEstudiante.diaLocal(new Date());

        for (let i = 0; i < 7; i++) {
            const dia = metasEstudiante.diaLocal(fecha);
            const activo = fechasRegistradas.has(dia);
            const futuro = dia > hoy;
            const celda = crear("div", undefined, "sf-dia-estudio");
            celda.style.textAlign = "center";
            celda.style.minWidth = "0";

            const etiqueta = crear("span", nombres[i] + " " + fecha.getDate());
            etiqueta.style.display = "block";
            etiqueta.style.fontSize = ".8rem";
            etiqueta.style.marginBottom = "6px";

            const indicador = crear("span", activo ? "✓" : "—");
            indicador.style.display = "flex";
            indicador.style.alignItems = "center";
            indicador.style.justifyContent = "center";
            indicador.style.minHeight = "38px";
            indicador.style.borderRadius = "8px";
            indicador.style.backgroundColor = activo ? "#e5f5e9" : "#f1f3f5";
            indicador.style.color = activo ? "#176b35" : "#69717c";
            indicador.style.fontWeight = "700";
            indicador.setAttribute("role", "img");
            indicador.setAttribute("aria-label", activo
                ? "Sesión finalizada el " + dia
                : futuro ? "Día próximo: " + dia : "Sin sesión finalizada el " + dia);
            celda.append(etiqueta, indicador);
            calendario.append(celda);
            fecha.setDate(fecha.getDate() + 1);
        }

        tarjeta.append(calendario);
        tarjeta.append(crear("p", "Se marca un día cuando finalizas al menos una sesión de concentración. Programar una sesión no cuenta como completarla."));
        cuerpo.append(tarjeta);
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
            calendarioSesiones(semana);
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

    const vistas = { progreso };
    const sprint = { vista, menu, acciones, cuerpo, titulo, aviso, cuenta, leer, guardar, crear, boton, fechaLocal, momento, cuando, actividades, abrirActividad, abrirVista, fila, vistas };

    // Las otras dos secciones registran sus vistas antes de la interacción.
    for (const control of document.querySelectorAll("[data-sprint]")) {
        control.addEventListener("click", () => vistas[control.dataset.sprint]());
    }
    document.querySelector("#abrir-notificaciones").addEventListener("click", () => {
        menu.querySelector('[aria-current="page"]')?.removeAttribute("aria-current");
        abrirVista("Notificaciones", sprint.pintarRecordatorios);
    });
    menu.addEventListener("click", evento => {
        if (!evento.target.closest("button") || vista.hidden) return;
        vista.hidden = true;
        document.querySelector(".resumen").hidden = false;
        document.querySelector(".columns").hidden = false;
    }, true);
    document.addEventListener("studyflow:actividad", () => { vista.hidden = true; });
    document.querySelector('.menu-panel [data-vista="Mis cursos"]').addEventListener("click", () => sprint.prepararCursos());
    return sprint;
})();

 //asdasfdasfsda/
  //asdasfdasfsda/
   //asdasfdasfsda/
    //asdasfdasfsda/
     //asdasfdasfsda/
      //asdasfdasfsda/
       //asdasfdasfsda/
        //asdasfdasfsda/
         //asdasfdasfsda/
          //asdasfdasfsda/
           //asdasfdasfsda/
            //asdasfdasfsda/ //asdasfdasfsda/
            