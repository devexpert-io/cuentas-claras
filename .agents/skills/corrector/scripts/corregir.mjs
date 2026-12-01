#!/usr/bin/env node
// Corrector del curso: comprobaciones fijas y una revisión con rúbrica hecha por un modelo.
//
//   node .agents/skills/corrector/scripts/corregir.mjs <ejercicio> [fichero]
//
// <ejercicio> es el número del ejercicio o "final". Qué es [fichero] depende de cada ejercicio.
// "entrega" prepara el texto de la práctica final: corregir.mjs entrega [<id1>,<id2>] [<skill>]
//
// Necesita la clave del curso en DEVEXPERT_API_KEY. Opcionales: DEVEXPERT_BASE_URL y DEVEXPERT_MODEL.
// Sale con 0 si el veredicto es accept y con 1 si es revise.
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { llamarModelo } from "./modelo.mjs";
import { esElPrincipal } from "./plataforma.mjs";
import { argumentosDeEntrega, prepararEntrega } from "./entregar.mjs";

export const EJERCICIOS = {
  0: "./ejercicios/0.mjs",
  1: "./ejercicios/1.mjs",
  2: "./ejercicios/2.mjs",
  3: "./ejercicios/3.mjs",
  4: "./ejercicios/4.mjs",
  5: "./ejercicios/5.mjs",
  6: "./ejercicios/6.mjs",
  7: "./ejercicios/7.mjs",
  8: "./ejercicios/8.mjs",
  final: "./ejercicios/final.mjs",
};

export async function corregir(ejercicio, { raiz = process.cwd(), fichero, modelo = llamarModelo, ...extra } = {}) {
  const ruta = EJERCICIOS[String(ejercicio)];
  if (!ruta) throw new Error(`Este corrector todavía no sabe corregir el ejercicio ${ejercicio}.`);
  const { corregirEjercicio } = await import(ruta);
  return corregirEjercicio({ raiz: resolve(raiz), fichero, modelo, ...extra });
}

async function main() {
  const [ejercicio, fichero] = process.argv.slice(2);
  if (ejercicio === "entrega") {
    try {
      const entrega = await prepararEntrega({ raiz: process.cwd(), ...argumentosDeEntrega(process.argv.slice(3)), corregir });
      console.log(entrega.texto);
      process.exitCode = entrega.ok ? 0 : 1;
    } catch (e) {
      console.error(`No he podido preparar la entrega: ${e.message}`);
      process.exitCode = 2;
    }
    return;
  }
  if (!ejercicio) {
    console.error("Uso: corregir.mjs <ejercicio> [fichero]");
    process.exit(2);
  }
  // Algunos ejercicios aceptan nombres en lugar de rutas (la skill del 8, las features del final).
  // Solo se comprueba que exista lo que parece una ruta.
  if (fichero && /[\\/]|\.(md|json)$/i.test(fichero) && !existsSync(fichero)) {
    console.error(`No encuentro ${fichero}.`);
    process.exit(2);
  }
  try {
    const informe = await corregir(ejercicio, { fichero });
    console.log(informe.texto);
    process.exitCode = informe.veredicto === "accept" ? 0 : 1;
  } catch (e) {
    console.error(`El corrector no ha podido terminar: ${e.message}`);
    process.exitCode = 2;
  }
}

if (esElPrincipal(import.meta.url)) await main();
