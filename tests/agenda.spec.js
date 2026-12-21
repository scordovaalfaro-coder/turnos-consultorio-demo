// Pruebas de la agenda dental (escritorio).
// El reloj se fija en hora de Lima para que los horarios disponibles sean siempre los mismos.
// "Hoy" es el lunes 21 de diciembre de 2026; el día 1 es "mañana" y trae citas de ejemplo.
import { test, expect } from '@playwright/test';

const LUNES = '2026-12-21';

async function abrir(page, { hora = '08:00', ruta = '/' } = {}) {
  await page.clock.install({ time: new Date(`${LUNES}T${hora}:00-05:00`) });
  await page.goto(ruta);
}

// Elige tratamiento y día en el formulario del paciente (p) o de recepción (b).
async function elegir(page, f, { tratamiento, dia }) {
  if (tratamiento) await page.locator(`#${f}-tr label`, { hasText: new RegExp(`^${tratamiento}$`) }).click();
  if (dia !== undefined) await page.locator(`#${f}-day label`).filter({ has: page.locator(`input[value="${dia}"]`) }).click();
}

const franjas = (page, f) => page.locator(`#${f}-period button`);
const horas = (page, f) => page.locator(`#${f}-hour input`).evaluateAll((els) => els.map((e) => Number(e.value)));
const min = (texto) => { const [h, m] = texto.split(':').map(Number); return h * 60 + m; };

async function abrirPaciente(page) {
  await page.getByRole('button', { name: 'Vista del paciente' }).first().click();
  await expect(page.locator('#d-pat')).toBeVisible();
}

async function verDia(page, dia) {
  await page.locator(`#week [data-day="${dia}"]`).click();
}

test.describe('Carga inicial', () => {
  test('muestra siete días, los indicadores y no tiene errores', async ({ page }) => {
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
    await abrir(page);
    await expect(page.locator('#week button')).toHaveCount(7);
    await expect(page.locator('#dateline')).toContainText('lunes, 21 de diciembre');
    await expect(page.locator('#kpis')).toContainText('Citas');
    await expect(page.locator('#cols .colh b')).toHaveText(['Dra. Lucía Ríos', 'Dr. Martín Salas', 'Lic. Ana Huerta']);
    expect(errores).toEqual([]);
  });

  test('mañana tiene 9 citas, 3 por confirmar y 2 reservas web', async ({ page }) => {
    await abrir(page);
    await verDia(page, 1);
    await expect(page.locator('#kpis .kpi').nth(0)).toContainText('9');
    await expect(page.locator('#kpis .kpi').nth(2)).toContainText('3');
    await expect(page.locator('#pend li')).toHaveCount(3);
    await expect(page.locator('#web li')).toHaveCount(2);
  });
});

test.describe('Disponibilidad', () => {
  test('respeta la duración del tratamiento y las citas existentes', async ({ page }) => {
    await abrir(page);
    await abrirPaciente(page);
    // Dr. Salas mañana: endodoncia 10:00–11:30 y control 15:00–15:30.
    // Una endodoncia (90 min) solo cabe a las 11:30 antes del almuerzo y de 15:30 a 17:30 en la tarde.
    await elegir(page, 'p', { tratamiento: 'Endodoncia', dia: 1 });
    await expect(franjas(page, 'p')).toHaveText(['Mañana (1)', 'Tarde (13)']);
    await franjas(page, 'p').nth(0).click();
    expect(await horas(page, 'p')).toEqual([min('11:30')]);
    await franjas(page, 'p').nth(1).click();
    const tarde = await horas(page, 'p');
    expect(tarde[0]).toBe(min('15:30'));
    expect(tarde.at(-1)).toBe(min('17:30'));
  });

  test('no ofrece horarios que se crucen con el almuerzo ni con el cierre', async ({ page }) => {
    await abrir(page);
    await abrirPaciente(page);
    // El miércoles no tiene citas: limpieza de 40 min entre 9:00–12:20 y 14:00–18:20.
    await elegir(page, 'p', { tratamiento: 'Limpieza', dia: 2 });
    await expect(franjas(page, 'p')).toHaveText(['Mañana (21)', 'Tarde (27)']);
    await franjas(page, 'p').nth(0).click();
    const manana = await horas(page, 'p');
    expect(manana[0]).toBe(min('9:00'));
    expect(manana.at(-1) + 40).toBeLessThanOrEqual(min('13:00'));
    await franjas(page, 'p').nth(1).click();
    const tarde = await horas(page, 'p');
    expect(tarde[0]).toBe(min('14:00'));
    expect(tarde.at(-1) + 40).toBeLessThanOrEqual(min('19:00'));
  });

  test('hoy no ofrece horas que ya pasaron', async ({ page }) => {
    await abrir(page, { hora: '12:05' });
    await page.getByRole('button', { name: 'Nueva cita' }).first().click();
    // Evaluación con la Dra. Ríos: lo primero libre después de las 12:05 es a las 14:00.
    await elegir(page, 'b', { tratamiento: 'Evaluación', dia: 0 });
    await expect(franjas(page, 'b')).toHaveText(['Mañana (0)', 'Tarde (12)']);
    await expect(franjas(page, 'b').nth(0)).toBeDisabled();
    expect((await horas(page, 'b'))[0]).toBe(min('14:00'));
  });
});

