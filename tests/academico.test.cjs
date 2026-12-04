// Pruebas pequeñas de las reglas de cursos, pendientes y calendario.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const contexto={window:{}};
vm.runInNewContext(fs.readFileSync('assets/scripts/academico-modelo.js','utf8'),contexto);
const M=contexto.window.academicoModelo;
test('Detecta cruces de cursos y permite horarios contiguos',()=>{
 const c={id:'1',dias:[0],inicio:'09:00',fin:'10:00'};
 assert.equal(M.cruceCurso({id:'2',dias:[0],inicio:'09:30',fin:'11:00'},[c]).id,'1');
 assert.equal(M.cruceCurso({id:'2',dias:[0],inicio:'10:00',fin:'11:00'},[c]),undefined);
});
test('Los pendientes se ordenan por fecha e importancia y excluyen completadas',()=>{
 const tareas=[{id:'a',fecha:'2027-01-02',hora:'12:00',importancia:'Alta'},{id:'b',fecha:'2027-01-01',hora:'12:00',importancia:'Media'},{id:'c',fecha:'2027-01-01',hora:'10:00',completada:true}];
 assert.equal(M.ordenar(tareas,'fecha')[0].id,'b');
 assert.equal(M.ordenar(tareas,'importancia')[0].id,'a');
 assert.equal(M.ordenar(tareas,'lejana').length,2);
});
test('El calendario muestra entregas y sesiones y detecta sus cruces',()=>{
 const datos={cursos:[],tareas:[{id:'t',titulo:'Entrega',tipo:'Tarea',fecha:'2027-01-05',hora:'18:00'}],sesiones:[{id:'s',actividad:'Repaso',fecha:'2027-01-05',hora:'16:00',duracion:60}]};
 assert.equal(M.eventos(datos,'2027-01-04').length,2);
 assert.equal(M.cruceSesion({id:'n',fecha:'2027-01-05',hora:'16:30',duracion:60},datos).id,'s');
 assert.equal(M.cruceSesion({...datos.sesiones[0],hora:'17:00'},datos),undefined);
 datos.sesiones[0].fecha='2027-01-12';
 assert.equal(M.eventos(datos,'2027-01-04').length,1);
 assert.equal(M.eventos(datos,'2027-01-11').length,1);
});
