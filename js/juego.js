import Guerrero from "./Guerrero.js";
import Ladron from "./Ladron.js";
import Mago from "./Mago.js";
import Jugador from "./Jugador.js";


const TIPO = {
    MAGO: "Mago",
    GUERRERO: "Guerrero",
    LADRON: "Ladron"
};

const VENTAJAS = { 
    [TIPO.MAGO]: TIPO.GUERRERO,
    [TIPO.GUERRERO]: TIPO.LADRON,
    [TIPO.LADRON]: TIPO.MAGO
};

const ORO_POR_ENEMIGO = 500;

// Estado global del combate
let combateState = null;

function guardarEstado(jugador, rondas) {
    jugador.save();
    localStorage.setItem('rondas', JSON.stringify(rondas));
}

function recuperarEstado() {
    jugador = Jugador.load();
    let rondasGuardadas = localStorage.getItem('rondas');
    if(rondasGuardadas) {
        rondas = JSON.parse(rondasGuardadas);
    }
}


function mostrarMenuInfo(jugador, rondas) {
    let mostrarOro = document.getElementById('oro');
    let mostrarIntentosContratar = document.getElementById('intentosContratar');
    let mostrarUnidadesContratados = document.getElementById('unidadesContratados');
    let mostrarVictorias = document.getElementById('victorias');
    let mostrarDerrotas = document.getElementById('derrotas');
    let mostrarRecuperacion = document.getElementById('recuperar');

    mostrarOro.innerText = jugador.oro;
    mostrarIntentosContratar.innerText = jugador.intentosContratar + "/6";
    mostrarUnidadesContratados.innerText = jugador.unidadesContratados.length + "/5";
    mostrarVictorias.innerText = jugador.victorias + "/" + rondas;
    mostrarDerrotas.innerText = jugador.derrotas + "/2";
    mostrarRecuperacion.innerText = jugador.recuperar ? "Sí" : "No";
}


function bloquearBotones() {
    let botones = document.querySelectorAll("#menu .boton");
    for(let boton of botones) {
        if(boton.id !== "boton-salir") {
            boton.classList.add("inactivo");
        }
    }
}

function desBloquearBotones() {
    let botones = document.querySelectorAll("#menu .boton");
    for(let boton of botones) {
        boton.classList.remove("inactivo");
    }
}

function actualizarEstadoBotones() {
    // Bloquear contratar si no hay intentos
    let botonContratarEl = document.getElementById('boton-contratar');
    if(botonContratarEl) {
        if(jugador.intentosContratar <= 0 || jugador.unidadesContratados.length == 5) {
            botonContratarEl.className = "boton inactivo";
        } else {
            botonContratarEl.className = "boton";
        }
    }

    // Bloquear combatir si no hay unidades vivas
    let unidadesVivas = jugador.unidadesContratados.filter(u => u.PVactual > 0);
    let botonCombatirEl = document.getElementById('boton-combatir');
    let botonFight = document.getElementById("boton-fight");

    if(botonCombatirEl) {
        if(unidadesVivas.length == 0) { // Si jugador no tiene unidades
            botonCombatirEl.className = "boton inactivo";
            if(botonFight) botonFight.className = "boton inactivo";
        } else {
            botonCombatirEl.className = "boton";
            if(botonFight) botonFight.className = "boton";
        }
    }
    // FIN DE PARTIDA: sin unidades y sin intentos
    if (jugador.intentosContratar === 0 && jugador.unidadesContratados.length === 0) {
    // Mostrar ventana de derrota final
    mostrarVentana('ventana-derrota', false);
    bloquearBotones();
}

}

async function dificultad() { // Metodo donde eliges dificultad de juego o puedes recuperar estado de juego si lo has guardado
    bloquearBotones();
    await cargarVentana('ventana-dificultad');
    let botones = document.querySelectorAll("#ventana-dificultad .boton");
    if(localStorage.length < 1) {
        botones[2].classList.add("inactivo");
    } else {
        botones[2].addEventListener("click", function() {
            console.log("Boton recuperar estado");
            recuperarEstado();
            mostrarVentana('ventana-instrucciones');
            mostrarMenuInfo(jugador, rondas);
        });
    }

    botones[0].addEventListener("click", function() {
        mostrarVentana('ventana-instrucciones');
        console.log("Boton facil (2 victorias)")
        rondas = 2;
        mostrarMenuInfo(jugador, rondas);
    });
    botones[1].addEventListener("click", function() {
        mostrarVentana('ventana-instrucciones');
        console.log("Boton dificil (4 victorias)");
        rondas = 4;
        mostrarMenuInfo(jugador, rondas);
    });
}


