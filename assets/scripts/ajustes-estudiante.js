const ajustesEstudiante = (() => {
    function clave(nombre, id) {
        return "studyflow:sprint:" + (id || sessionStorage.getItem("studyflow:cuenta-estudiante") || "vista-demo") + ":" + nombre;
    }

    function leer(nombre, valorInicial, id) {
        try {
            return JSON.parse(localStorage.getItem(clave(nombre, id))) ?? valorInicial;
        } catch {
            return valorInicial;
        }
    }

    return {
        leer,
        guardar(nombre, valor, id) {
            localStorage.setItem(clave(nombre, id), JSON.stringify(valor));
        },
        registroActivo(tipo, id) {
            const ciclos = leer("ciclos", { activos: "2026-II", archivo: [] });
            return Boolean(ciclos.activos) && !ciclos.archivo.some(ciclo => ciclo[tipo]?.some(entrada => entrada.id === id));
        }
    };
})();
