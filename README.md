# Agenda dental: demostración de un sistema de citas

Demostración de un sistema de citas para un consultorio dental pequeño. Funciona en el navegador, sin servidor y sin instalar nada.

**Probar la demo:** https://scordovaalfaro-coder.github.io/turnos-consultorio-demo/

> **Alcance:** es una demostración con datos ficticios. El consultorio «Sonrisa Lima», sus profesionales y sus pacientes no existen. No se guarda nada: al recargar la página vuelve al estado inicial.

![Agenda del día por profesional](docs/agenda.jpg)

## Qué se puede hacer

- **Ver la agenda del día por profesional:** una columna por cada uno, con un horario de 9:00 a 19:00, almuerzo y una línea que marca la hora actual de Lima.
- **Distinguir cada cita por su estado:** confirmada, por confirmar, reservada por web, atendida o no asistió.
- **Registrar una cita desde recepción**, con «Nueva cita» o tocando un hueco libre. El sistema solo ofrece horarios donde entra la duración del tratamiento.
- **Reservar como paciente** desde una vista pensada para el celular: elige el tratamiento, el día y la hora, y la cita aparece al momento en la agenda de recepción.
- **Confirmar las citas de mañana:** genera el recordatorio de WhatsApp listo para copiar y marca la cita como confirmada.
- **Cancelar una cita:** el horario vuelve a quedar libre.
- **Indicadores del día:** citas, confirmadas, por confirmar y huecos libres de 30 minutos o más. Todos se calculan a partir de las citas.

## Qué no hace (todavía)

- No envía mensajes de WhatsApp reales; solo prepara el texto.
- No tiene base de datos, usuarios ni inicio de sesión.
- No hay historia clínica ni pagos.

Para un consultorio real, el siguiente paso es conectar esta interfaz a una API con base de datos (por ejemplo Node.js, Express y PostgreSQL, como en [Zona VIP Gym](https://github.com/scordovaalfaro-coder/zona-vip-gym-panel)) y al envío de mensajes.

## Tecnología

HTML, CSS y JavaScript sin frameworks, en un solo archivo. Tipografía DM Sans incluida en `fonts/` (licencia OFL). Funciona en computadora, tablet y celular.

## Cómo se diseñó

La interfaz sigue la guía de pantallas de aplicación de la skill de diseño *Taste* (estilo «accent ladder»): un solo color de marca en marcas pequeñas, tonos pálidos en las áreas y un código distinto para cada estado de cita. Antes de publicarla se revisó con su inspector a 1440, 768 y 390 px.

## Autor

Desarrollado por Bryan Córdova, con asistentes de IA como herramienta de desarrollo. [Portafolio](https://scordovaalfaro-coder.github.io/) · [LinkedIn](https://www.linkedin.com/in/bryan-cordova-dev/)
