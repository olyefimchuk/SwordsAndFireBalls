export default class Unidad {

    ataque() { // Metodo que devuelve un ataque
        let ataque = Math.floor(Math.random() * (20 - 10 + 1)) + 10; // Generamos puntos de ataque para todos unidades comprendido entre 10 y 20
        return ataque;
    }


}