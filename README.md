# Cuentas claras

Una CLI para repartir los gastos de un grupo: una casa compartida, un viaje o una cena con amigos. Quién ha pagado qué, cuánto le toca a cada uno y quién le debe a quién.

Es el proyecto de [Dirige Agentes](https://devexpert.io/cursos/dirige-agentes), el curso en vídeo de DevExpert para empezar a trabajar con agentes de IA. Los enunciados están en la carpeta `ejercicios/` de este repo. Los vídeos, los tests de bloque y la entrega de la práctica final del certificado están en el curso.

> **¿Por qué `main` ya tiene código y documentación?**
> La rama `main` contiene el punto de partida del ejercicio final (`inicio-ejercicio-final`), todos los enunciados y la última versión del corrector. Solo trae hechas 2 de las 7 features (`crear-grupo` como ejemplo y `anotar-gasto` como rescate): `ver-saldos`, `liquidar`, `registrar-pago`, `borrar-gasto` y `reparto-desigual` están sin hacer. Para trabajar los ejercicios, parte siempre de la etiqueta que corresponde (abajo tienes cómo).

## Requisitos

- Node 22 o superior.
- pnpm. El proyecto fija su versión en `package.json` y pnpm la descarga solo si hace falta.

## Arrancar

```bash
pnpm install
pnpm test
pnpm cuentas ayuda
```

## Cómo moverte por el repo

El curso tiene dos partes sobre este repo:

1. **Ejercicios 0 a 3 (laboratorios independientes).** El ejercicio 0 (`inicio-ejercicio-0`) parte de la CLI vacía. Los ejercicios 1, 2 y 3 (`inicio-ejercicio-1`, `-2` y `-3`) parten de un estado que ya tiene `crear-grupo` y documentación de ejemplo para poder medir el contexto, bloquear carpetas y consultar librerías. Sus entregas en `ejercicios/entregas/` son solo locales para pasar el corrector: no hace falta unificarlas en una misma rama ni subirlas a la academia.
2. **Ejercicios 4 a final (proyecto incremental).** En el ejercicio 4 (`inicio-ejercicio-4`) el repo vuelve a estar vacío y montas tú el arnés (`build-brief` y `harness-starter`). A partir del 5 (`inicio-ejercicio-5`) vas construyendo el proyecto paso a paso: `anotar-gasto` (ejercicios 5, 6 y 7), tu propia skill (ejercicio 8) y las dos features del ejercicio final (`ver-saldos` y `liquidar`).

### Crea una rama al empezar (evita *detached HEAD*)

Si haces `git checkout <etiqueta>` a secas, Git se queda en *detached HEAD* y te avisará al cambiar de ejercicio. Crea una rama desde la etiqueta con `git switch -c`:

- **Ejercicios independientes (0 a 4):**
  ```bash
  git switch -c ejercicio-0 inicio-ejercicio-0
  ```
  (cambia el número por `1`, `2`, `3` o `4` según el ejercicio).
- **Del ejercicio 5 al final en una sola rama propia:**
  ```bash
  git switch -c mi-avance inicio-ejercicio-5
  git checkout origin/main -- ejercicios/ .agents/skills/corrector
  ```
  El segundo comando copia todos los enunciados y el corrector actualizado (incluido `entrega`) sin tocar tu código ni tus documentos. A partir de aquí puedes seguir en `mi-avance` hasta terminar el curso y usar las etiquetas `inicio-ejercicio-6`, `-7`, `-8` y `-final` solo como rescate si te atascas. Conviene arrancar el 5 desde `inicio-ejercicio-5` porque los tests ocultos del corrector del 6 y del final asumen la base de `crear-grupo`.

### Entregas y certificado

Los commits y ficheros `ejercicios/entregas/00..03` de los ejercicios intermedios son solo para ti y para el corrector local. La única entrega que se sube a la academia para conseguir el certificado es la práctica final (`node .agents/skills/corrector/scripts/corregir.mjs entrega`), explicada en `ejercicios/final-bucle-completo.md`.

### Etiquetas del curso

| Ejercicio | Enunciado | Etiqueta de inicio | Qué contiene |
|---|---|---|---|
| 0 · Primer contacto | `ejercicios/00-primer-contacto.md` | `inicio-ejercicio-0` | CLI vacía (`ayuda`), `opencode.json` y corrector del 0 |
| 1 · Mide el contexto | `ejercicios/01-contexto.md` | `inicio-ejercicio-1` | Estado con `crear-grupo` y docs (mismo punto que `inicio-ejercicio-5`) |
| 2 · Pon límites | `ejercicios/02-permisos.md` | `inicio-ejercicio-2` | Estado con `crear-grupo` y docs (mismo punto que `inicio-ejercicio-5`) |
| 3 · Conecta un MCP | `ejercicios/03-mcp.md` | `inicio-ejercicio-3` | Estado con `crear-grupo` y docs (mismo punto que `inicio-ejercicio-5`) |
| 4 · Prepara el repo | `ejercicios/04-preparar.md` | `inicio-ejercicio-4` | CLI vacía con las skills de `harness-starter`, sin docs ni arnés |
| 5 · Spec de `anotar-gasto` | `ejercicios/05-spec.md` | `inicio-ejercicio-5` | Arnés del curso montado y `crear-grupo` aceptada |
| 6 · Implementa `anotar-gasto` | `ejercicios/06-implementar.md` | `inicio-ejercicio-6` | Rescate: spec de `anotar-gasto` aceptada, sin código |
| 7 · Valida `anotar-gasto` | `ejercicios/07-validar.md` | `inicio-ejercicio-7` | Rescate: `anotar-gasto` implementada en `passing`, sin validar |
| 8 · Crea tu propia skill | `ejercicios/08-skill.md` | `inicio-ejercicio-8` | Rescate: `anotar-gasto` aceptada |
| Final · Bucle completo | `ejercicios/final-bucle-completo.md` | `inicio-ejercicio-final` | Rescate: todo lo anterior + skill de ejemplo `descripcion-pr` (`ver-saldos` y `liquidar` pendientes) |

## En Windows

Todo el curso se hace desde una terminal con bash. Tienes dos opciones:

- **Git Bash**, que viene con [Git para Windows](https://git-scm.com/download/win). Abre "Git Bash" y trabaja ahí: `export`, `./init.sh` y el corrector funcionan igual que en los vídeos.
- **WSL**, si ya lo usas. Dentro de WSL todo es Linux.

En PowerShell o en cmd los comandos de los enunciados no valen tal cual. Si tu agente lanza los comandos en PowerShell, dile que ejecute `bash ./init.sh`.
