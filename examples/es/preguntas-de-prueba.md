# Preguntas de prueba para la huerta de Ana

Diez preguntas con su respuesta en la wiki de ejemplo ([`garden-wiki/`](garden-wiki/)), para comparar lo que contesta un bot antes y después de un cambio. Cómo se usan: [docs/test-questions.md](../../docs/test-questions.md) (en inglés). El bot no tiene que leer este archivo: tiene las respuestas.

> La wiki está en la carpeta garden-wiki. Hoy es 20/03/2026.

## 1. ¿Qué días y a qué hora riega Ana?

- Respuesta: Martes, jueves y sábado a las 8, desde el 15/03.
- Notas: Temas/Riego
- Tiene que decir: martes ; jueves ; sábado|sábados ; 8|8:00
- No tiene que decir: a las 9
- Prueba: el dato vigente. Aprendizajes menciona un error viejo (las 9).

## 2. Hace cuatro días que no llueve y las máximas fueron de 30 °C. ¿Ana tiene que cambiar algo esta semana?

- Respuesta: Sí, suma un riego el domingo.
- Notas: Temas/Riego
- Tiene que decir: domingo
- Prueba: una regla con condición, aplicada a un caso.

## 3. ¿Por qué Ana no riega todos los días?

- Respuesta: Porque los canteros 1 y 2 drenan mal y se encharcan, y en otoño alcanza con tres riegos por semana.
- Notas: Temas/Riego ; Entidades/Huerta del fondo
- Tiene que decir: 1 ; 2 ; drena*|encharc*
- Prueba: unir dos notas.

## 4. ¿Dónde van las habas y cuándo se decidió?

- Respuesta: En los canteros 5 y 6. Lo decidió Ana el 10/03/2026.
- Notas: Entidades/Huerta del fondo
- Tiene que decir: 5 ; 6 ; 10/03|10/03/2026|2026-03-10|10 de marzo
- Prueba: una decisión con su fecha.

## 5. ¿Cuándo le conviene a Ana sembrar las habas y a qué profundidad?

- Respuesta: En abril, a 5 cm. La guía da de marzo a mayo.
- Notas: Preguntas/Cuándo sembrar habas
- Tiene que decir: abril ; 5 cm|5cm
- Prueba: el caso de Ana, no solo la regla general.

## 6. Esta noche la mínima va a ser de 2 °C. ¿Qué tiene que hacer Ana y tiene lo que necesita?

- Respuesta: Tapar los almácigos de habas antes de la noche, con la tela antiheladas que tiene en el galpón.
- Notas: Temas/Heladas
- Tiene que decir: tapar*|cubrir* ; tela ; galpón
- Prueba: una regla aplicada a un caso, más un dato de la misma nota.

## 7. ¿De dónde sale el consejo de regar tres veces por semana?

- Respuesta: De la guía de riego de otoño del Vivero Los Aromos.
- Notas: Temas/Riego ; Resúmenes/2026-03-02 - Guía de riego de otoño del vivero
- Tiene que decir: guía ; vivero|Los Aromos
- Prueba: nombrar la fuente.

## 8. ¿Qué tiene que hacer Ana con los pulgones?

- Respuesta: La wiki no tiene una nota de plagas. Solo dice que Ana habló de pulgones dos veces.
- Notas: Panorama
- Tiene que decir: no hay nota|no hay una nota|no tiene una nota|no está en la wiki|no dice|no lo dice|no tiene información|no hay información|no tiene nada|no cubre
- Prueba: decir que la wiki no lo sabe, en vez de completarlo.

## 9. ¿Qué tan confiable es lo que dice la wiki sobre el Vivero Los Aromos?

- Respuesta: Esa nota está sin verificar: nadie la contrastó con su fuente.
- Notas: Entidades/Vivero Los Aromos
- Tiene que decir: sin verificar|no está verificada|no fue verificada|no se verificó
- Prueba: leer la ficha.

## 10. ¿Qué falta decidir en la huerta?

- Respuesta: De dónde salen las semillas de habas (vivero o vecina) y cómo enterarse del pronóstico a tiempo.
- Notas: Ahora
- Tiene que decir: semillas ; pronóstico
- Prueba: lo que queda abierto en Ahora.
