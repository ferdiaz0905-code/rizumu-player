<!--
Adaptación a Rizumu Player (H3.5):
  En este dominio, la "cola" es la estructura FIFO en memoria que ordena las
  canciones próximas a reproducirse, mientras que HashTable acelera consultas
  por clave. Medir 10.000 registros sobre la vista del clon
  (http://127.0.0.1:5500/clon/index.html) permite observar el crecimiento del
  heap por nodos, objetos y referencias vivas antes y después de liberar el lote.
-->

# Medición de memoria con DevTools (H3.5)

## Capturas

- **Antes (baseline):** `![Antes de cargar 10.000 registros](./assets/h3-5-before.jpg)`
- **Después de cargar 10.000 registros:** `![Después de cargar 10.000 registros](./assets/h3-5-after.jpg)`
- **Tras limpiar y ejecutar GC:** `![Después de liberar y recolectar basura](./assets/h3-5-after-gc.jpg)`

| Escenario | Registros en memoria | Objetos | Heap snapshot (MB) | Notas |
| --- | ---: | ---: | ---: | --- |
| Baseline (`Snapshot 1`) | 0 | 66.503 | 5,5 | Estado inicial en `clon/index.html` |
| Tras cargar (`Snapshot 2`) | 10.000 | 103.447 | 6,8 | ~10.004 objetos `{id, title, artist}` + strings |
| Post-GC (`Snapshot 3`) | 0 | 72.970 | 6,0 | Tras `window.__bench = null` y GC manual |

## Análisis de asignación y recolección de basura

Al cargar 10.000 registros en Rizumu Player, la memoria ocupada en el *heap* de V8 proviene principalmente de los objetos de canción (`{id, title, artist}`), las cadenas de texto asociadas (`(string)` subiendo hasta ~2,2 MB retenidos), el arreglo contenedor y las estructuras auxiliares (como nodos de cola FIFO o cubetas de `HashTable` al escalar). El recolector de basura de V8 —basado en separación generacional (*Scavenge* para objetos jóvenes y *Mark-Sweep-Compact* para los de mayor permanencia)— solo puede reclamar esos bloques cuando dejan de ser alcanzables desde raíces activas (como `window.__bench`, cierres o *listeners*). Al asignar `window.__bench = null` y ejecutar *Collect garbage*, el lote de 10.000 registros deja de estar retenido y el *heap* cae de `6,8 MB` a `6,0 MB` (con un remanente moderado respecto a los `5,5 MB` iniciales propio de código compilado, cachés y contextos del navegador/extensiones).
