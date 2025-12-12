const partidos = require('./partidos.json');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const pregunta = (texto) => new Promise(resolve => rl.question(texto, resolve));

function contarVotos(votos, partido) {
    const conteo = {};
    Object.values(votos).forEach(voto => {
        if (voto) { // Solo cuenta si hay un valor (ignora nulos o vacíos)
            conteo[voto] = (conteo[voto] || 0) + 1;
        }
    });
    let ganador = null;
    let maxVotos = 0;
    Object.entries(conteo).forEach(([equipo, votos]) => {
        if (votos > maxVotos) {
            maxVotos = votos;
            ganador = equipo;
        }
    });
    partido.ganador = ganador;
    return ganador;
}

async function llenarVotos(fase, faseNombre) {
    mostrarPartidosPorFase(fase, faseNombre);
    console.log(`\n--- Ingresar votos para la fase de ${faseNombre}  ---\n`);
      for (const partido of fase) {
          console.log(`${partido.equipoA} vs ${partido.equipoB}`);
          console.log("Ingresa los votos de cada votante: ")
          for (const votante of Object.keys(partido.votos)) {
              const voto = await pregunta(`- ${votante}: `);
              partido.votos[votante] = voto;
          }
          contarVotos(partido.votos, partido);
          console.log(`Ganador: ${partido.ganador}`);
          console.log("----------------------------------------")
      }
}

function mostrarPartidosPorFase(fase, faseNombre) {
    console.log(`\n--- Partidos de la fase de ${faseNombre} ---\n`);
    fase.forEach(partido => {
        console.log(`${partido.equipoA} vs ${partido.equipoB}`);
        if (partido.ganador){ 
            console.log(`Ganador: ${partido.ganador}`);
        }
    });
  }
function guardarResultados() {
    const fs = require('fs');
    fs.writeFileSync('resultados.json', JSON.stringify(partidos, null, 2));
    console.log('Resultados guardados en resultados.json');
}

function armarSiguienteFase(faseAnterior , fase) {
    console.log("Armado de la siguiente fase...");
    for (i= 0; i < fase.length; i++) {
        fase[i].equipoA = faseAnterior[i*2].ganador
        fase[i].equipoB = faseAnterior[i*2+1].ganador
    }
}

async function menu() {
    let salir = false;
    while (!salir) {
        console.log("\n--- MENÚ DEL TORNEO ---");
        console.log("1. Jugar Octavos");
        console.log("2. Jugar Cuartos");
        console.log("3. Jugar Semifinales");
        console.log("4. Jugar Final");
        console.log("5. Ver partidos de una fase");
        console.log("7. Salir");

        const opcion = await pregunta("Selecciona una opción: ");
        
        switch (opcion) {
            case "1":
                await llenarVotos(partidos.octavos, "Octavos");
                armarSiguienteFase(partidos.octavos, partidos.cuartos);
                guardarResultados();
                break;
            case "2":
                await llenarVotos(partidos.cuartos, "Cuartos");
                armarSiguienteFase(partidos.cuartos, partidos.semis);
                guardarResultados();
                break;
            case "3":
                await llenarVotos(partidos.semis, "Semifinales");
                armarSiguienteFase(partidos.semis, partidos.final);
                guardarResultados();
                break;
            case "4":
                await llenarVotos(partidos.final, "Final");
                console.log(`\n--- El campeón es: ${partidos.final[0].ganador} ---\n`);
                console.log("\n--- Para vos cristiancito que votas al cachafaz pus y a los milka ---\n");
                guardarResultados();
                break;
            case "5":
                const faseNombre = await pregunta("Ingresa la fase (octavos, cuartos, semis, final): ");
                if (partidos[faseNombre]) {
                    mostrarPartidosPorFase(partidos[faseNombre], faseNombre);
                } else {
                    console.log("Fase no válida.");
                }
                break;
            case "6":
                guardarResultados();
                break;
            case "7":
                salir = true;
                rl.close();
                break;
            default:
                console.log("Opción no válida.");
        }
    }
}

if (require.main === module) {
    menu();
}

module.exports = {
    partidos,
    contarVotos,
    armarSiguienteFase,
    guardarResultados
};