test.describe('Reserva del paciente', () => {
  test('la reserva aparece en recepción y ocupa su horario', async ({ page }) => {
    await abrir(page);
    await abrirPaciente(page);
    await elegir(page, 'p', { tratamiento: 'Limpieza', dia: 1 });
    await expect(franjas(page, 'p')).toHaveText(['Mañana (10)', 'Tarde (20)']);
    await page.locator('#p-hour label', { hasText: /^9:40$/ }).click();
    await page.getByRole('button', { name: 'Usar ejemplo' }).last().click();
    await page.getByRole('button', { name: 'Reservar', exact: true }).click();
    await expect(page.locator('#p-done-txt')).toContainText('Alex Luna · Limpieza');
    await expect(page.locator('#p-done-txt')).toContainText('de 9:40 a 10:20 con Lic. Ana Huerta');
    await page.getByRole('button', { name: 'Ver en la agenda' }).click();
    await expect(page.locator('#cols [data-ev]', { hasText: 'Alex Luna' })).toBeVisible();
    await expect(page.locator('#web li')).toHaveCount(3);
    // El bloque 9:40–10:20 ya no se ofrece: en la mañana quedan 10:20 y 11:40–12:20.
    await abrirPaciente(page);
    await elegir(page, 'p', { tratamiento: 'Limpieza', dia: 1 });
    await expect(franjas(page, 'p')).toHaveText(['Mañana (6)', 'Tarde (20)']);
    await franjas(page, 'p').nth(0).click();
    expect(await horas(page, 'p')).not.toContain(min('9:40'));
  });

  test('pide un nombre antes de reservar', async ({ page }) => {
    await abrir(page);
    await abrirPaciente(page);
    await page.getByRole('button', { name: 'Reservar', exact: true }).click();
    await expect(page.locator('#p-msg')).toHaveText('Escribe un nombre ficticio o usa el ejemplo.');
    await expect(page.locator('#p-done')).toBeHidden();
  });

  test('el enlace #paciente abre la reserva directamente', async ({ page }) => {
    await abrir(page, { ruta: '/#paciente' });
    await expect(page.locator('#d-pat')).toBeVisible();
    await expect(page.locator('#p-tr input:checked')).toHaveValue('limp');
  });
});

