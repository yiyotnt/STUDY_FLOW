const metasEstudiante = (() => {
    function diaLocal(fecha) {
        return [fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate()]
            .map(numero => String(numero).padStart(2, "0")).join("-");
    }

    function semana(desplazamiento = 0, hoy = new Date()) {
        const lunes = new Date(hoy);
        lunes.setHours(12, 0, 0, 0);
        lunes.setDate(lunes.getDate() - (lunes.getDay() + 6) % 7 + desplazamiento * 7);
        const domingo = new Date(lunes);
        domingo.setDate(lunes.getDate() + 6);
        return { inicio: diaLocal(lunes), fin: diaLocal(domingo) };
    }

    function fechas(tipo, periodo) {
        const registros = tipo === "sesiones"
            ? (window.studyFlowFechasSesiones?.() || []).map(fecha => diaLocal(new Date(fecha)))
            : window.studyFlowFechasActividades?.() || [];
        return registros.filter(fecha => fecha >= periodo.inicio && fecha <= periodo.fin).sort();
    }

    function resumen(meta) {
        if (meta.resultado) return meta.resultado;
        const completadas = fechas(meta.tipo, meta);
        return { cantidad: completadas.length, logro: completadas[meta.objetivo - 1] || null };
    }

    function actualizar() {
        const actual = semana();
        const guardadas = ajustesEstudiante.leer("metas-semanales", {});
        let cambio = false;
        for (const meta of Object.values(guardadas)) {
            if (meta.fin < actual.inicio && !meta.resultado) {
                meta.resultado = resumen(meta);
                cambio = true;
            }
            if (meta.inicio === actual.inicio) {
                const logro = resumen(meta).logro;
                if (logro !== meta.logro) {
                    meta.logro = logro;
                    cambio = true;
                }
            }
        }
        if (cambio) ajustesEstudiante.guardar("metas-semanales", guardadas);
        return guardadas;
    }

    function guardar(periodo, tipo, objetivo) {
        const guardadas = actualizar();
        guardadas[periodo.inicio] = { ...periodo, tipo, objetivo, logro: null };
        ajustesEstudiante.guardar("metas-semanales", guardadas);
    }

    return { diaLocal, semana, fechas, resumen, actualizar, guardar };
})();
