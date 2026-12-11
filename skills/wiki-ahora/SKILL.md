---
name: wiki-ahora
description: "Reescribir la página Ahora de la wiki en Google Drive u OneDrive: en qué está el dueño, qué cambió hace poco y qué queda abierto, en una página, para que el bot arranque cada conversación sin releer todo. Disparadores: actualizá Ahora, en qué estoy, qué cambió, resumí el estado."
---

# Mantener la página Ahora

Ahora es lo primero que lee el bot. Si está bien, no hace falta releer el registro ni las notas para saber por dónde seguir. Es el equivalente de `hot.md` en claude-obsidian.

## Cuándo

Al final de una sesión de trabajo que cambió algo, después de procesar fuentes, o cuando el dueño cuenta en qué está.

## Cómo

1. Leé el registro del LEEME desde la última línea que la versión anterior de Ahora dice haber considerado.
2. Leé las notas que cambiaron.
3. **Reemplazá la página entera.** No se le agregan cosas abajo: se reescribe.
4. Tres secciones, en este orden:
   - **En qué está el dueño:** los temas o proyectos activos, una línea cada uno, con link a su nota.
   - **Qué cambió hace poco:** lo nuevo, una línea por tema.
   - **Qué queda abierto:** preguntas sin respuesta, contradicciones entre fuentes, decisiones que esperan al dueño. Lo que tiene fecha límite, primero.
5. Arriba: la ficha, y la línea «Última línea del registro considerada: …».
6. Una página como máximo. Lo que no entra va en la nota del tema, y Ahora la linkea.
7. Una línea en el registro.

## Lo que no va

Historial, explicaciones largas, el contenido de las notas, datos sensibles.

## Con el módulo de colaboración

Solo la edita su mantenedor. Se suma una cuarta sección, **Qué espera de cada bot**: una línea por firma («nada pendiente» también vale).
