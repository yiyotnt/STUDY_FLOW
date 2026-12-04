/* Flujos del estudiante: cursos, pendientes, subtareas y planificación semanal. */
(() => {
    const M=window.academicoModelo, main=document.querySelector('main'), menu=document.querySelector('.menu-panel');
    if(!main||document.body.dataset.perfil!=='estudiante')return;
    const cuenta=sessionStorage.getItem('studyflow:cuenta-estudiante')||'vista-demo';
    const clave=`studyflow:academico:${cuenta}:v1`;
    const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const uid=()=>crypto.randomUUID();
    const leer=(k,base)=>{try{return JSON.parse(localStorage.getItem(k))??base}catch{return base}};
    const cursosBase=[{id:'bd',nombre:'Base de Datos',dias:[0,2],inicio:'09:00',fin:'10:30'},{id:'prog',nombre:'Programación I',dias:[1,3],inicio:'11:00',fin:'12:30'},{id:'com',nombre:'Comunicación',dias:[4],inicio:'10:00',fin:'11:30'}];
    const antiguas=leer('studyflow-yataco-tareas-v1',[]);
    const inicial={cursos:cursosBase,tareas:antiguas,sesiones:leer('studyflow-sesiones-hu08',[])};
    let datos=leer(clave,inicial);
    if(!datos||!Array.isArray(datos.cursos)||!Array.isArray(datos.tareas)||!Array.isArray(datos.sesiones))datos=inicial;
    datos.tareas=datos.tareas.map(t=>({...t,subtareas:Array.isArray(t.subtareas)?t.subtareas:[],importancia:t.importancia||t.prioridad||'Media'}));
    let pantalla='Inicio', seleccion='', semana=M.lunes(M.hoy()), orden=ajustesEstudiante.leer('preferencias',{}).orden||'prioridad', mensaje='', consulta='';
    const dias=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
    const vista=document.createElement('section'); vista.id='academico-vista'; vista.className='academico'; main.prepend(vista);
    // El buscador del panel anterior solo conocía las filas fijas del prototipo.
    document.querySelector('#buscar').removeEventListener('input',window.filtrar);
    document.querySelector('#resultado').textContent='';
    const fecha=d=>new Date(d+'T12:00:00').toLocaleDateString('es-PE',{day:'numeric',month:'short'});
    const boton=(texto,accion,id='',sec=false)=>`<button type="button" data-ac="${accion}" data-id="${esc(id)}"${sec?' class="secundario"':''}>${esc(texto)}</button>`;
    const campo=(texto,nombre,tipo='text',valor='',extra='')=>`<label>${texto}<input name="${nombre}" type="${tipo}" value="${esc(valor)}" ${extra}></label>`;
    const opciones=(valores,actual)=>valores.map(v=>`<option${v===actual?' selected':''}>${esc(v)}</option>`).join('');
    const card=contenido=>`<section class="ac-card">${contenido}</section>`;
    const encabezado=(titulo,sub='')=>`<small>ESPACIO ESTUDIANTE / ${esc(pantalla.toUpperCase())}</small><h1 tabindex="-1">${esc(titulo)}</h1><p class="ac-subtitulo">${esc(sub)}</p>`;
    const activo=()=>Boolean(ajustesEstudiante.leer('ciclos',{activos:'2026-II'}).activos);
    const actuales=()=>({cursos:activo()?datos.cursos.filter(c=>!c.archivado):[],tareas:datos.tareas.filter(t=>ajustesEstudiante.registroActivo('tareas',t.id)),sesiones:datos.sesiones.filter(s=>ajustesEstudiante.registroActivo('sesiones',s.id))});
    const tarea=()=>datos.tareas.find(t=>t.id===seleccion);
    function guardar(cambio, aviso) {
        const siguiente=structuredClone(datos); cambio(siguiente);
        try {localStorage.setItem(clave,JSON.stringify(siguiente));datos=siguiente;mensaje=aviso;return true;}
        catch {error('No se pudo guardar. Libera espacio del navegador y vuelve a intentarlo. Tus datos anteriores se conservan.');return false;}
    }
    function error(texto){const nodo=vista.querySelector('[role="alert"]');if(nodo){nodo.textContent=texto;nodo.hidden=false;nodo.focus();}}
    function ocultar(){vista.hidden=true;}
    function limpiar(){
        for(const selector of ['.resumen','.columns','#vista-mis-cursos','#vista-registrar-curso','#sprint-vista','#vista-tutoria','#vista-configuracion','#config-detalle', '.sf-tareas','.sf-calendarios'])document.querySelectorAll(selector).forEach(n=>n.hidden=true);
        vista.hidden=false;
    }
    window.ocultarPantallasTareas=ocultar;
    window.normalizar=texto=>String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    window.ocultarPantallaCalendarios=()=>{ocultar();document.querySelectorAll('.sf-calendarios').forEach(n=>n.hidden=true);};
    window.abrirPantallaTareas=()=>abrir('Tareas');
    window.abrirPantallaCalendarios=()=>abrir('Calendarios');
    window.studyFlowActividades=()=>structuredClone(actuales().tareas);
    window.studyFlowSesiones=()=>structuredClone(actuales().sesiones);
    window.studyFlowCursos=()=>structuredClone(actuales().cursos);
    window.studyFlowFechasActividades=()=>actuales().tareas.flatMap(t=>t.diasCompletada||[]);
    function abrir(nombre,id='',aviso=''){
        pantalla=nombre;seleccion=id;mensaje=aviso;limpiar();pintar();
        menu.querySelectorAll('[aria-current]').forEach(b=>b.removeAttribute('aria-current'));
        const categoria=['Curso','Eliminar curso'].includes(nombre)?'Mis cursos':['Detalle','Nueva actividad','Ordenar','Subtarea'].includes(nombre)?'Tareas':['Sesión','Editar sesión','Eliminar sesión','Conflicto','Carga académica','Redistribuir','Carga actualizada'].includes(nombre)?'Calendarios':nombre;
        menu.querySelector(`[data-vista="${categoria}"]`)?.setAttribute('aria-current','page');
        vista.querySelector('h1')?.focus();
    }
    function formulario(accion,contenido,texto='Guardar',cancelar='Tareas'){
        return `<form data-form="${accion}">${contenido}<div class="ac-acciones"><button type="submit">${texto}</button>${boton('Cancelar',cancelar,'',true)}</div></form>`;
    }
    function pendientes(){return M.ordenar(actuales().tareas,orden).filter(t=>(t.titulo+' '+t.curso).toLowerCase().includes(consulta.toLowerCase()));}
    function filaTarea(t){return `<article class="ac-fila"><div><button class="ac-enlace" type="button" data-ac="Detalle" data-id="${esc(t.id)}">${esc(t.titulo)}</button><p>${esc(t.curso)} · ${fecha(t.fecha)} · ${esc(t.hora)} · Importancia ${esc(t.importancia.toLowerCase())}</p></div><span class="ac-etiqueta">${t.fecha<M.hoy()?'Vencida':'Pendiente'}</span></article>`;}
})();
