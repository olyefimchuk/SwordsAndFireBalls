import Unidad from "./Unidad.js";

export default class Mago extends Unidad {
    #PVs; // Variable privada de puntos de vida
    #PVactual;
    #bolaDeFuego;
    #ataque;

    constructor(ataque = null, bolaDeFuego = true, PVs = null, PVactual = null) {
        super();

        if(ataque != null) {
            // Modo recuperación desde JSON
            this.#ataque = ataque;
            this.#bolaDeFuego = bolaDeFuego;
            this.#PVs = PVs;
            this.#PVactual = PVactual; 
        } else {
            // Modo creación normal
            this.#ataque = super.ataque();
            this.#bolaDeFuego = true;
            this.#PVs = Math.floor(Math.random() * (60 - 40 + 1)) + 40; // Generamos un número aleatorio para PVs comprendido entre 40 y 60
            this.#PVactual = this.#PVs;
        }

        
    }


    get nombre() {
        return "Mago";
    }

    get ataque() {
        return this.#ataque;
    }

    get bolaDeFuego() {
        return this.#bolaDeFuego;
    }

    get coste() { // propiedad que devuelve coste del mago
        return 2000;
    }

    get gananciaAlRetirar() { // propiedad que devuelve ganancia al retirar el mago del grupo 
        return 1000;
    }

    get PVs() {
        return this.#PVs;
    }

    get PVactual() {
        return this.#PVactual;
    }
    set PVactual(cantidad) {
        this.#PVactual = cantidad;
    }



    toJSON() {
        return {
            nombre: this.nombre,
            ataque: this.#ataque,
            bolaDeFuego: this.#bolaDeFuego,
            PVs: this.#PVs,
            PVactual: this.#PVactual
        }
    }

    static fromJSON(datos) {
        return new Mago(datos.ataque, datos.bolaDeFuego, datos.PVs, datos.PVactual);
    }



    ataqueBolaDeFuego() { // Metodo que devuelve puntos de ataque de mago
        this.#bolaDeFuego = false;
        return 60;
    }


    recuperarse() {
        let recuperarPVs = Math.floor(this.#PVs * 0.7);
        this.#PVactual += recuperarPVs;
        if(this.#PVactual > this.#PVs) this.#PVactual = this.#PVs
        this.#bolaDeFuego = true;
    }

}
