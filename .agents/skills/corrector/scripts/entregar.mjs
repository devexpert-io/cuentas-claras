// Prepara la entrega de la práctica final: pasa el corrector del ejercicio final y del 8 y, si los dos dan accept,
// monta el texto que se pega en la academia, con el repo y el commit que se han corregido.
//
//   node .agents/skills/corrector/scripts/corregir.mjs entrega                      (cuentas-claras)
//   node .agents/skills/corrector/scripts/corregir.mjs entrega <id1>,<id2> <skill>  (proyecto propio)
//
// En cuentas-claras se puede pasar solo el nombre de la skill si hay varias.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { esProyectoDelCurso } from "./ejercicios/6.mjs";
import { ejecutarEn } from "./proyecto.mjs";
import { escenarios, seccion, secciones } from "./spec.mjs";

/** Lo que admite la práctica final de la academia. */
export const LIMITE = 12_000;
export const ACADEMIA = "https://academia.devexpert.io/academy/certificate?training=dirige-agentes";
export const FICHERO = join("ejercicios", "entregas", "practica-final.md");
const REPO_DEL_CURSO = /github\.com[/:]devexpert-io\/cuentas-claras(\.git)?\/?$/i;
const SEPARADOR = "=".repeat(60);

/** Los ids van separados por una coma; lo demás es el nombre de la skill. */
export function argumentosDeEntrega(args) {
  const salida = { features: undefined, skill: undefined };
  for (const a of args.filter(Boolean)) {
    if (a.includes(",")) salida.features = a;
    else salida.skill = a;
  }
  return salida;
}

function git(raiz, ...args) {
  const r = ejecutarEn(raiz, "git", args, { timeout: 30_000 });
  return r.codigo === 0 ? r.salida.trim() : null;
}

/** Commit, cambios sin commit y remoto. Un remoto propio es cualquiera que no sea el repo del curso. */
export function estadoGit(raiz) {
  const commit = git(raiz, "rev-parse", "--short=12", "HEAD");
  if (!commit) throw new Error("Este proyecto no es un repo de git con commits. La entrega dice qué commit se ha corregido, así que hace falta.");
  const sucio = Boolean(git(raiz, "status", "--porcelain", "--untracked-files=no"));
  // Sin usuario ni token, por si el remoto los lleva en la URL.
  const remoto = git(raiz, "remote", "get-url", "origin")?.replace(/\/\/[^@/]+@/, "//") || null;
  const propio = Boolean(remoto) && !REPO_DEL_CURSO.test(remoto);
  const publicado = propio && Boolean(git(raiz, "branch", "-r", "--contains", "HEAD"));
  return { commit, sucio, remoto, propio, publicado };
}

const sinCoste = (texto) => texto.replace(/\n\(revisión: [^)]*\)\s*$/, "").trimEnd();

/** El objetivo y los escenarios de una spec, quitando escenarios del final si hace falta. */
export function extractoDeSpec(md, quitar = 0) {
  const partes = secciones(md.replace(/\r\n/g, "\n"));
  const objetivo = seccion(partes, ["goal", "objetivo"]);
  const aceptacion = seccion(partes, ["acceptance scenarios", "escenarios de aceptacion", "escenarios"]);
  const lista = aceptacion ? escenarios(aceptacion.cuerpo) : [];
  const quedan = lista.slice(0, Math.max(0, lista.length - quitar));
  const l = [];
  if (objetivo) l.push(`## ${objetivo.titulo}`, "", objetivo.cuerpo.trim(), "");
  if (aceptacion) {
    l.push(`## ${aceptacion.titulo}`, "");
    for (const e of quedan) l.push(`### ${e.titulo}`, "", e.texto, "");
  }
  return { texto: l.join("\n").trim(), total: lista.length, quitados: lista.length - quedan.length };
}

function montar({ cabecera, informes, agents, spec, idSpec }) {
  const l = [SEPARADOR, ...cabecera, "", informes];
  if (agents !== null) l.push("", `--- AGENTS.md (${agents.split("\n").length} líneas) ---`, "", agents.trim());
  if (spec) {
    l.push("", `--- Spec de ${idSpec}: objetivo y escenarios de aceptación ---`, "", spec.texto);
    if (spec.quitados) l.push("", `(He quitado los ${spec.quitados} últimos escenarios de ${spec.total} para que quepa.)`);
  }
  l.push(SEPARADOR);
  return l.join("\n");
}

