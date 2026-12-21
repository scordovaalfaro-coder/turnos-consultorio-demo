# Agenda dental · Sonrisa Lima

[![Pruebas](https://github.com/scordovaalfaro-coder/turnos-consultorio-demo/actions/workflows/pruebas.yml/badge.svg)](https://github.com/scordovaalfaro-coder/turnos-consultorio-demo/actions/workflows/pruebas.yml)

Una agenda para probar los dos lados de una reserva. El paciente elige un horario y recepción puede encontrar la cita, cambiarla de día o cancelarla.

**[Reservar como paciente](https://scordovaalfaro-coder.github.io/turnos-consultorio-demo/#paciente)** · **[Abrir recepción](https://scordovaalfaro-coder.github.io/turnos-consultorio-demo/)**

## Pruébala en un minuto

1. Abre la vista del paciente y elige un tratamiento, un día y una hora. Pulsa **Usar ejemplo** y luego **Reservar**.
2. Pulsa **Ver en la agenda**. La vista de recepción se abre en el día y el profesional de la reserva.
3. Abre la cita y pulsa **Reprogramar**. Cambia la hora y guarda. El turno anterior queda libre cuando se confirma el cambio.
4. En **Lista**, busca el nombre de ejemplo o filtra por **Reservas web**. Abre la cita para cancelarla o usa **Reiniciar** para volver al estado inicial.

Para probar las confirmaciones, selecciona mañana y abre una cita pendiente. Puedes copiar el recordatorio y confirmar la cita. La demo no envía mensajes.

## Decisiones de diseño

- **Siete días en hora de Lima.** La vista de horario separa a los tres profesionales. En pantallas pequeñas se abre una lista con búsqueda por paciente, tratamiento, profesional u hora.
- **Disponibilidad por duración.** Los seis tratamientos duran entre 30 y 90 minutos. Los horarios se calculan cada diez minutos dentro de los intervalos libres, entre las 9 y las 19 h, con una pausa de 13 a 14 h. Un bloque libre puede admitir varias horas de inicio.
- **Una agenda compartida en la pestaña.** Paciente y recepción consultan la misma disponibilidad. Antes de guardar se verifica que el tratamiento quepa completo y que no se superponga con otra cita del profesional.
- **Acciones reversibles antes de guardar.** Cerrar el formulario de reprogramación conserva el turno original. Cancelar una cita o reiniciar la demo requiere confirmación.

## Pruebas

17 pruebas automáticas con Playwright recorren la reserva y la recepción en escritorio y en celular. Comprueban que los horarios respeten la duración de cada tratamiento, las citas existentes, el almuerzo, el cierre y las horas que ya pasaron. También verifican que una reserva aparezca en recepción y ocupe su horario, que reprogramar libere el turno anterior, que cancelar y reiniciar pidan confirmación y que a 360 y 390 px nada se salga de la pantalla. El reloj se fija en hora de Lima para que el resultado no dependa del día en que se ejecuten.

```
npm install
npx playwright install chromium
npm test
```

## Ejecución y alcance

HTML, CSS y JavaScript sin dependencias de ejecución. La tipografía DM Sans se incluye en `fonts/` con licencia OFL. Desde la raíz del repositorio se puede ejecutar `python3 -m http.server 8000` y abrir [localhost](http://localhost:8000).

El consultorio y los datos son ficticios. Usa nombres de ejemplo. Los cambios se mantienen en memoria y se borran al recargar. La demo no incluye cuentas, servidor de reservas, base de datos, pagos ni historias clínicas. Las reservas de distintas pestañas o dispositivos no se sincronizan.

Desarrollado por Bryan Córdova con apoyo de asistentes de IA. [Portafolio](https://scordovaalfaro-coder.github.io/) · [LinkedIn](https://www.linkedin.com/in/bryan-cordova-dev/)