test.describe('Recepción', () => {
  async function abrirCita(page, nombre) {
    await page.locator('#cols [data-ev]', { hasText: nombre }).click();
    await expect(page.locator('#de-h')).toHaveText(nombre);
  }

  test('reprogramar mueve la cita y libera el horario anterior', async ({ page }) => {
    await abrir(page);
    await verDia(page, 1);
    await abrirCita(page, 'Óscar Ruiz');
    await page.locator('#de-acts').getByRole('button', { name: 'Reprogramar' }).click();
    await expect(page.locator('#db-h')).toHaveText('Reprogramar cita');
    // Guardar sin cambios no hace nada.
    await page.getByRole('button', { name: 'Guardar cambio' }).click();
    await expect(page.locator('#b-msg')).toHaveText('Elige otra hora, fecha o tratamiento para reprogramar.');
    await elegir(page, 'b', { dia: 2 });
    await page.getByRole('button', { name: 'Guardar cambio' }).click();
    await expect(page.locator('#toast')).toContainText('Cita reprogramada');
    await expect(page.locator('#cols [data-ev]', { hasText: 'Óscar Ruiz' })).toHaveCount(1);
    await expect(page.locator('#dateline')).toContainText('miércoles');
    await verDia(page, 1);
    await expect(page.locator('#cols [data-ev]', { hasText: 'Óscar Ruiz' })).toHaveCount(0);
    await expect(page.locator('#cols [data-free]', { hasText: 'Libre 9:30' })).toHaveCount(1);
  });

  test('cerrar la reprogramación conserva la cita original', async ({ page }) => {
    await abrir(page);
    await verDia(page, 1);
    await abrirCita(page, 'Óscar Ruiz');
    await page.locator('#de-acts').getByRole('button', { name: 'Reprogramar' }).click();
    await elegir(page, 'b', { dia: 3 });
    await page.locator('#d-book').getByRole('button', { name: 'Cancelar' }).click();
    await expect(page.locator('#cols [data-ev]', { hasText: '10:00 · Óscar Ruiz' })).toHaveCount(1);
  });

  test('cancelar pide confirmación y reiniciar restaura los datos', async ({ page }) => {
    await abrir(page);
    await verDia(page, 1);
    await abrirCita(page, 'Hugo Benítez');
    await page.locator('#de-acts').getByRole('button', { name: 'Cancelar cita' }).click();
    await expect(page.locator('#de-h')).toHaveText('¿Cancelar la cita?');
    await page.getByRole('button', { name: 'Conservar cita' }).click();
    await expect(page.locator('#cols [data-ev]', { hasText: 'Hugo Benítez' })).toHaveCount(1);

    await abrirCita(page, 'Hugo Benítez');
    await page.locator('#de-acts').getByRole('button', { name: 'Cancelar cita' }).click();
    await page.getByRole('button', { name: 'Sí, cancelar' }).click();
    await expect(page.locator('#toast')).toContainText('Se liberó el horario');
    await expect(page.locator('#cols [data-ev]', { hasText: 'Hugo Benítez' })).toHaveCount(0);

    await page.getByRole('button', { name: 'Reiniciar' }).click();
    await expect(page.locator('#de-h')).toHaveText('¿Reiniciar la demo?');
    await page.getByRole('button', { name: 'Reiniciar demo' }).click();
    await verDia(page, 1);
    await expect(page.locator('#cols [data-ev]', { hasText: 'Hugo Benítez' })).toHaveCount(1);
  });

  test('el recordatorio usa los datos de la cita y la confirma', async ({ page }) => {
    await abrir(page);
    await verDia(page, 1);
    await page.getByRole('button', { name: 'Recordatorio para Teresa Gómez' }).click();
    await expect(page.locator('#dr-msg')).toContainText('Hola, Teresa.');
    await expect(page.locator('#dr-msg')).toContainText('martes, 22 de diciembre a las 9:00');
    await page.getByRole('button', { name: 'Confirmar cita' }).click();
    await expect(page.locator('#toast')).toContainText('Cita confirmada · Teresa Gómez');
    await expect(page.locator('#pend li')).toHaveCount(2);
    await expect(page.locator('#kpis .kpi').nth(2)).toContainText('2');
  });

  test('la lista busca por paciente y filtra por estado', async ({ page }) => {
    await abrir(page);
    await verDia(page, 1);
    await page.locator('#search').fill('nadia');
    await expect(page.locator('#count')).toHaveText('1 de 9 citas');
    await expect(page.locator('#matches li')).toContainText('Nadia Castro');
    await page.locator('#search').fill('');
    await page.locator('#status').selectOption('pend');
    await expect(page.locator('#count')).toHaveText('3 de 9 citas');
    await page.locator('#status').selectOption('web');
    await expect(page.locator('#count')).toHaveText('2 de 9 citas');
  });
});
