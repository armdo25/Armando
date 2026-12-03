const dia = document.getElementById('dia');
const hora = document.getElementById('hora-nativa');
const mapa = document.getElementById('parking-map');
const evento = document.getElementById('event');
const controlSensores = document.getElementById('sensor-toggle');
const estadoSensores = document.getElementById('sensor-state');
const contadores = {
    total: document.getElementById('total'),
    ocupados: document.getElementById('ocupados'),
    disponibles: document.getElementById('disponibles'),
    porcentaje: document.getElementById('porcentaje')
};
const maxPorDia = { lunes: 0.86, martes: 0.87, miercoles: 0.68, jueves: 0.90, viernes: 0.85 };
const intervaloSensores = 6000;
const cajones = [];

function calcularProbabilidadOcupado() {
    const [horas, minutos] = (hora.value || hora.defaultValue).split(':').map(Number);
    const horaDecimal = horas + minutos / 60;
    let factorHorario = 0.1;

    if (horaDecimal < 8) {
        factorHorario = Math.max(0, (horaDecimal - 6) / 2);
    } else if (horaDecimal <= 19) {
        const progreso = (horaDecimal - 8) / (19 - 8);
        factorHorario = 1 - progreso * 0.9;
    }

    return maxPorDia[dia.value] * factorHorario;
}

function cambiarEstado(cajon, ocupado) {
    cajon.ocupado = ocupado;
    cajon.boton.classList.toggle('occupied', ocupado);
    cajon.boton.setAttribute('aria-label', 'Cajón ' + cajon.id + ': ' + (ocupado ? 'ocupado' : 'disponible'));
    cajon.boton.title = cajon.boton.getAttribute('aria-label');
}

function actualizarContadores() {
    const total = cajones.length;
    const ocupados = cajones.filter((cajon) => cajon.ocupado).length;
    contadores.total.textContent = total;
    contadores.ocupados.textContent = ocupados;
    contadores.disponibles.textContent = total - ocupados;
    contadores.porcentaje.textContent = (100 * ocupados / total).toLocaleString('es-MX', {
        maximumFractionDigits: 1
    }) + '%';
}

function crearMapa() {
    for (const fila of ['A', 'B', 'C', 'D', 'E']) {
        const columna = document.createElement('section');
        columna.className = 'columna';
        const titulo = document.createElement('h3');
        titulo.textContent = fila;
        titulo.setAttribute('aria-label', 'Fila ' + fila);
        const espacios = document.createElement('div');
        espacios.className = 'espacios';

        for (let numero = 1; numero <= 36; numero++) {
            const boton = document.createElement('button');
            const etiqueta = String(numero).padStart(2, '0');
            const cajon = { id: fila + etiqueta, boton, ocupado: false };
            boton.type = 'button';
            boton.textContent = etiqueta;
            boton.addEventListener('click', () => {
                cambiarEstado(cajon, !cajon.ocupado);
                actualizarContadores();
                evento.textContent = 'Cajón ' + cajon.id + (cajon.ocupado ? ' ocupado.' : ' disponible.');
            });
            cajones.push(cajon);
            espacios.append(boton);
        }

        columna.append(titulo, espacios);
        mapa.append(columna);
    }
}

function generarEscenario() {
    const probabilidad = calcularProbabilidadOcupado();
    for (const cajon of cajones) {
        cambiarEstado(cajon, Math.random() < probabilidad);
    }
    actualizarContadores();
    evento.textContent = 'Escenario de ' + dia.selectedOptions[0].textContent.toLowerCase()
        + ' a las ' + (hora.value || hora.defaultValue) + '.';
}

function simularLectura() {
    const cajon = cajones[Math.floor(Math.random() * cajones.length)];
    const detectado = Math.random() < calcularProbabilidadOcupado();
    if (cajon.ocupado !== detectado) {
        cambiarEstado(cajon, detectado);
        actualizarContadores();
    }
}

function simularCambios() {
    for (let lectura = 0; lectura < 4; lectura++) {
        simularLectura();
    }
}

crearMapa();
generarEscenario();
let temporizador = window.setInterval(simularCambios, intervaloSensores);

dia.addEventListener('change', generarEscenario);
hora.addEventListener('change', generarEscenario);
controlSensores.addEventListener('click', () => {
    if (temporizador !== null) {
        window.clearInterval(temporizador);
        temporizador = null;
        estadoSensores.textContent = 'Sensores simulados en pausa';
        controlSensores.textContent = 'Reanudar simulación';
    } else {
        temporizador = window.setInterval(simularCambios, intervaloSensores);
        estadoSensores.textContent = 'Sensores simulados activos';
        controlSensores.textContent = 'Pausar simulación';
    }
});