async function cargarVentana(nombreVentana) {
    const ventanaPrincipal = document.getElementById('ventana-principal');

    try {
        const response = await fetch(`htmls/${nombreVentana}.html`);
        if (!response.ok) throw new Error(`No se pudo cargar ${nombreVentana}`);
        const html = await response.text();
        ventanaPrincipal.innerHTML = html;
    } catch (error) {
        console.error('Error cargando ventana:', error);
        ventanaPrincipal.innerHTML = '<h1>Error al cargar la ventana</h1>';
    }
}

async function mostrarVentana(nombreVentana, desbloquear = true) {
    await cargarVentana(nombreVentana);
    if (desbloquear) desBloquearBotones();
    actualizarEstadoBotones();
}



function generarMercenarioAletorio() {
    let numAleatorio = Math.floor(Math.random() * 100) + 1; // Generamos un número aleatorio del 1 al 100 que representará el porcentaje
    if (numAleatorio <= 20) {
        const mago = new Mago();
        return mago;
    }
    else if (numAleatorio > 50) {
        const guerrero = new Guerrero();
        return guerrero;
    }
    const ladron = new Ladron();
    return ladron;
}


// Función para crear una espera usando Promises
function esperar(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Función async para cargar una unidad en una tarjeta específica
async function cargarUnidad(indice, jugador) {
    let segundos = Math.floor(Math.random() * (5 - 2 + 1)) + 2;
    let msEspera = segundos * 1000;
    await esperar(msEspera);

    // Generar mercenario aleatorio
    const unidad = generarMercenarioAletorio();

    // Obtener elementos de la tarjeta
    const tarjeta = document.querySelectorAll(`#tarjeta-unidad${indice} span`);
    const botonContratar = document.getElementById(`boton-contratar-unidad${indice}`);

    if(!tarjeta.length) return; // Si tarjeta no existe salimos de la función

    // Actualizar tarjeta con información del mercenario
    tarjeta[0].className = `imagen-unidad ${unidad.nombre}`;
    tarjeta[1].innerText = unidad.nombre;
    tarjeta[2].innerText = `ATK: ${unidad.ataque}`;
    tarjeta[3].innerText = `PVs: ${unidad.PVs}`;
    tarjeta[4].innerText = `Coste: ${unidad.coste}`;

    // Configurar disponibilidad del botón
    if(unidad.coste > jugador.oro || jugador.unidadesContratados.length == 5) {
        botonContratar.className = "boton inactivo";
    } else {
        botonContratar.className = "boton";
    }

    // Configurar evento del botón
    botonContratar.onclick = async function() {
        jugador.agregar(unidad);
        mostrarMenuInfo(jugador, rondas);
        await mostrarVentana('ventana-estado');
        mostrarEstadoDetallado(jugador);
    };
}


async function contratar(jugador) {
    // Inicializar todas las tarjetas con spinner
    for (let i = 1; i <= 3; i++) {
        let tarjeta = document.querySelectorAll(`#tarjeta-unidad${i} span`);
        tarjeta[0].className = "spinner";
        tarjeta[1].innerText = "Cargando...";
        tarjeta[2].innerText = "";
        tarjeta[3].innerText = "";
        tarjeta[4].innerText = "";
        let botonUnidad = document.getElementById(`boton-contratar-unidad${i}`);
        botonUnidad.className = "oculto";
    }

    // Cargar las tres unidades en paralelo (cada una con su propio tiempo de espera aleatorio)
    await Promise.all([
        cargarUnidad(1, jugador),
        cargarUnidad(2, jugador),
        cargarUnidad(3, jugador)
    ]);

    // Actualizar estado después de que todas las unidades hayan cargado
    jugador.intentosContratar = jugador.intentosContratar - 1;
    if(jugador.intentosContratar <= 0) jugador.intentosContratar = 0;
    mostrarMenuInfo(jugador, rondas);
    actualizarEstadoBotones();
}


function despedir(jugador) {
    console.log("Unidades Contratados:", jugador.unidadesContratados);
    let tarjetasDespedir = document.querySelectorAll("#ventana-despedir .tarjetas div");
    
    for(let i = 0; i < 5; i++) { // Vaciamos todas las tarjetas
        let tarjeta = tarjetasDespedir[i];
        let elementos = tarjeta.children; // Todos los elementos hijos
        tarjeta.className = `tarjeta-por-defecto`;
        elementos[0].className = "";
        elementos[1].innerText = "Vacío";
        elementos[2].innerText = "";
        elementos[3].innerText = "";
        elementos[4].innerText = "";
        elementos[5].setAttribute("hidden", "true");
        elementos[5].className = "";
    }

    for(let i = 0; i < jugador.unidadesContratados.length; i++) { // Rellenamos las tarjetas con las unidades
        let unidad = jugador.unidadesContratados[i];
        let tarjeta = tarjetasDespedir[i];
        let elementos = tarjeta.children; // Todos los elementos hijos
        tarjeta.className = `tarjeta-personaje-larga`;
        elementos[0].className = `imagen-unidad ${unidad.nombre}`;
        elementos[1].innerText = unidad.nombre;
        elementos[2].innerText = `ATK: ${unidad.ataque}`;
        elementos[3].innerText = `PVs: ${unidad.PVactual}/${unidad.PVs}`;
        elementos[4].innerText = `Ganancia: ${unidad.gananciaAlRetirar}`;
        elementos[5].removeAttribute("hidden");
        elementos[5].className = "boton";
    }

    let botonDespedirUnidad1 = document.getElementById("boton-despedir-unidad1");
        botonDespedirUnidad1.onclick = function() {
            jugador.eliminar(0);
            despedir(jugador);
            mostrarMenuInfo(jugador, rondas);
        }

        let botonDespedirUnidad2 = document.getElementById("boton-despedir-unidad2");
        botonDespedirUnidad2.onclick = function() {
            jugador.eliminar(1);
            despedir(jugador);
            mostrarMenuInfo(jugador, rondas);
        }

        let botonDespedirUnidad3 = document.getElementById("boton-despedir-unidad3");
        botonDespedirUnidad3.onclick = function() {
            jugador.eliminar(2);
            despedir(jugador);
            mostrarMenuInfo(jugador, rondas);
        }

        let botonDespedirUnidad4 = document.getElementById("boton-despedir-unidad4");
        botonDespedirUnidad4.onclick = function() {
            jugador.eliminar(3);
            despedir(jugador);
            mostrarMenuInfo(jugador, rondas);
        }

        let botonDespedirUnidad5 = document.getElementById("boton-despedir-unidad5");
        botonDespedirUnidad5.onclick = function() {
            jugador.eliminar(4);
            despedir(jugador);
            mostrarMenuInfo(jugador, rondas);
        }
}



function generarEjercitoCPU() {
    let cant = Math.floor(Math.random() * (5 - 3 + 1)) + 3;

    let ejercito = [];
    for (let i = 0; i < cant; i++) {
        ejercito.push(generarMercenarioAletorio());
    }
    return ejercito;
}



function calcularDanio(atacante, defensor, esPrimerAtaque = false) {
    let danioBase = atacante.ataque; 
    let modificadorTipo = 1.0;
    let danioAdicionalHabilidad = 0;
    let descripcion = "";

    // Verificar habilidades especiales
    if (atacante.nombre === TIPO.MAGO && esPrimerAtaque && atacante.bolaDeFuego) {
        danioBase = atacante.ataqueBolaDeFuego();
        descripcion = '<strong style="color: yellow;">(Bola de fuego)</strong>'; // Mensaje bola de fuego
    }
    else if (atacante.nombre === TIPO.GUERRERO && atacante.ataquesConcentrados > 0) {
        danioAdicionalHabilidad = atacante.ataqueConcentrado();
        descripcion = `<strong style="color: yellow;">(Ataque concentrado +${danioAdicionalHabilidad} extra)</strong>`;
    }

    // Verificar ventaja de tipo
    if (VENTAJAS[atacante.nombre] === defensor.nombre) {
        modificadorTipo = 1.5; 
        descripcion += ' <strong style="color: green;">[Ventaja de tipo: x1.5]</strong>';
    }

    let danioTotal = Math.floor(danioBase * modificadorTipo + danioAdicionalHabilidad);
    
    // Retornamos objeto con daño y descripción
    return {
        danio: danioTotal,
        descripcion: descripcion
    };
}


function combatir(jugador) {
    // Pasamos al modo interactivo: preparar estado de combate y dejar que el botón FIGHT ejecute un intercambio por clic
    iniciarCombate(jugador);
}


async function iniciarCombate(jugador) {
    let unidadesJugadorDisponibles = jugador.unidadesContratados.filter(u => u.PVactual > 0);

    const unidadesCPU = generarEjercitoCPU();

    combateState = {
        jugador,
        unidadesJugadorDisponibles,
        unidadesCPU,
        indiceJugador: 0,
        derrotasCPU: 0,
        aliadosDerrotados: 0,
        esPrimerAtaqueEnElDuelo: true
    };


    await mostrarVentana('ventana-combatir', false);
    // limpiar info-combate
    const infoDiv = document.getElementById('info-combate');
    if (infoDiv) infoDiv.innerHTML = '';
    actualizarUICombate();

    if (unidadesJugadorDisponibles.length > 0) { // Bloquear todos los botones en el combate
        bloquearBotones();
    }

    const botonFight = document.getElementById("boton-fight");
    botonFight.onclick = function() {
        if (!combateState) return;
        intercambioUnClick();
    }
}


function intercambioUnClick() {
    const state = combateState;
    if (!state) return;
    const unidadJugador = state.unidadesJugadorDisponibles[state.indiceJugador];
    const unidadCPU = state.unidadesCPU[0];
    const infoDiv = document.getElementById('info-combate');

    if (!unidadJugador || !unidadCPU) return;

    // Limpiar console de combate (solo mostrar el intercambio actual)
    let mensajes = [];

    // Ataque del jugador
    const ataqueJ = calcularDanio(unidadJugador, unidadCPU, state.esPrimerAtaqueEnElDuelo);
    const danioJ = ataqueJ.danio;
    unidadCPU.PVactual -= danioJ;
    if (unidadCPU.PVactual < 0) unidadCPU.PVactual = 0;
    mensajes.push(`Tu ${unidadJugador.nombre} ataca ${ataqueJ.descripcion} y hace <strong>${danioJ} daño</strong> a ${unidadCPU.nombre}. (${unidadCPU.PVactual}/${unidadCPU.PVs} PVs)`);

    // Si la unidad CPU muere
    if (unidadCPU.PVactual <= 0) {
        state.derrotasCPU++;
        state.unidadesCPU.shift();
        mensajes.push(`<strong style="color: gold;">¡${unidadJugador.nombre} derrotó a ${unidadCPU.nombre}!</strong>`);
        state.esPrimerAtaqueEnElDuelo = true;
        actualizarUICombate();
        // Mostrar mensajes y luego hacer la verificación
        if (infoDiv) infoDiv.innerHTML = mensajes.map(m => `<div>${m}</div>`).join('');
        chequearFinCombate();
        return;
    }

    // Respuesta del CPU
    const ataqueC = calcularDanio(unidadCPU, unidadJugador, true);
    const danioC = ataqueC.danio;
    let danioFinal = danioC;
    let mensajeEsquiva = "";
        
    if (unidadJugador.nombre === TIPO.LADRON && unidadJugador.usosEsquiva > 0) {
        if (unidadJugador.esquiva()) {
            danioFinal = 0;
            mensajeEsquiva = " <strong style='color: yellow;'>[ESQUIVADO]</strong>";
        }
    }
        
    unidadJugador.PVactual -= danioFinal;
    if (unidadJugador.PVactual < 0) unidadJugador.PVactual = 0;
    mensajes.push(`${unidadCPU.nombre} ataca ${ataqueC.descripcion} y hace <strong>${danioFinal} daño</strong> a tu ${unidadJugador.nombre}.${mensajeEsquiva} (${unidadJugador.PVactual}/${unidadJugador.PVs} PVs)`);

    if (unidadJugador.PVactual <= 0) {
        state.indiceJugador++;
        state.aliadosDerrotados++;
        mensajes.push(`<strong style="color: red;">¡Tu ${unidadJugador.nombre} ha caído!</strong>`);
        state.esPrimerAtaqueEnElDuelo = true;
    } else {
        state.esPrimerAtaqueEnElDuelo = false;
    }

    // LIMPIAR Y MOSTRAR SOLO ESTOS MENSAJES
    if (infoDiv) infoDiv.innerHTML = mensajes.map(m => `<div>${m}</div>`).join('');
    
    
    actualizarUICombate();
    chequearFinCombate();
}

function actualizarUICombate() {
    if (!combateState) return;
    const state = combateState;
    const infoEnem = document.getElementById('enemigas-derrotadas');
    const infoAliados = document.getElementById('aliados-derrotados');
    if (infoEnem) infoEnem.innerText = state.derrotasCPU;
    if (infoAliados) infoAliados.innerText = state.aliadosDerrotados;

    // Rellenar las dos tarjetas de la sección ronda
    const tarjetas = document.querySelectorAll('#ronda-unidades-actuales .tarjeta-personaje');
    if (tarjetas.length < 2) return;
    const left = tarjetas[0];
    const right = tarjetas[1];
    // limpiar
    left.querySelectorAll('span').forEach(s => s.innerText = '');
    right.querySelectorAll('span').forEach(s => s.innerText = '');

    const unidadJugador = state.unidadesJugadorDisponibles[state.indiceJugador];
    const unidadCPU = state.unidadesCPU[0];

    if (unidadJugador) {
        const spans = left.querySelectorAll('span');
        spans[0].className = `imagen-unidad ${unidadJugador.nombre}`;
        spans[1].innerText = unidadJugador.nombre;
        spans[2].innerText = `PVs: ${unidadJugador.PVactual}/${unidadJugador.PVs}`;
        if(unidadJugador.nombre === "Guerrero") {
            spans[3].innerText = `Atk concentrados: ${unidadJugador.ataquesConcentrados}`;
        } else if(unidadJugador.nombre === "Ladron") {
            spans[3].innerText = `Esquivas: ${unidadJugador.usosEsquiva}`;
        } else if(unidadJugador.nombre === "Mago") {
            spans[3].innerText = `Bola de fuego: ${unidadJugador.bolaDeFuego ? "Sí" : "No"}`; // Si tiene bola de fuego mostramos sí y no en caso contrario
        }
    } else {
        left.querySelectorAll('span')[0].className = 'imagen-unidad';
        left.querySelectorAll('span')[1].innerText = 'Sin unidad';
    }

    if (unidadCPU) {
        const spans = right.querySelectorAll('span');
        spans[0].className = `imagen-unidad ${unidadCPU.nombre}`;
        spans[1].innerText = unidadCPU.nombre;
        spans[2].innerText = `PVs: ${unidadCPU.PVactual}/${unidadCPU.PVs}`;
        if(unidadCPU.nombre === "Guerrero") {
            spans[3].innerText = `Atk concentrados: ${unidadCPU.ataquesConcentrados}`;
        } else if(unidadCPU.nombre === "Ladron") {
            spans[3].innerText = `Esquivas: ${unidadCPU.usosEsquiva}`;
        } else if(unidadCPU.nombre === "Mago") {
            spans[3].innerText = `Bola de fuego: ${unidadCPU.bolaDeFuego ? "Sí" : "No"}`; // Si tiene bola de fuego mostramos sí y no en caso contrario
        }
    } else {
        right.querySelectorAll('span')[0].className = 'imagen-unidad';
        right.querySelectorAll('span')[1].innerText = 'Sin enemigo';
    }
}

async function chequearFinCombate() {
    const state = combateState;
    if (!state) return;
    const jugador = state.jugador;
    const infoDiv = document.getElementById('info-combate');

    // VICTORIA
    if (state.unidadesCPU.length === 0) {
        actualizarEstadoBotones();

        const oroGanado = state.derrotasCPU * ORO_POR_ENEMIGO;
        jugador.oro += oroGanado;
        jugador.victorias++;
        jugador.intentosContratar = 6;
        jugador.recuperar = true;

        let mensajeFinal = `<div><strong style="color: lime; font-size: 1.2em;">¡HAS GANADO EL COMBATE!</strong></div>`;
        mensajeFinal += `<div style="color: gold;">+${oroGanado} oro</div>`;
        if (infoDiv) infoDiv.innerHTML += mensajeFinal;

        mostrarMenuInfo(jugador, rondas);
        combateState = null;
        const botonFight = document.getElementById('boton-fight');
        if (botonFight) botonFight.onclick = null;
        desBloquearBotones();
        if(jugador.victorias == rondas) {
            await mostrarVentana('ventana-victoria');
            bloquearBotones();
        }
        return;
    }

    // DERROTA
    if (state.indiceJugador >= state.unidadesJugadorDisponibles.length) {
        actualizarEstadoBotones();
        const oroGanado = state.derrotasCPU * ORO_POR_ENEMIGO;
        jugador.oro += oroGanado;
        jugador.derrotas++;
        jugador.intentosContratar = 6;
        jugador.recuperar = true;

        let mensajeFinal = `<div><strong style="color: red; font-size: 1.2em;">HAS PERDIDO EL COMBATE</strong></div>`;
        mensajeFinal += `<div style="color: gold;">+${oroGanado} oro (consuelo)</div>`;
        if (infoDiv) infoDiv.innerHTML += mensajeFinal;

        mostrarMenuInfo(jugador, rondas);
        combateState = null;
        const botonFight = document.getElementById('boton-fight');
        if (botonFight) botonFight.onclick = null;
        desBloquearBotones();
        if(jugador.derrotas == 2) {
            await mostrarVentana('ventana-derrota');
            bloquearBotones();
        }
        return;
    }
}



function recuperarse(jugador) {
    jugador.recuperarEjercito();
    mostrarEstadoDetallado(jugador);
}


function mostrarEstadoDetallado(jugador) {
    console.log("Unidades Contratados:", jugador.unidadesContratados);
    let botonRecuperarse = document.getElementById("boton-recuperarse");
    if(!jugador.recuperar) botonRecuperarse.classList.add("inactivo");
    else botonRecuperarse.classList.remove("inactivo");
    botonRecuperarse.onclick = function() {
        recuperarse(jugador);
    }
    let tarjetasEstado = document.querySelectorAll("#ventana-estado .tarjetas div");
    for(let i = 0; i < 5; i++) {
        let tarjeta = tarjetasEstado[i];
        let spans = tarjeta.children;
        tarjeta.className = "tarjeta-por-defecto";
        spans[0].className = "imagen-unidad";
        spans[1].innerText = "Vacío";
        spans[2].innerText = "";
        spans[3].innerText = "";
    }


    for(let i = 0; i < jugador.unidadesContratados.length; i++) {
        let unidad = jugador.unidadesContratados[i];
        let tarjeta = tarjetasEstado[i];
        let spans = tarjeta.querySelectorAll("span");
        tarjeta.className = `tarjeta-personaje-larga`;
        spans[0].className = `imagen-unidad ${unidad.nombre}`;
        spans[1].innerText = unidad.nombre;
        spans[2].innerText = `ATK: ${unidad.ataque}`;
        spans[3].innerText = `PVs: ${unidad.PVactual}/${unidad.PVs}`;
    }
}









// INICIO DE JUEGO

let jugador = new Jugador();

let rondas = 0;

dificultad();



/* --------------- Eventos para cada boton del menu ----------------- */

let botonContratar = document.getElementById('boton-contratar');
botonContratar.addEventListener("click", async function() {
    await mostrarVentana('ventana-contratar');
    contratar(jugador);
});

let botonDespedir = document.getElementById('boton-despedir');
botonDespedir.addEventListener("click", async function() {
    await mostrarVentana('ventana-despedir');
    despedir(jugador);
});

let botonCombatir = document.getElementById('boton-combatir');
botonCombatir.addEventListener("click", function() {
    combatir(jugador);  // combatir() dentro llamará a iniciarCombate() que mostrará ventana
});

let botonEstado = document.getElementById('boton-estado');
botonEstado.addEventListener("click", async function() {
    await mostrarVentana('ventana-estado');
    mostrarEstadoDetallado(jugador);
});

let botonGuardarEstado = document.getElementById('boton-guardar-estado');
botonGuardarEstado.addEventListener("click", function() {
    guardarEstado(jugador, rondas);
    let modalEstado = document.getElementById('modal-estado');
    modalEstado.classList.remove('oculto');
    setTimeout(() => {
        modalEstado.classList.add('oculto');
    }, 2000);
    
});



let botonSalir = document.getElementById('boton-salir');
botonSalir.addEventListener("click", function() {
    let modalSalir = document.getElementById("modal-salir");
    modalSalir.classList.remove("oculto");
    
    let modalSalirNo = document.getElementById("modal-salir-no");
    modalSalirNo.onclick = function() {
        modalSalir.classList.add("oculto");
    };

    let modalSalirSi = document.getElementById("modal-salir-si"); 
    modalSalirSi.onclick = function() {
        location.reload();
    }
});


