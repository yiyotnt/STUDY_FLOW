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
    function inicio(){
        const hoy=actuales().tareas.filter(t=>!t.completada&&t.fecha===M.hoy());
        return encabezado('Organiza tu día','Tus actividades pendientes para hoy, '+fecha(M.hoy()))+`<div class="ac-dos">${card('<h2>Pendientes del día</h2>'+(hoy.map(filaTarea).join('')||'<p>No tienes actividades pendientes para hoy.</p>'))}${card('<h2>Resumen de la semana</h2><p>'+M.eventos(actuales(),M.lunes(M.hoy())).length+' compromisos esta semana</p>'+boton('Ver mi semana','Calendarios')+boton('Ver pendientes','Tareas','',true))}</div>`;
    }
    function cursos(){return encabezado('Mis cursos','Gestión de cursos y horarios del ciclo actual')+boton('Registrar curso','Curso')+`<div class="ac-cursos">${actuales().cursos.map(c=>card(`<h2>${esc(c.nombre)}</h2><p>${c.dias.map(i=>dias[i]).join(' y ')} · ${c.inicio}–${c.fin}</p><div class="ac-acciones">${boton('Ver tareas','Curso tareas',c.id,true)}${boton('Editar','Curso',c.id,true)}${boton('Eliminar','Eliminar curso',c.id,true)}</div>`)).join('')||card('No hay cursos activos.')}</div>`+boton('Ver horario semanal','Calendarios','',true);}
    function editarCurso(){const c=datos.cursos.find(c=>c.id===seleccion)||{nombre:'',dias:[],inicio:'09:00',fin:'10:00'};return encabezado(seleccion?'Editar curso':'Registrar curso','Mis cursos / Gestión de cursos y horarios')+card(formulario('curso',campo('Nombre del curso','nombre','text',c.nombre,'required maxlength="80"')+`<fieldset><legend>Días de clase</legend>${dias.map((d,i)=>`<label class="ac-check"><input type="checkbox" name="dias" value="${i}"${c.dias.includes(i)?' checked':''}>${d}</label>`).join('')}</fieldset><div class="ac-dos">${campo('Hora de inicio','inicio','time',c.inicio,'required')}${campo('Hora de finalización','fin','time',c.fin,'required')}</div>`,seleccion?'Guardar cambios':'Registrar curso','Mis cursos'));}
    function tareas(){return encabezado('Tareas y evaluaciones','Vista de prioridades · Solo pendientes')+`<div class="ac-acciones">${boton('Ordenar por','Ordenar','',true)}${boton('Nueva actividad','Nueva actividad')}</div>`+card(`<h2>Ordenar por · ${esc({prioridad:'Mayor prioridad',fecha:'Fecha de entrega (más cercana)',lejana:'Fecha de entrega (más lejana)',importancia:'Importancia (alta a baja)',original:'Orden de registro'}[orden])}</h2>`+(pendientes().map(filaTarea).join('')||'<p>No hay pendientes en esta vista.</p>'));}
    function nueva(){return encabezado('Registrar tarea o evaluación','Asocia la actividad con un curso y una fecha de entrega.')+card(formulario('tarea',`<label>Curso<select name="curso" required><option value="">Selecciona un curso</option>${opciones(actuales().cursos.map(c=>c.nombre),'')}</select></label><label>Tipo de actividad<select name="tipo">${opciones(['Tarea','Evaluación'],'Tarea')}</select></label>`+campo('Título','titulo','text','','required maxlength="160"')+`<div class="ac-dos">${campo('Fecha de entrega','fecha','date',M.hoy(),'required min="'+M.hoy()+'"')}${campo('Hora de entrega','hora','time','23:59','required')}</div><div class="ac-dos"><label>Prioridad<select name="prioridad">${opciones(['Alta','Media','Baja'],'Media')}</select></label><label>Importancia<select name="importancia">${opciones(['Alta','Media','Baja'],'Media')}</select></label></div>`,'Guardar actividad'));}
    function detalle(){const t=tarea();if(!t)return encabezado('Actividad no disponible')+boton('Volver','Tareas');return encabezado(t.titulo,t.curso+' · '+(t.completada?'Completada':'Pendiente'))+card(`<h2>Detalle de actividad</h2><p>Entrega: ${fecha(t.fecha)} · ${t.hora}</p><p>Prioridad ${esc(t.prioridad)} · Importancia ${esc(t.importancia)}</p><div class="ac-acciones">${boton(t.completada?'Marcar pendiente':'Marcar como completada','completar',t.id)}${boton('Agregar subtarea','Subtarea',t.id,true)}${boton('Programar estudio','Sesión',t.id,true)}${boton('Materiales de la actividad','Materiales',t.id,true)}</div><h2>Subtareas</h2><p>${t.subtareas.filter(s=>s.lista).length} de ${t.subtareas.length} completadas</p>${t.subtareas.map(s=>`<label class="ac-fila"><span><input type="checkbox" data-sub="${esc(s.id)}"${s.lista?' checked':''}> ${esc(s.nombre)}</span><span>${fecha(s.fecha)}</span></label>`).join('')||'<p>Divide esta actividad en pasos más pequeños.</p>'}<h2>Sesiones de estudio</h2>${actuales().sesiones.filter(s=>s.tareaId===t.id).map(s=>`<div class="ac-fila"><span>${fecha(s.fecha)} · ${s.hora} · ${s.duracion} min</span>${boton('Cambiar horario','Editar sesión',s.id,true)}</div>`).join('')||'<p>Aún no hay un horario de estudio.</p>'}`)+boton('Volver a pendientes','Tareas','',true);}
    function ordenar(){return encabezado('Tareas y evaluaciones','Selecciona cómo ordenar tus pendientes')+card(formulario('orden',`<fieldset><legend>Ordenar por</legend>${[['prioridad','Mayor prioridad','Urgencia y relevancia'],['fecha','Fecha de entrega (más cercana)','Primero el vencimiento más próximo'],['importancia','Importancia (alta a baja)','Si hay empate, primero la fecha más cercana'],['lejana','Fecha de entrega (más lejana)','Primero el vencimiento más distante']].map(([v,t,s])=>`<label class="ac-orden"><input type="radio" name="orden" value="${v}"${v===orden?' checked':''}><span><strong>${t}</strong><small>${s}</small></span></label>`).join('')}</fieldset>`,'Aplicar orden'));}
    function calendario(){const eventos=M.eventos(actuales(),semana);return encabezado('Inicio de Calendarios',`Semana del ${fecha(semana)} al ${fecha(M.sumar(semana,6))}`)+`<div class="ac-acciones">${boton('Programar sesión','Sesión')}${boton('Ver carga académica','Carga académica','',true)}${boton('Simular semana','Redistribuir','',true)}${boton('Iniciar concentración','concentracion','',true)}</div>`+(eventos.length>10?card('<strong>Carga alta · '+eventos.length+' compromisos frente a tu límite de 10</strong>'):'')+card(`<div class="ac-acciones"><h2>Planificación semanal</h2>${boton('Semana anterior','anterior','',true)}${boton('Hoy','hoy','',true)}${boton('Semana siguiente','siguiente','',true)}</div><p>Clase · Estudio · Evaluación / entrega</p><div class="ac-semana">${Array.from({length:7},(_,i)=>{const d=M.sumar(semana,i);return `<section class="ac-dia${d===M.hoy()?' ac-hoy':''}"><h3>${dias[i]} ${Number(d.slice(-2))}</h3>${eventos.filter(e=>e.fecha===d).map(e=>e.tipo==='Clase'?`<div class="ac-evento clase">${esc(e.titulo)}<br>${e.hora}</div>`:`<button type="button" class="ac-evento ${e.tipo==='Estudio'?'estudio':'entrega'}" data-ac="${e.tipo==='Estudio'?'Ver sesión':'Detalle'}" data-id="${esc(e.id)}">${esc(e.titulo)}<br>${esc(e.tipo)} · ${e.hora}</button>`).join('')}</section>`}).join('')}</div>`);}
    function sesion(){const s=datos.sesiones.find(s=>s.id===seleccion),t=datos.tareas.find(t=>t.id===seleccion);return encabezado(s?'Editar sesión':'Programar sesión','Elige un espacio libre de tu semana')+card(formulario('sesion',`<label>Tarea o evaluación<select name="tareaId" required><option value="">Selecciona una actividad</option>${actuales().tareas.filter(a=>!a.completada||a.id===s?.tareaId).map(a=>`<option value="${esc(a.id)}"${a.id===(s?.tareaId||t?.id)?' selected':''}>${esc(a.curso+' · '+a.titulo)}</option>`).join('')}</select></label>`+campo('Fecha','fecha','date',s?.fecha||M.hoy(),'required min="'+M.hoy()+'"')+campo('Hora de inicio','hora','time',s?.hora||'16:00','required')+campo('Duración en minutos','duracion','number',s?.duracion||ajustesEstudiante.leer('preferencias',{duracion:'60'}).duracion,'required min="15" max="240" step="15"'),'Guardar sesión','Calendarios'));}
    function verSesion(){const s=datos.sesiones.find(s=>s.id===seleccion);return encabezado('Sesión de estudio','Planificación semanal')+(s?card(`<h2>${esc(s.actividad)}</h2><p>${fecha(s.fecha)} · ${s.hora} · ${s.duracion} min</p><div class="ac-acciones">${boton('Editar sesión','Editar sesión',s.id)}${boton('Eliminar sesión','Eliminar sesión',s.id,true)}</div>`):card('Sesión no disponible.'))+boton('Volver a Calendarios','Calendarios','',true);}
})();
