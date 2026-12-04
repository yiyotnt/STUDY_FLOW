/* Reglas compartidas del espacio académico. No dependen de la interfaz. */
window.academicoModelo = (() => {
    const fecha = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const sumar = (dia, n) => { const d = new Date(dia+'T12:00:00'); d.setDate(d.getDate()+n); return fecha(d); };
    const hoy = () => fecha(new Date());
    const lunes = dia => { const d = new Date(dia+'T12:00:00'); return sumar(dia,-((d.getDay()+6)%7)); };
    const minutos = h => Number(h.slice(0,2))*60+Number(h.slice(3));
    return {fecha,sumar,hoy,lunes,minutos};
})();
