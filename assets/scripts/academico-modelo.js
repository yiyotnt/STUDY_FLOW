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
    function eventos(datos, inicio) {
        const dias = Array.from({length:7},(_,i)=>sumar(inicio,i));
        return [
            ...datos.cursos.flatMap(c=>dias.filter(d=>c.dias.includes((new Date(d+'T12:00:00').getDay()+6)%7)).map(d=>({id:c.id,fecha:d,hora:c.inicio,duracion:minutos(c.fin)-minutos(c.inicio),titulo:c.nombre,tipo:'Clase'}))),
            ...datos.tareas.filter(t=>!t.completada).map(t=>({...t,duracion:30})),
            ...datos.sesiones.map(s=>({...s,titulo:s.actividad,tipo:'Estudio'}))
        ].filter(e=>e.fecha>=inicio&&e.fecha<=sumar(inicio,6)).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora));
    }
    function cruceSesion(s, datos) {
        return eventos(datos,lunes(s.fecha)).find(e=>e.id!==s.id && e.fecha===s.fecha && solapa(s,e));
    }
    function ordenar(tareas, criterio) {
        const pesos={Alta:3,Media:2,Baja:1};
        const fecha=(a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora);
        return tareas.filter(t=>!t.completada).slice().sort((a,b)=>{
            if(criterio==='lejana')return fecha(b,a);
            if(criterio==='fecha')return fecha(a,b);
            if(criterio==='importancia')return pesos[b.importancia||b.prioridad]-pesos[a.importancia||a.prioridad]||fecha(a,b);
            if(criterio==='prioridad')return Number(b.fecha<hoy())-Number(a.fecha<hoy())||pesos[b.prioridad]-pesos[a.prioridad]||fecha(a,b);
            return 0;
        });
    }
    return {fecha,sumar,hoy,lunes,minutos,solapa,cruceCurso,eventos,cruceSesion,ordenar};
})();
