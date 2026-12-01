---
name: corrector
description: Corrige un ejercicio del curso de entrada de DevExpert y da un veredicto accept o revise con lo que falta. Úsala cuando el alumno pida corregir, revisar o "pasar el corrector" a un ejercicio (por ejemplo, "pasa el corrector al ejercicio 5", "corrige mi spec" o "corrige mi skill").
---

# Corrector del curso

Ejecuta el corrector del ejercicio que pida el alumno y enséñale el resultado. El corrector combina comprobaciones fijas con una revisión hecha por un modelo de DevExpert Inference, así que su veredicto no depende del agente que lo ejecute.

## Cómo se usa

Desde la raíz del repo:

```bash
node .agents/skills/corrector/scripts/corregir.mjs <ejercicio> [fichero]
```

- `<ejercicio>` es el número del ejercicio. De momento:
  - `0` (primer contacto): Node, pnpm, la clave, `pnpm test` y tu primer commit después de `inicio-ejercicio-0`. No lleva `[fichero]`.
  - `1` (mide el contexto). `[fichero]` es la entrega; si no se indica, `ejercicios/entregas/01-contexto.md`. Comprueba que la plantilla está completa, que la sesión cargada empieza la tarea con más contexto y que el coste cuadra con los tokens, y un modelo revisa que las conclusiones salgan de sus datos.
  - `2` (pon límites). `[fichero]` es la entrega; si no se indica, `ejercicios/entregas/02-permisos.md`. Comprueba que `opencode.json` (o `.claude/settings.json`) deniega tocar la carpeta, que la entrega tiene la configuración y la salida, y un modelo revisa que la salida muestre un bloqueo de esa carpeta.
  - `3` (conecta un MCP de documentación). `[fichero]` es la entrega; si no se indica, `ejercicios/entregas/03-mcp.md`. Comprueba que hay un MCP declarado y que la entrega tiene sus cuatro partes, con una URL, y un modelo revisa que la duda sea de una librería del proyecto y la fuente, su documentación.
  - `4` (prepara el repo). Sin `[fichero]`: los siete ficheros de `build-brief` y `harness-starter`, `AGENTS.md` con menos de 100 líneas, `feature_list.json` con su esquema y sin ciclos, y `./init.sh` en verde. Un modelo revisa que cada feature quepa en una sesión y que las reglas del briefing estén en el modelo de dominio. Tarda un poco.
  - `5` (la spec de tu primera feature). `[fichero]` es la spec. Si no se indica, corrige `docs/specs/<id>.md` de la primera feature de `feature_list.json` que esté lista según sus dependencias y sin aceptar, la misma que elige `feature-spec`. En un proyecto propio sin `feature_list.json`, pasa la ruta de la spec.
  - `6` (implementa la feature). En `cuentas-claras`, sin `[fichero]`: `./init.sh` y unos tests del curso para `anotar-gasto`. En un proyecto propio, `[fichero]` es la spec y se revisa el diff desde el último commit que la tocó.
  - `7` (valida en una sesión nueva). `[fichero]` es el id de la feature; en `cuentas-claras`, si no se indica, `anotar-gasto`. Mira que esté en `accepted` con evidencia, que `PROGRESS.md` tenga la sesión de validación con su veredicto y que la validación cite evidencia ejecutada.
  - `8` (crea tu propia skill). `[fichero]` es el nombre de la skill o la ruta de su `SKILL.md`; si no se indica, la única skill de `.agents/skills/` que no es del curso. Comprueba el frontmatter y le pasa a un modelo tres peticiones de prueba para ver si la cargaría cuando toca.
  - `entrega` (la práctica final). No es un ejercicio: pasa el corrector del `final` y del `8` y, si los dos dan `accept`, monta el texto que el alumno pega en la academia, con su repo y su commit, y lo guarda en `ejercicios/entregas/practica-final.md`. En `cuentas-claras` no lleva argumentos (o solo el nombre de la skill, si hay varias). En un proyecto propio: `corregir.mjs entrega <id1>,<id2> <skill>`. Pide que no haya cambios sin commit y, si el repo es suyo, que el commit esté subido. Tarda lo mismo que los dos correctores juntos.
  - `final` (dos features con el bucle completo). En `cuentas-claras`, sin `[fichero]`: `ver-saldos` y `liquidar` en `accepted`, con spec, evidencia y validación, `./init.sh` en verde y unos tests del curso. En un proyecto propio, `[fichero]` son los dos ids separados por una coma. Tarda un par de minutos.
- Necesita la clave del curso en `DEVEXPERT_API_KEY`. Si falta, explícale al alumno cómo ponerla y no sigas.
- Sale con código 0 si el veredicto es `accept`, con 1 si es `revise` y con 2 si no ha podido corregir.
- Los ejercicios que ejecutan `./init.sh` o tests tardan un poco. Espera a que termine.

## Reglas

- Enseña la salida del corrector tal cual, sin resumirla. Con `entrega`, recuérdale que copie el bloque entre las dos líneas de `=` sin tocarlo.
- No corrijas el trabajo del alumno por tu cuenta. El ejercicio es suyo: si te pide ayuda con un criterio marcado, ayúdale a encontrar el ejemplo concreto que lo hace comprobable, pero que decida él.
- Si el veredicto es `revise`, termina diciendo qué ha marcado el corrector y que vuelva a pasarlo cuando lo haya cambiado.

## Calibrar (para quien mantiene el curso)

`CORRECTOR_PRUEBAS=<carpeta> node .agents/skills/corrector/scripts/calibrar.mjs [vueltas] [ejercicio...]` corrige varias veces las entregas buenas y malas de `<carpeta>/ejercicio-N/` y las compara con su `esperado.json`. Tiene que coincidir en todas las vueltas. Ese material, con los proyectos de referencia y los parches con los que se montan las entregas, no va en el repo del alumno: lo tiene quien mantiene el curso.
