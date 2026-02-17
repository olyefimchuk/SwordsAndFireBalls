import Guerrero from "./Guerrero.js";
import Ladron from "./Ladron.js";
import Mago from "./Mago.js";
import Jugador from "./Jugador.js";


const TIPO = {
    MAGO: "Mago",
    GUERRERO: "Guerrero",
    LADRON: "Ladrón"
};

const VENTAJAS = { 
    [TIPO.MAGO]: TIPO.GUERRERO,
    [TIPO.GUERRERO]: TIPO.LADRON,
    [TIPO.LADRON]: TIPO.MAGO
};

const ORO_POR_ENEMIGO = 500;

// Estado global del combate - IMPORTANTE: necesario para que funcione el combate interactivo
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
    if(jugador.intentosContratar <= 0) botonContratar.className = "boton inactivo";
    else botonContratar.className = "boton";
    
    // Bloquear combatir si no hay unidades vivas
    let unidadesVivas = jugador.unidadesContratados.filter(u => u.PVactual > 0);
    if(unidadesVivas.length === 0) botonCombatir.className = "boton inactivo";
    else botonCombatir.className = "boton";
}

function dificultad() { // Metodo donde eliges dificultad de juego o puedes recuperar estado de juego si lo has guardado
    bloquearBotones();
    let botones = document.querySelectorAll("#ventana-dificultad .boton");
    if(localStorage.length < 1) {
        botones[2].classList.add("inactivo");
    } else {
        botones[2].addEventListener("click", function() {
            console.log("Boton recuperar estado");
            recuperarEstado();
            mostrarVentana(ventanaInstrucciones);
            mostrarMenuInfo(jugador, rondas);
        });
    }
    
    let ventanaInstrucciones = document.getElementById('ventana-instrucciones');

    botones[0].addEventListener("click", function() {
        mostrarVentana(ventanaInstrucciones);
        console.log("Boton facil (2 victorias)")
        rondas = 2;
        mostrarMenuInfo(jugador, rondas);
    });
    botones[1].addEventListener("click", function() {
        mostrarVentana(ventanaInstrucciones);
        console.log("Boton dificil (4 victorias)");
        rondas = 4;
        mostrarMenuInfo(jugador, rondas);
    });
}


function ocultarVentanas() {
    let ventanaDificultad = document.getElementById('ventana-dificultad');
    ventanaDificultad.classList.add('oculto');

    let ventanaInstrucciones = document.getElementById('ventana-instrucciones');
    ventanaInstrucciones.classList.add('oculto');

    let ventanaContratar = document.getElementById('ventana-contratar');
    ventanaContratar.classList.add('oculto');
    
    let ventanaDespedir = document.getElementById('ventana-despedir');
    ventanaDespedir.classList.add('oculto');

    let ventanaCombatir = document.getElementById('ventana-combatir');
    ventanaCombatir.classList.add('oculto');

    let ventanaEstado = document.getElementById('ventana-estado');
    ventanaEstado.classList.add('oculto');
}


