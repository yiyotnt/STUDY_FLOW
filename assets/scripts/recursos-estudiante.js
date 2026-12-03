const bibliotecaEstudiante = (() => {
    let apertura;

    function base() {
        if (!apertura) {
            apertura = new Promise((resolver, rechazar) => {
                const solicitud = indexedDB.open("studyflow-biblioteca", 1);
                solicitud.addEventListener("upgradeneeded", () => {
                    const materiales = solicitud.result.createObjectStore("materiales", { keyPath: "id" });
                    materiales.createIndex("cuenta", "cuenta");
                });
                solicitud.addEventListener("success", () => resolver(solicitud.result));
                solicitud.addEventListener("error", () => rechazar(solicitud.error));
            }).catch(error => {
                apertura = null;
                throw error;
            });
        }
        return apertura;
    }

    async function listar(cuenta) {
        const db = await base();
        return new Promise((resolver, rechazar) => {
            const solicitud = db.transaction("materiales").objectStore("materiales").index("cuenta").getAll(cuenta);
            solicitud.addEventListener("success", () => resolver(solicitud.result));
            solicitud.addEventListener("error", () => rechazar(solicitud.error));
        });
    }

    async function guardar(cuenta, material) {
        const id = crypto.randomUUID();
        const db = await base();
        return new Promise((resolver, rechazar) => {
            const transaccion = db.transaction("materiales", "readwrite");
            transaccion.objectStore("materiales").add({ ...material, id, cuenta });
            transaccion.addEventListener("complete", () => resolver(id));
            transaccion.addEventListener("abort", () => rechazar(transaccion.error));
        });
    }

    return { listar, guardar };
})();
