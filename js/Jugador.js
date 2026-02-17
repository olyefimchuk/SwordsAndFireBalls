import Guerrero from "./Guerrero.js";
import Ladron from "./Ladron.js";
import Mago from "./Mago.js";

export default class Jugador {
    #oro;
    #intentosContratar;
    #recuperar;
    #victorias;
    #derrotas;
    #unidadesContratados;

    constructor(oro = 5000, intentosContratar = 6, recuperar = false, victorias = 0, derrotas = 0, unidadesContratados = []) {
        this.#oro = oro;
        this.#intentosContratar = intentosContratar;
        this.#recuperar = recuperar;
        this.#victorias = victorias;
        this.#derrotas = derrotas;
        this.#unidadesContratados = unidadesContratados;
    }



    get oro() {
        return this.#oro;
    }
    set oro(cantidad) {
        this.#oro = cantidad;
    }

    get intentosContratar() {
        return this.#intentosContratar;
    }
    set intentosContratar(intento) {
        this.#intentosContratar = intento;
    }

    get recuperar() {
        return this.#recuperar;
    }
    set recuperar(boolean) {
        this.#recuperar = boolean;
    }

    get victorias() {
        return this.#victorias;
    }
    set victorias(cantidad) {
        this.#victorias = cantidad;
    }

    get derrotas() {
        return this.#derrotas;
    }
    set derrotas(cantidad) {
        this.#derrotas = cantidad;
    }

    get unidadesContratados() {
        return this.#unidadesContratados;
    }



    static classMap = {
        Guerrero,
        Mago,
        Ladron
    };

    toJSON() {
        return {
        oro: this.#oro,
        intentosContratar: this.#intentosContratar,
        recuperar: this.#recuperar,
        victorias: this.#victorias,
        derrotas: this.#derrotas,
        unidadesContratados: this.#unidadesContratados.map(unidad => unidad.toJSON())
        };
    }

    static fromJSON(datos) {
        const unidadesContratadasRecuperadas = datos.unidadesContratados.map(unidad => {
        const ClaseRef = Jugador.classMap[unidad.nombre];

        if (!ClaseRef) {
            throw new Error("Nombre desconocido: " + unidad.nombre);
        }

        return ClaseRef.fromJSON(unidad);
        });

        return new Jugador(
        datos.oro,
        datos.intentosContratar,
        datos.recuperar,
        datos.victorias,
        datos.derrotas,
        unidadesContratadasRecuperadas
        );
    }

    save() {
        localStorage.setItem("jugador", JSON.stringify(this));
    }

    static load() {
        const datos = JSON.parse(localStorage.getItem("jugador"));
        return datos ? Jugador.fromJSON(datos) : null;
    }



    agregar(unidad) {
        this.#unidadesContratados.push(unidad);
        this.#oro -= unidad.coste;
        if(this.#oro < 0) this.#oro = 0;
    }

    eliminar(indiceDeUnidad) {
        let unidad = this.#unidadesContratados[indiceDeUnidad];
        this.#oro += unidad.gananciaAlRetirar;    
        this.#unidadesContratados.splice(indiceDeUnidad, 1);
    }

    recuperarEjercito() {
        for(let unidad of this.#unidadesContratados) {
            unidad.recuperarse();
        }
        this.#recuperar = false;
    }

}