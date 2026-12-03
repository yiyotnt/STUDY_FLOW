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
| S2-T13 | Genera un código en Tutor → Configuración → Código de invitación. Úsalo en Estudiante → Configuración → Vinculación con tutor. Revisa los permisos en Tutor → Mis estudiantes. |
| S2-T18 | Estudiante → campana de Notificaciones. Abre la sección de avisos y muestra los compromisos de los siguientes siete días. |
| S2-T21 | Estudiante → Tutoría → Solicitar tutoría. Elige un horario, revisa la solicitud y envíala. |
| S2-T25 | Estudiante → Tutoría → Ver acuerdos. Abre un compromiso para consultar sus detalles en la misma sección. |
| S2-T27 | Estudiante → Mensajes. Escribe un mensaje para consultar la respuesta simulada. |
| S2-T30 | Estudiante → Mis cursos → Ver tareas → Ver detalle. |
| S2-T34 | Estudiante → Recursos. Abre los materiales agrupados por curso. |
| S2-T37 | Estudiante → Tareas → selecciona una actividad → Materiales de la actividad. |
| S2-T40 | Estudiante → Ayuda / Tutorial. Selecciona un tema para seguir los pasos. |
| S2-T42 | Tutor → Configuración → Perfil del tutor → Editar perfil. Cambia la foto y la descripción, y guarda. |
| S2-T45 | Estudiante → Configuración → Notificaciones → Horario de silencio. Activa el horario de silencio y ajusta las horas. |

Las solicitudes, los mensajes, los enlaces de materiales, el horario de silencio y el perfil del tutor son datos locales de demostración. Los avisos se muestran en la campana del panel y la hora se calcula según el navegador.

La vinculación es una demostración de navegador. Abre ambos perfiles desde la misma dirección en el mismo navegador para comprobar el intercambio local. El panel del tutor muestra una copia de los datos autorizados en el momento de aceptar o guardar los permisos.

En **Estudiante → Configuración** también puedes probar el perfil académico, el cierre de ciclo, las preferencias de estudio, el silencio por días y la verificación simulada en dos pasos. El código de acceso se muestra en la página de demostración y caduca en cinco minutos.
