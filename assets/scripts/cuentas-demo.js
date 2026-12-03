/* Cuentas de prueba para la pestaña actual de StudyFlow. */
const cuentasDemo = (() => {
    const llave = (correo, perfil) => "studyflow:demo:" + perfil + ":" + correo;

    async function huella(clave, sal) {
        const entrada = new TextEncoder().encode(sal + ":" + clave);
        const resultado = await crypto.subtle.digest("SHA-256", entrada);
        return Array.from(new Uint8Array(resultado)).join(",");
    }

    return {
        async registrar(correo, clave, perfil, nombre) {
            const sal = crypto.randomUUID();
            const verificador = await huella(clave, sal);
            sessionStorage.setItem(llave(correo, perfil), JSON.stringify({ sal, verificador, nombre }));
        },

        demoEstudianteDisponible() {
            return !sessionStorage.getItem("studyflow:demo-estudiante-correo-cambiado");
        },
        async cambiarCorreo(anterior, nuevo, clave, nombre) {
            const perfil = "estudiante";
            const demo = anterior === "demo@example.com" && this.demoEstudianteDisponible() && clave === "StudyFlow2026!";
            const existente = await this.verificar(anterior, clave, perfil);
            if (!demo && !existente) return "contraseña";
            if (anterior === nuevo || nuevo === "demo@example.com" || sessionStorage.getItem(llave(nuevo, perfil))) return "correo";
            const sal = existente?.sal || crypto.randomUUID();
            const verificador = existente?.verificador || await huella(clave, sal);
            sessionStorage.setItem(llave(nuevo, perfil), JSON.stringify({ sal, verificador, nombre, id: existente?.id || anterior }));
            sessionStorage.removeItem(llave(anterior, perfil));
            if (demo) sessionStorage.setItem("studyflow:demo-estudiante-correo-cambiado", "1");
            return "ok";
        },
        async verificar(correo, clave, perfil) {
            const cuenta = JSON.parse(sessionStorage.getItem(llave(correo, perfil)));
            return cuenta && cuenta.verificador === await huella(clave, cuenta.sal) ? cuenta : null;
        }
    };
})();
