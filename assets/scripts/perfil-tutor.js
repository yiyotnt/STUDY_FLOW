(() => {
    const editor = document.querySelector("#perfil-tutor");
    const formulario = document.querySelector("#form-perfil-tutor");
    const archivo = document.querySelector("#foto-tutor");
    const bio = document.querySelector("#bio-tutor");
    const previa = document.querySelector("#vista-foto-tutor");
    const inicial = document.querySelector("#inicial-tutor");
    const abrir = document.querySelector("#editar-perfil-tutor");
    const avatar = document.querySelector("#avatar-tutor");
    const descripcion = document.querySelector("#descripcion-tutor");
    const estado = document.querySelector("#estado-perfil-tutor");
    const guardar = formulario.querySelector('button[type="submit"]');
    let foto = "";
    let lectura = 0;

    function clave() {
        const cuenta = sessionStorage.getItem("studyflow:cuenta-tutor") || "vista-demo";
        return "studyflow:perfil-tutor:" + cuenta;
    }

    function leer() {
        try {
            return JSON.parse(localStorage.getItem(clave())) || {};
        } catch {
            return {};
        }
    }

    function fotoValida(valor) {
        return typeof valor === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(valor);
    }

    function vistaPrevia() {
        previa.hidden = !foto;
        inicial.hidden = Boolean(foto);
        if (foto) previa.src = foto;
        else previa.removeAttribute("src");
    }

    function pintar(perfil) {
        avatar.hidden = !fotoValida(perfil.foto);
        if (avatar.hidden) avatar.removeAttribute("src");
        else avatar.src = perfil.foto;
        descripcion.textContent = perfil.descripcion || "";
        descripcion.hidden = !descripcion.textContent;
    }

    abrir.addEventListener("click", () => {
        const perfil = leer();
        estado.textContent = "";
        formulario.reset();
        foto = fotoValida(perfil.foto) ? perfil.foto : "";
        bio.value = perfil.descripcion || "";
        vistaPrevia();
        editor.hidden = false;
        abrir.setAttribute("aria-expanded", "true");
        bio.focus();
    });

    archivo.addEventListener("change", () => {
        const id = ++lectura;
        const seleccion = archivo.files[0];
        guardar.disabled = false;
        estado.textContent = "";
        if (!seleccion) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(seleccion.type) || seleccion.size > 2 * 1024 * 1024) {
            archivo.value = "";
            estado.textContent = "Selecciona una imagen JPG, PNG o WebP de hasta 2 MB.";
            return;
        }
        guardar.disabled = true;
        const lector = new FileReader();
        lector.addEventListener("load", async () => {
            const imagen = new Image();
            imagen.src = lector.result;
            try {
                await imagen.decode();
                if (id !== lectura) return;
                const canvas = document.createElement("canvas");
                const lado = Math.min(imagen.naturalWidth, imagen.naturalHeight);
                canvas.width = canvas.height = Math.min(256, lado);
                canvas.getContext("2d").drawImage(imagen,
                    (imagen.naturalWidth - lado) / 2, (imagen.naturalHeight - lado) / 2,
                    lado, lado, 0, 0, canvas.width, canvas.height);
                foto = canvas.toDataURL("image/webp", 0.85);
                vistaPrevia();
            } catch {
                if (id === lectura) estado.textContent = "No se pudo cargar esa imagen.";
            } finally {
                if (id === lectura) guardar.disabled = false;
            }
        });
        lector.addEventListener("error", () => {
            if (id !== lectura) return;
            guardar.disabled = false;
            estado.textContent = "No se pudo leer la imagen.";
        });
        lector.readAsDataURL(seleccion);
    });

    document.querySelector("#quitar-foto-tutor").addEventListener("click", () => {
        lectura++;
        archivo.value = "";
        foto = "";
        guardar.disabled = false;
        vistaPrevia();
        estado.textContent = "Pulsa Guardar perfil para quitar la foto.";
    });
    document.querySelector("#cerrar-perfil-tutor").addEventListener("click", () => {
        lectura++;
        guardar.disabled = false;
        editor.hidden = true;
        abrir.setAttribute("aria-expanded", "false");
        abrir.focus();
    });
    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        if (guardar.disabled) return;
        const perfil = { foto, descripcion: bio.value.trim() };
        try {
            localStorage.setItem(clave(), JSON.stringify(perfil));
        } catch {
            estado.textContent = "No se pudo guardar el perfil en este navegador.";
            return;
        }
        pintar(perfil);
        estado.textContent = "Perfil actualizado.";
    });
    pintar(leer());
})();