export async function prepararEntrega({ raiz, features, skill, corregir }) {
  const estado = estadoGit(raiz);
  if (estado.sucio) {
    throw new Error("Tienes cambios sin commit. Haz commit antes de preparar la entrega, para que el commit que va en ella sea justo el que se corrige.");
  }
  const curso = esProyectoDelCurso(raiz);
  if (!curso && !features) throw new Error("Dime qué dos features has hecho y cómo se llama tu skill: corregir.mjs entrega <id1>,<id2> <skill>");
  if (estado.propio && !estado.publicado) {
    throw new Error(`El commit ${estado.commit} no está en ${estado.remoto}. Haz push antes de preparar la entrega, para que lo podamos ver.`);
  }

  const final = await corregir("final", { raiz, fichero: features });
  const ocho = await corregir(8, { raiz, fichero: skill });
  const informes = `${sinCoste(final.texto)}\n\n${sinCoste(ocho.texto)}`;
  if (final.veredicto !== "accept" || ocho.veredicto !== "accept") {
    return {
      ok: false,
      texto: `${informes}\n\nTodavía no puedes entregar: los dos correctores tienen que dar accept. Corrige lo marcado y vuelve a ejecutar corregir.mjs entrega.`,
    };
  }

  const ids = (/ejercicio final · (.+)$/m.exec(final.texto)?.[1] ?? "").split(" y ");
  const nombreSkill = /skills\/([^/\s]+)\/SKILL\.md/.exec(ocho.texto)?.[1] ?? skill ?? "?";
  const cabecera = [
    "Práctica final · Dirige Agentes",
    `Proyecto: ${curso ? "cuentas-claras" : `${basename(raiz)} (proyecto propio)`}`,
    `Repo: ${estado.propio ? estado.remoto : estado.remoto ? "sin repo propio (origin es el repo del curso)" : "sin remoto"}`,
    `Commit: ${estado.commit}`,
    `Features: ${ids.join(" y ")}`,
    `Skill: ${nombreSkill}`,
  ];

  // Con repo propio basta con el enlace. Sin él, van el AGENTS.md y el extracto de una spec.
  let agents = null;
  let spec = null;
  // La spec de la primera feature que la tenga, por si una no está donde se espera.
  const idSpec = ids.find((id) => existsSync(join(raiz, "docs", "specs", `${id}.md`))) ?? ids[0];
  if (!estado.propio) {
    const rutaAgents = join(raiz, "AGENTS.md");
    agents = existsSync(rutaAgents) ? readFileSync(rutaAgents, "utf8").replace(/\r\n/g, "\n") : "(no hay AGENTS.md en la raíz)";
    const rutaSpec = join(raiz, "docs", "specs", `${idSpec}.md`);
    const md = existsSync(rutaSpec) ? readFileSync(rutaSpec, "utf8") : null;
    if (md) {
      for (let quitar = 0; ; quitar++) {
        spec = extractoDeSpec(md, quitar);
        if (montar({ cabecera, informes, agents, spec, idSpec }).length <= LIMITE || spec.quitados >= spec.total) break;
      }
    }
  }
  let bloque = montar({ cabecera, informes, agents, spec, idSpec });
  if (bloque.length > LIMITE && agents !== null) {
    const sobra = bloque.length - LIMITE + 80;
    agents = `${agents.slice(0, Math.max(0, agents.length - sobra))}\n(…recortado para que quepa)`;
    bloque = montar({ cabecera, informes, agents, spec, idSpec });
  }

  const ruta = join(raiz, FICHERO);
  mkdirSync(join(raiz, "ejercicios", "entregas"), { recursive: true });
  writeFileSync(ruta, `${bloque}\n`);
  const avisos = [];
  if (!estado.propio) {
    avisos.push("Si puedes, sube tu trabajo a un repo tuyo (público, o privado invitando a antoniolg) y vuelve a ejecutar esto: con el enlace lo revisamos sobre tu código.");
  }
  return {
    ok: true,
    texto: [
      bloque,
      "",
      `Copia todo lo que hay entre las dos líneas de "=" y pégalo en la práctica final de la academia: ${ACADEMIA}`,
      `También lo tienes en ${FICHERO.replaceAll("\\", "/")} (${bloque.length} de ${LIMITE} caracteres).`,
      ...avisos,
    ].join("\n"),
  };
}
