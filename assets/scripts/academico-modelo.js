/* Reglas compartidas del espacio académico. No dependen de la interfaz. */
window.academicoModelo = (() => {
    const fecha = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const sumar = (dia, n) => { const d = new Date(dia+'T12:00:00'); d.setDate(d.getDate()+n); return fecha(d); };
    const hoy = () => fecha(new Date());
    const lunes = dia => { const d = new Date(dia+'T12:00:00'); return sumar(dia,-((d.getDay()+6)%7)); };
    const minutos = h => Number(h.slice(0,2))*60+Number(h.slice(3));
    const solapa = (a,b) => minutos(a.hora)<minutos(b.hora)+Number(b.duracion) && minutos(a.hora)+Number(a.duracion)>minutos(b.hora);
    function cruceCurso(curso, cursos) {
        return cursos.find(c => c.id!==curso.id && c.dias.some(d=>curso.dias.includes(d)) && curso.inicio<c.fin && curso.fin>c.inicio);
    }
    return {fecha,sumar,hoy,lunes,minutos,solapa,cruceCurso};
})();
