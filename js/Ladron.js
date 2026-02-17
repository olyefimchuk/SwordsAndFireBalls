import Unidad from "./Unidad.js";

export default class Ladron extends Unidad {
    #PVs; // Variable privada de puntos de vida
    #PVactual;
    #usosEsquiva;
    #ataque;


    constructor(ataque = null, usosEsquiva = 2, PVs = null, PVactual = null) {
        super();

        if(ataque != null) {
            // Modo recuperación desde JSON
            this.#ataque = ataque;
            this.#usosEsquiva = usosEsquiva;
            this.#PVs = PVs;
            this.#PVactual = PVactual;
        } else {
            // Modo creación normal
            this.#ataque = super.ataque();
            this.#usosEsquiva = 2;
            this.#PVs = Math.floor(Math.random() * (80 - 50 + 1)) + 50; // Generamos un número aleatorio para PVs comprendido entre 50 y 80
            this.#PVactual = this.#PVs;
        }

        
    }


    get nombre() {
        return "Ladron";
    }

    get ataque() {
        return this.#ataque;
    }

    get coste() { // propiedad que devuelve coste del ladron
        return 1500;
    }

    get gananciaAlRetirar() { // propiedad que devuelve ganancia al retirar el ladron del grupo 
        return 750;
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

    get usosEsquiva() {
        return this.#usosEsquiva;
    }

    set usosEsquiva(cantidad) {
        this.#usosEsquiva = cantidad;
    }



    toJSON() {
        return {
            nombre: this.nombre,
            ataque: this.#ataque,
            usosEsquiva: this.#usosEsquiva,
            PVs: this.#PVs,
            PVactual: this.#PVactual
        }    
    }

    static fromJSON(datos) {
        return new Ladron(datos.ataque, datos.usosEsquiva, datos.PVs, datos.PVactual);
    }



    esquiva(ladron) { // Metodo que devuelve true si se activó el 35% y devuelve false en caso contrario
        let esquivas = Math.floor(Math.random() * 100) + 1; // Generamos un número aleatorio del 1 al 100 que representará el porcentaje
        if(esquivas <= 35) {
            ladron.usosEsquiva = this.#usosEsquiva--; // Restamos un intento de esquivar
            return true;
        }
        return false;
    }


    recuperarse() {
        let recuperarPVs = Math.floor(this.#PVs * 0.7);
        this.#PVactual += recuperarPVs;
        if(this.#PVactual > this.#PVs) this.#PVactual = this.#PVs
        this.#usosEsquiva = 3;
    }

}
