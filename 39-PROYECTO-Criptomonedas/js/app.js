// Referencia al <select> del HTML donde luego se mostrarán las criptomonedas
const criptomonedasSelect = document.querySelector('#criptomonedas');
const monedaSelect = document.querySelector('#moneda');
const formulario = document.querySelector('#formulario'); 
const resultado = document.querySelector('#resultado'); 

const objBusqueda = { //objeto de lo que el usuario desea buscar
    moneda: '',
    criptomoneda: ''
}

// Función que recibe un array y lo devuelve envuelto en una Promise
// NO crea datos nuevos, solo reenvía el mismo array
const obtenerCriptomonedas = criptomonedas => new Promise(resolve => {
    resolve(criptomonedas)
});

document.addEventListener('DOMContentLoaded', () => {
    consultarCriptomonedas();
    formulario.addEventListener('submit', submitFormulario);

    criptomonedasSelect.addEventListener('change', leerValor); // se mapean porque en el html se llama criptomonedas El listener se agrega al elemento usando su id (#criptomonedas) en app.js (line 2) y (line 21). Pero dentro de leerValor, la clave se toma de e.target.name en app.js (line 54).
    monedaSelect.addEventListener('change', leerValor);

})

function consultarCriptomonedas() {
    const url = 'https://min-api.cryptocompare.com/data/top/mktcapfull?limit=10&tsym=USD';

    fetch(url) // fetch devuelve una Promise con la respuesta del servidor(una caja)
        // Una Promise es un objeto de JavaScript que representa un resultado que llegará después: puede cumplirse (resolve) o fallar (reject).
        .then(respuesta => respuesta.json()) // convierte la respuesta en un objeto JS (JSON completo) este objeto trae propiedades como Data
        .then(resultado => obtenerCriptomonedas(resultado.Data))
        // resultado = objeto JSON completo que devuelve la API
        // resultado.Data = array con las criptomonedas
        // se pasa ese array a otra Promise sin modificarlo (obtenerCriptomonedas)
        .then(criptomonedas => selectCriptomonedas(criptomonedas)) // recibe el mismo array y lo envía a otra función
}

function selectCriptomonedas(criptomonedas) {
    // criptomonedas es el mismo array que vino de la API
    criptomonedas.forEach(cripto => {
        // console.log(cripto)
        // cripto es cada elemento individual del array
        const {
            FullName,
            Name,
            AssetLaunchDate
        } = cripto.CoinInfo // datos de dentro del objeto

        const option = document.createElement('OPTION');
        option.value = Name; // Cuando el usuario seleccione esa opción: select.value === "BTC"
        option.textContent = `${FullName} (${AssetLaunchDate})`;
        criptomonedasSelect.appendChild(option); //criptomonedasSelect es un solo nombre de variable en camelCase
}

function leerValor(e) {
    objBusqueda[e.target.name] = e.target.value; // se mapea por el name, e.target.name es el valor del atributo name 
}

function submitFormulario(e) {
    e.preventDefault();
    // Validar
    const {
        moneda,
        criptomoneda
    } = objBusqueda;
    if (moneda === '' || criptomoneda === '') {
        mostrarAlerta('Ambos campos son obligatorios');
        return;
    }

    // Consultar la API con los resultados
    consultarAPI();

}

function mostrarAlerta(mensaje) {
    const existeError = document.querySelector('.error');

    if (!existeError) {
        const divMensaje = document.createElement('DIV');
        divMensaje.classList.add('error');

        divMensaje.textContent = mensaje;

        formulario.appendChild(divMensaje)
        setTimeout(() => {
            divMensaje.remove()
        }, 2000);
    }
}

function consultarAPI() { // como ya pasamos la validacion podemos consultar los valores
    const { moneda, criptomoneda } = objBusqueda; // esto nos va a crear las dos variables que requerimos, esto es una desestructuración de objetos. 
    // Sí, exactamente: es como tener const moneda y const criptomoneda.
    // Y sí: esas const solo viven dentro de esa función (scope local)
    
    const url =`https://min-api.cryptocompare.com/data/pricemultifull?fsyms=${criptomoneda}&tsyms=${moneda}`; // este endpoint de la api tiene mucha mas info

    mostrarSpinner();

    fetch(url)
        .then( respuesta => respuesta.json())
        .then( cotizacion => {
            // setTimeout(() => {
           mostrarCotizacionHTML(cotizacion.DISPLAY[criptomoneda][moneda]);
           
        // }, 3000);
        })
        
}
function mostrarCotizacionHTML(cotizacion) {
    limpiarHTML();
    const { PRICE, HIGHDAY, LOWDAY, CHANGEPCT24HOUR, LASTUPDATE} = cotizacion;

    const precio = document.createElement('P');
    precio.classList.add('precio');
    precio.innerHTML = `El Precio: es <span>${PRICE}</span>`;

    const precioAlto = document.createElement('P');
    precioAlto.innerHTML = `<p>Precio más alto del día: <span>${HIGHDAY}</span> </p>`

    const precioBajo = document.createElement('P');
    precioBajo.innerHTML = `<p>Precio más bajo del día: <span>${LOWDAY}</span> </p>` 

    const ultimasHoras = document.createElement('P');
    ultimasHoras.innerHTML = `<p>Variación últimas 24 horas: <span>${CHANGEPCT24HOUR}%</span> </p>`

    const ultimaActualizacion = document.createElement('P');
    ultimaActualizacion.innerHTML = `<p>Última Actualizaciíon: <span>${LASTUPDATE}</span> </p>`

    resultado.appendChild(precio);
    resultado.appendChild(precioAlto);
    resultado.appendChild(precioBajo);
    resultado.appendChild(ultimasHoras);
    resultado.appendChild(ultimaActualizacion);
}

function limpiarHTML() {
    while(resultado.firstChild) {
        resultado.removeChild(resultado.firstChild);
    }
}


function mostrarSpinner() {
    limpiarHTML();
    const loader = document.createElement('DIV');
    loader.classList.add('loader');
    loader.innerHTML = `<span class="loader"></span>`;

    resultado.appendChild(loader);
   
}