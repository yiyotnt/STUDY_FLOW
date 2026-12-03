(() => {
    const dialogo = document.querySelector("#vincular-tutor");
    const abrir = document.querySelector("#abrir-vinculacion");
    const buscar = dialogo.querySelector("#buscar-tutor");
    const permisos = dialogo.querySelector("#permisos-tutor");
    const codigo = buscar.elements.codigo;
    const opciones = [...permisos.querySelectorAll('input[type="checkbox"]')];
    const tituloTutor = dialogo.querySelector("#nombre-tutor-vinculado");
    const estado = dialogo.querySelector("#estado-vinculacion");
    const error = dialogo.querySelector("#error-codigo-tutor");
    const aviso = dialogo.querySelector("#aviso-vinculacion");
    const desvincular = dialogo.querySelector("#desvincular-tutor");
    const confirmar = permisos.querySelector('button[type="submit"]');
    const tutor = { codigo: "TUTOR26", nombre: "Nicolás Ibanco" };
    let encontrado = false;

    function clave() {
        const cuenta = sessionStorage.getItem("studyflow:cuenta-estudiante") || "vista-demo";
        return "studyflow:hu13:" + cuenta;
    }

    function leerVinculo() {
        try {
            const datos = JSON.parse(sessionStorage.getItem(clave()));
            return datos?.codigo === tutor.codigo && Array.isArray(datos.permisos) ? datos : null;
        } catch {
            return null;
        }
    }

    function mostrar(vinculo) {
        encontrado = Boolean(vinculo);
        buscar.reset();
        buscar.hidden = encontrado;
        permisos.hidden = !encontrado;
        desvincular.hidden = !encontrado;
        codigo.removeAttribute("aria-invalid");
        error.textContent = "";
        tituloTutor.textContent = tutor.nombre;
        estado.textContent = encontrado ? "Tutor vinculado" : "Tutor encontrado";
        confirmar.textContent = encontrado ? "Guardar permisos" : "Vincular tutor";
        for (const opcion of opciones) {
            opcion.checked = vinculo?.permisos.includes(opcion.value) ?? false;
        }
    }

    abrir.addEventListener("click", () => {
        aviso.textContent = "";
        mostrar(leerVinculo());
        dialogo.showModal();
        (buscar.hidden ? tituloTutor : codigo).focus();
    });

    codigo.addEventListener("input", () => {
        codigo.removeAttribute("aria-invalid");
        error.textContent = "";
    });

    buscar.addEventListener("submit", (evento) => {
        evento.preventDefault();
        if (codigo.value.trim().toUpperCase() !== tutor.codigo) {
            codigo.setAttribute("aria-invalid", "true");
            error.textContent = "Código inválido. Revisa el código de tu tutor e inténtalo de nuevo.";
            codigo.focus();
            return;
        }

        encontrado = true;
        permisos.hidden = false;
        aviso.textContent = "";
        tituloTutor.focus();
    });

    permisos.addEventListener("submit", (evento) => {
        evento.preventDefault();
        if (!encontrado) return;
        const anterior = leerVinculo();
        const seleccion = opciones.filter(opcion => opcion.checked).map(opcion => opcion.value);
        const vinculo = { codigo: tutor.codigo, permisos: seleccion };

        try {
            sessionStorage.setItem(clave(), JSON.stringify(vinculo));
        } catch {
            aviso.textContent = "No se pudieron guardar los permisos en este navegador.";
            return;
        }

        mostrar(vinculo);
        aviso.textContent = anterior ? "Permisos actualizados." : "Tutor vinculado correctamente.";
        tituloTutor.focus();
    });

    desvincular.addEventListener("click", () => {
        try {
            sessionStorage.removeItem(clave());
        } catch {
            aviso.textContent = "No se pudo quitar el vínculo en este navegador.";
            return;
        }
        mostrar(null);
        aviso.textContent = "Tutor desvinculado. Se retiraron los permisos.";
        codigo.focus();
    });
})();
