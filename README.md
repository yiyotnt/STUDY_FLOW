Trabajo grupal de IHC y Tecnologías Móviles — StudyFlow

StudyFlow es una propuesta de plataforma digital de Nexora Solutions que ayuda a los estudiantes universitarios a organizar sus cursos, horarios, tareas y evaluaciones en un solo lugar. El proyecto surge de las dificultades para distribuir el tiempo de estudio, priorizar entregas y llevar un control de las actividades pendientes.

La plataforma también está dirigida a tutores académicos, quienes pueden consultar el progreso de los estudiantes a su cargo, identificar actividades vencidas y dar seguimiento a los acuerdos de tutoría.

Miembros del equipo

- Palacios Bautista, Ariana Alexandra — U202419562
- Sifuentes Rivera, Max Francisco Manuel — U20241b835
- Nieva Rojas, Jordan Daniel — U2022F695
- Ortiz Ortiz, Fabricio Werner — U202416596
- Cruz Cuevas, Jorge Eduardo — U202412334
- Yataco Leon, Jorge Francisco — U202324386

Segmentos objetivo

- Estudiantes universitarios que necesitan planificar su tiempo de estudio, priorizar sus entregas y consultar su avance durante el ciclo académico.
- Tutores académicos que acompañan a estudiantes, revisan su progreso e identifican quiénes necesitan apoyo.

Principales características

- Organización de cursos, horarios y sesiones de estudio.
- Registro de tareas y evaluaciones por curso, con fecha límite, prioridad y estado.
- Panel académico personalizable con un resumen diario de actividades.
- Organización de archivos y enlaces de estudio por curso.
- Solicitud de sesiones de tutoría según la disponibilidad del tutor y consulta de los acuerdos establecidos.
- Consulta de actividades vencidas y reportes de progreso para identificar estudiantes que requieren seguimiento.

Tecnologías utilizadas

- Visual Studio Code para editar el código del proyecto.
- HTML, CSS y JavaScript para construir las páginas web e incorporar interacciones.
- Figma para diseñar y prototipar las interfaces web y móviles.
- GitHub para el control de versiones y la colaboración del equipo.

Enlaces del proyecto

- [Diseño de StudyFlow en Figma](https://www.figma.com/design/Ho38aMPk0M3adet789xUjD/Studyflow?node-id=1586-317)
- [Repositorio de escenarios Gherkin](https://github.com/yiyotnt/GherkinSTUDYFLOW.features)

## Demostración del Sprint 2

StudyFlow usa HTML, CSS y JavaScript vanilla. Sirve esta carpeta como sitio estático y abre `index.html`. Para explorar ambos perfiles, abre **Iniciar sesión**, selecciona **Estudiante** o **Tutor** y usa **Rellenar datos de prueba**.

| Tarea | Dónde probarla |
| --- | --- |
| S2-T07 | Estudiante → Mis cursos. Registra o edita un curso y sus horarios; si se cruzan con otro curso o una sesión de estudio, se muestra un aviso antes de guardar. |
| S2-T08 | Estudiante → Tareas → Nueva actividad. Registra una tarea o evaluación con curso, fecha y hora de entrega, prioridad e importancia. |
| S2-T09 | Estudiante → Tareas → Ordenar por. Ordena los pendientes por prioridad, fecha cercana, fecha lejana o importancia. Las actividades completadas salen de la lista. |
| S2-T10 | Estudiante → Calendarios. Consulta entregas, evaluaciones y sesiones en la semana correspondiente y selecciona un evento para abrir su detalle. |
| S2-T13 | Genera un código en Tutor → Configuración → Código de invitación. Úsalo en Estudiante → Configuración → Vinculación con tutor. Revisa los permisos en Tutor → Mis estudiantes. |
| S2-T18 | Estudiante → campana de Notificaciones. Abre la sección de avisos y muestra los compromisos de los siguientes siete días. |
| S2-T21 | Estudiante → Tutoría → Solicitar tutoría. Elige un horario, revisa la solicitud y envíala. |
| S2-T25 | Estudiante → Tutoría → Ver acuerdos. Abre un compromiso para consultar sus detalles en la misma sección. |
| S2-T27 | Estudiante → Mensajes. Con un tutor vinculado, selecciona la conversación y escribe un mensaje para consultar la respuesta simulada. |
| S2-T29 | Estudiante → Calendarios → Ver carga académica. Compara los compromisos de cada semana e identifica los periodos con mayor carga. |
| S2-T30 | Estudiante → Mis cursos → Ver tareas → Ver detalle. |
| S2-T31 | Estudiante → Inicio. Consulta las actividades pendientes del día; al completarlas dejan de aparecer en el panel. |
| S2-T32 | Estudiante → Tareas → detalle de actividad → Agregar subtarea. Registra pasos con fecha de entrega y marca su avance. |
| S2-T33 | Estudiante → Tareas → detalle de actividad → Programar estudio. Edita el horario desde la sesión del calendario y comprueba la actualización de la vista semanal y los avisos de cruces. |
| S2-T34 | Estudiante → Recursos. Abre los materiales agrupados por curso. |
| S2-T37 | Estudiante → Tareas → selecciona una actividad → Materiales de la actividad. |
| S2-T39 | Estudiante → Configuración → Editar perfil. Actualiza nombre, carrera, ciclo y teléfono; cambia el correo con la contraseña de la cuenta de prueba. |
| S2-T40 | Estudiante → Ayuda / Tutorial. Selecciona un tema para seguir los pasos. |
| S2-T42 | Tutor → Configuración → Perfil del tutor → Editar perfil. Cambia la foto y la descripción, y guarda. |
| S2-T45 | Estudiante → Configuración → Notificaciones → Horario de silencio. Activa el horario de silencio y ajusta las horas. |

Los cursos, las tareas, las evaluaciones, las subtareas, las sesiones, las solicitudes, los mensajes, los enlaces de materiales y las preferencias son datos locales de demostración. Los registros académicos se conservan al recargar desde la misma dirección del navegador. Los avisos se muestran en la campana del panel y la hora se calcula según el navegador.

La vinculación es una demostración de navegador. Abre ambos perfiles desde la misma dirección en el mismo navegador para comprobar el intercambio local. El panel del tutor muestra una copia de los datos autorizados en el momento de aceptar o guardar los permisos.

En **Estudiante → Configuración** también puedes probar el perfil académico, el cierre de ciclo, las preferencias de estudio, el silencio por días y la verificación simulada en dos pasos. El código de acceso se muestra en la página de demostración y caduca en cinco minutos.

En **Calendarios → Simular semana**, revisa la propuesta de redistribución de sesiones y confirma para actualizar la planificación sin cambiar las fechas de entrega. La interfaz se adapta a escritorio, tableta y celular; en pantallas pequeñas el menú y el calendario permiten desplazamiento horizontal dentro de sus secciones.