function mostrarVentana(ventana) {
    ocultarVentanas();
    desBloquearBotones();
    ventana.classList.remove('oculto');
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


function contratar(jugador) {
    
    // Limpiamos contenido de las tarjetas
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
    
    
    let segundosUnidad1 = Math.floor(Math.random() * (5 - 2 + 1)) + 2; // Un número aleatorio de 2 a 5 que representa segundos
    let msUnidad1 = segundosUnidad1 * 1000; // Convertimos de segundos a milisegundos
    setTimeout(() => {
        let unidad1 = generarMercenarioAletorio();
        let tarjetaUnidad1 = document.querySelectorAll("#tarjeta-unidad1 span");
        tarjetaUnidad1[0].className = `imagen-unidad ${unidad1.nombre}`;
        tarjetaUnidad1[1].innerText = unidad1.nombre;
        tarjetaUnidad1[2].innerText = `ATK: ${unidad1.ataque}`;
        tarjetaUnidad1[3].innerText = `PVs: ${unidad1.PVs}`;
        tarjetaUnidad1[4].innerText = `Coste: ${unidad1.coste}`;
        let botonContratarUnidad1 = document.getElementById('boton-contratar-unidad1');
        if(unidad1.coste > jugador.oro || jugador.unidadesContratados.length == 5) botonContratarUnidad1.className = "boton inactivo";
        else botonContratarUnidad1.className = "boton";
        botonContratarUnidad1.onclick = function() {
            jugador.agregar(unidad1);
            mostrarMenuInfo(jugador, rondas);
            mostrarVentana(ventanaEstado);
            mostrarEstadoDetallado(jugador);
        };
    }, msUnidad1)
    

    let segundosUnidad2 = Math.floor(Math.random() * (5 - 2 + 1)) + 2; // Un número aleatorio de 2 a 5 que representa segundos
    let msUnidad2 = segundosUnidad2 * 1000; // Convertimos de segundos a milisegundos
    setTimeout(() => {
        let unidad2 = generarMercenarioAletorio();
        let tarjetaUnidad2 = document.querySelectorAll("#tarjeta-unidad2 span");
        tarjetaUnidad2[0].className = `imagen-unidad ${unidad2.nombre}`;
        tarjetaUnidad2[1].innerText = unidad2.nombre;
        tarjetaUnidad2[2].innerText = `ATK: ${unidad2.ataque}`;
        tarjetaUnidad2[3].innerText = `PVs: ${unidad2.PVs}`;
        tarjetaUnidad2[4].innerText = `Coste: ${unidad2.coste}`;
        let botonContratarUnidad2 = document.getElementById('boton-contratar-unidad2');
        if(unidad2.coste > jugador.oro || jugador.unidadesContratados.length == 5) botonContratarUnidad2.className = "boton inactivo";
        else botonContratarUnidad2.className = "boton";
        botonContratarUnidad2.onclick = function() {
            jugador.agregar(unidad2);
            mostrarMenuInfo(jugador, rondas);
            mostrarVentana(ventanaEstado);
            mostrarEstadoDetallado(jugador);
        };
    }, msUnidad2)
    
    
    let segundosUnidad3 = Math.floor(Math.random() * (5 - 2 + 1)) + 2; // Un número aleatorio de 2 a 5 que representa segundos
    let msUnidad3 = segundosUnidad3 * 1000; // Convertimos de segundos a milisegundos
    setTimeout(() => {
        let unidad3 = generarMercenarioAletorio();
        let tarjetaUnidad3 = document.querySelectorAll("#tarjeta-unidad3 span");
        tarjetaUnidad3[0].className = `imagen-unidad ${unidad3.nombre}`;
        tarjetaUnidad3[1].innerText = unidad3.nombre;
        tarjetaUnidad3[2].innerText = `ATK: ${unidad3.ataque}`;
        tarjetaUnidad3[3].innerText = `PVs: ${unidad3.PVs}`;
        tarjetaUnidad3[4].innerText = `Coste: ${unidad3.coste}`;
        let botonContratarUnidad3 = document.getElementById('boton-contratar-unidad3');
        if(unidad3.coste > jugador.oro || jugador.unidadesContratados.length == 5) botonContratarUnidad3.className = "boton inactivo";
        else botonContratarUnidad3.className = "boton";
        botonContratarUnidad3.onclick = function() {
            jugador.agregar(unidad3);
            mostrarMenuInfo(jugador, rondas);
            mostrarVentana(ventanaEstado);
            mostrarEstadoDetallado(jugador);
        };
    }, msUnidad3)
    
    jugador.intentosContratar = jugador.intentosContratar - 1;
    if(jugador.intentosContratar <= 0) jugador.intentosContratar = 0;
    mostrarMenuInfo(jugador, rondas);
    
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
            mostrarVentana(ventanaDespedir);
            despedir(jugador);
            mostrarMenuInfo(jugador, rondas);
        }

        let botonDespedirUnidad2 = document.getElementById("boton-despedir-unidad2");
        botonDespedirUnidad2.onclick = function() {
            jugador.eliminar(1);
            mostrarVentana(ventanaDespedir);
            despedir(jugador);
            mostrarMenuInfo(jugador, rondas);
        }

        let botonDespedirUnidad3 = document.getElementById("boton-despedir-unidad3");
        botonDespedirUnidad3.onclick = function() {
            jugador.eliminar(2);
            mostrarVentana(ventanaDespedir);
            despedir(jugador);
            mostrarMenuInfo(jugador, rondas);
        }

        let botonDespedirUnidad4 = document.getElementById("boton-despedir-unidad4");
        botonDespedirUnidad4.onclick = function() {
            jugador.eliminar(3);
            mostrarVentana(ventanaDespedir);
            despedir(jugador);
            mostrarMenuInfo(jugador, rondas);
        }

        let botonDespedirUnidad5 = document.getElementById("boton-despedir-unidad5");
        botonDespedirUnidad5.onclick = function() {
            jugador.eliminar(4);
            mostrarVentana(ventanaDespedir);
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
    let descripcion = "(Ataque normal)";

    // Verificar habilidades especiales
    if (atacante.nombre === TIPO.MAGO && esPrimerAtaque && atacante.bolaDeFuego) {
        danioBase = 60;
        atacante.ataqueBolaDeFuego();
        descripcion = "(Bola de fuego)";
    }
    else if (atacante.nombre === TIPO.GUERRERO && atacante.cantidadAtaquesConcentrados > 0) {
        danioAdicionalHabilidad = atacante.ataqueConcentrado();
        descripcion = `(Ataque concentrado +${danioAdicionalHabilidad} extra)`;
    }

    // Verificar ventaja de tipo (Rock-Paper-Scissors)
    if (VENTAJAS[atacante.nombre] === defensor.nombre) {
        modificadorTipo = 1.5; 
        descripcion += " [Ventaja de tipo: x1.5]";
    }

    let danioTotal = Math.floor(danioBase * modificadorTipo + danioAdicionalHabilidad);

    console.log(`${atacante.nombre} ataca ${descripcion}: ${danioTotal} daño a ${defensor.nombre}.`);
    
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


function iniciarCombate(jugador) {
    let unidadesJugadorDisponibles = jugador.unidadesContratados.filter(u => u.PVactual > 0);
    const botonFight = document.getElementById("boton-fight");
    if (unidadesJugadorDisponibles.length === 0) {
        botonFight.classList.add("inactivo");
        mostrarVentana(ventanaCombatir);
    }
    else {
        botonFight.classList.remove("inactivo");
        
    }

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

    
    mostrarVentana(ventanaCombatir);
    // limpiar info-combate
    const infoDiv = document.getElementById('info-combate');
    if (infoDiv) infoDiv.innerHTML = '';
    actualizarUICombate();
    
    if (unidadesJugadorDisponibles.length > 0) { // Bloquear botones en el combate
        bloquearBotones();
    }
    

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
    const ataqueC = calcularDanio(unidadCPU, unidadJugador, false);
    const danioC = ataqueC.danio;
    let danioFinal = danioC;
    let mensajeEsquiva = "";
        
    if (unidadJugador.nombre === TIPO.LADRON && unidadJugador.usosEsquiva > 0) {
        if (unidadJugador.esquiva()) {
            danioFinal = 0;
            mensajeEsquiva = " <strong style='color: cyan;'>[ESQUIVADO]</strong>";
        }
    }
        
    unidadJugador.PVactual -= danioFinal;
    if (unidadJugador.PVactual < 0) unidadJugador.PVactual = 0;
    mensajes.push(`${unidadCPU.nombre} contraataca ${ataqueC.descripcion} e inflige <strong>${danioFinal} daño</strong> a tu ${unidadJugador.nombre}.${mensajeEsquiva} (${unidadJugador.PVactual}/${unidadJugador.PVs} PVs)`);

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
    } else {
        left.querySelectorAll('span')[1].innerText = 'Sin unidad';
    }

    if (unidadCPU) {
        const spans = right.querySelectorAll('span');
        spans[0].className = `imagen-unidad ${unidadCPU.nombre}`;
        spans[1].innerText = unidadCPU.nombre;
        spans[2].innerText = `PVs: ${unidadCPU.PVactual}/${unidadCPU.PVs}`;
    } else {
        right.querySelectorAll('span')[1].innerText = 'Sin enemigo';
    }
}

function chequearFinCombate() {
    const state = combateState;
    if (!state) return;
    const jugador = state.jugador;
    const infoDiv = document.getElementById('info-combate');

    // VICTORIA
    if (state.unidadesCPU.length === 0) {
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
            mostrarVentana(ventanaVictoria);
            bloquearBotones();
        }
        return;
    }

    // DERROTA
    if (state.indiceJugador >= state.unidadesJugadorDisponibles.length) {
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
            mostrarVentana(ventanaDerrota);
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

let ventanaContratar = document.getElementById('ventana-contratar');
let botonContratar = document.getElementById('boton-contratar');
botonContratar.addEventListener("click", function() {
    mostrarVentana(ventanaContratar);
    contratar(jugador);
});

let ventanaDespedir = document.getElementById('ventana-despedir');
let botonDespedir = document.getElementById('boton-despedir');
botonDespedir.addEventListener("click", function() {
    mostrarVentana(ventanaDespedir);
    despedir(jugador);
});

let ventanaCombatir = document.getElementById('ventana-combatir');
let botonCombatir = document.getElementById('boton-combatir');
botonCombatir.addEventListener("click", function() {
    combatir(jugador);  // combatir() dentro llamará a iniciarCombate() que mostrará ventana
});

let ventanaEstado = document.getElementById('ventana-estado');
let botonEstado = document.getElementById('boton-estado');
botonEstado.addEventListener("click", function() {
    mostrarVentana(ventanaEstado);
    mostrarEstadoDetallado(jugador);
});

let botonGuardarEstado = document.getElementById('boton-guardar-estado');
botonGuardarEstado.addEventListener("click", function() {
    guardarEstado(jugador, rondas);
    alert("Estado de juego ha sido guardado correctamente!");
});

let botonSalir = document.getElementById('boton-salir');
botonSalir.addEventListener("click", function() {
    let confirmar = confirm("¿Estas seguro que quieres salir?");
    if(confirmar) {
        location.reload();
    }
});


let ventanaVictoria = document.getElementById('ventana-victoria');
let ventanaDerrota = document.getElementById('ventana-derrota');


