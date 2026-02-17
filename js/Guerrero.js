import Unidad from "./Unidad.js";

export default class Guerrero extends Unidad {
    #PVs; // Variable privada de puntos de vida
    #PVactual;
    #ataquesConcentrados; // Variable privada de cantidad de ataques concentrados
    #ataque;
    

    constructor(ataque = null, ataquesConcentrados = 3, PVs = null, PVactual = null) {
        super();

        if (ataque != null) {
            // Modo recuperación desde JSON
            this.#ataque = ataque;
            this.#ataquesConcentrados = ataquesConcentrados;
            this.#PVs = PVs;
            this.#PVactual = PVactual;
        } else {
            // Modo creación normal
            this.#ataque = super.ataque();
            this.#ataquesConcentrados = 3;
            this.#PVs = Math.floor(Math.random() * (100 - 60 + 1)) + 60; // Generamos un número aleatorio para PVs comprendido entre 60 y 100
            this.#PVactual = this.#PVs;
        }
    }


    get nombre() {
        return "Guerrero";
    }

    get ataque() {
        return this.#ataque;
    }

    get coste() { // propiedad que devuelve coste del guerrero
        return 1000;
    }

    get gananciaAlRetirar() { // propiedad que devuelve ganancia al retirar el guerrero del grupo 
        return 500;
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

    get ataquesConcentrados() {
        return this.#ataquesConcentrados;
    }
    set ataquesConcentrados(cantidad) {
        this.#ataquesConcentrados = cantidad;
    }


    toJSON() {
        return {
        nombre: this.nombre,
        ataque: this.#ataque,
        ataquesConcentrados: this.ataquesConcentrados,
        PVs: this.PVs,
        PVactual: this.#PVactual
        };
    }

    static fromJSON(datos) {
        return new Guerrero(datos.ataque, datos.ataquesConcentrados, datos.PVs, datos.PVactual);
    }


    ataqueConcentrado() { // Metodo que devuelve un ataque concentrado
        let ataqueAdicional = Math.floor(Math.random() * (10 - 5 + 1)) + 5; // Generamos puntos de ataque adicional comprendido entre 5 y 10
        let ataqueConcentrado = super.ataque() + ataqueAdicional; // Hacemos ataque concentrado sumamando ataque y ataque adicional 
        return ataqueConcentrado;
    }


    recuperarse() {
        let recuperarPVs = Math.floor(this.#PVs * 0.7);
        this.#PVactual += recuperarPVs;
        if(this.#PVactual > this.#PVs) this.#PVactual = this.#PVs
        this.#ataquesConcentrados = 3;
    }

}
