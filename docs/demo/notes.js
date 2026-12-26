'use strict';
/**
 * llm-wiki-drive — the notes the demo draws
 *
 * Ana's garden, the example wiki of examples/, with made-up notes added so it
 * looks like a wiki a few months old. The notes marked `example: true` exist in
 * examples/en/garden-wiki and examples/es/garden-wiki; the rest live only here.
 *
 * Each note: id, type (base, topic, entity, summary, question), its title and
 * one line in English and Spanish, and the ids of the notes it links to.
 * reviewBy is the note's own review date, when it has one.
 */

const DEMO_TODAY = '2026-03-20';

const n = (id, type, en, es, lineEn, lineEs, links, extra) =>
  Object.assign({ id, type, title: { en, es }, line: { en: lineEn, es: lineEs }, links: links ? links.split(' ') : [] }, extra);
const example = { example: true };

const DEMO_NOTES = [
  // Base pages
  n('now', 'base', 'Now', 'Ahora', 'What Ana is working on this week. The bot reads it first.', 'En qué está Ana esta semana. El bot la lee primero.', 'index watering garden frost', example),
  n('index', 'base', 'INDEX', 'INDICE', 'Every note, one line each. The bot reads it second.', 'Todas las notas, con una línea cada una. El bot la lee segunda.', 'overview', example),
  n('overview', 'base', 'Overview', 'Panorama', 'What the wiki covers, and what it still lacks: there is no note on pests.', 'De qué trata la wiki y qué le falta: no hay nota de plagas.', 'garden watering frost', example),
  n('rules', 'base', 'Current rules', 'Reglas vigentes', 'How Ana wants to be answered. Before giving a time, look it up.', 'Cómo quiere Ana que le contesten. Antes de dar un horario, buscarlo.', 'lessons', example),
  n('lessons', 'base', 'Lessons', 'Aprendizajes', 'Every correction, with its date. Nothing is erased.', 'Cada corrección, con su fecha. Nada se borra.', '', example),
  n('map', 'base', 'Drive map', 'Mapa del Drive', "What is in Ana's other folders, with links.", 'Qué hay en las otras carpetas de Ana, con links.', 'sheet index', example),

  // Topics
  n('watering', 'topic', 'Watering', 'Riego', 'Tuesday, Thursday and Saturday at 8. A fourth one on Sunday if it is hot and dry.', 'Martes, jueves y sábado a las 8. Uno más el domingo si hace calor y no llueve.', 'guide garden frost sheet drainage', { example: true, reviewBy: '2026-05-01' }),
  n('frost', 'topic', 'Frost', 'Heladas', 'With a low of 3 °C or less, cover the seedlings the night before.', 'Con una mínima de 3 °C o menos, tapar los almácigos la noche anterior.', 'guide garden cloth favas peas', example),
  n('favas', 'topic', 'Fava beans', 'Habas', 'Beds 5 and 6, sown straight in the soil in April.', 'Canteros 5 y 6, sembradas directo en la tierra en abril.', 'whenfavas garden rotation seedbox'),
  n('peas', 'topic', 'Peas', 'Arvejas', 'They climb, so they need the trellis. Frost hurts the young ones.', 'Trepan, así que necesitan el enrejado. La helada daña a las chicas.', 'trellis guide'),
  n('lettuce', 'topic', 'Lettuce', 'Lechuga', 'Beds 1 and 3. In hot weather it goes to seed.', 'Canteros 1 y 3. Con calor se va en flor.', 'garden bolting seedlings'),
  n('chard', 'topic', 'Chard', 'Acelga', 'Beds 2 and 4. Cut the outer leaves and it keeps growing.', 'Canteros 2 y 4. Se cortan las hojas de afuera y sigue creciendo.', 'garden harvest chardpacket'),
  n('garlic', 'topic', 'Garlic', 'Ajo', 'Planted in autumn, harvested in late spring.', 'Se planta en otoño y se cosecha a fines de la primavera.', 'whengarlic rotation'),
  n('tomatoes', 'topic', 'Tomatoes', 'Tomates', 'The last ones came off in March. Seeds saved for next spring.', 'Los últimos salieron en marzo. Quedaron semillas para la primavera.', 'pots seedbox harvestlog'),
  n('basil', 'topic', 'Basil', 'Albahaca', 'Next to the tomatoes. The first frost kills it.', 'Al lado de los tomates. La primera helada la mata.', 'tomatoes frost pots'),
  n('compost', 'topic', 'Compost', 'Compost', 'Kitchen scraps and dry leaves. Turn it every two weeks.', 'Restos de cocina y hojas secas. Darlo vuelta cada dos semanas.', 'bin workshop drainage', { reviewBy: '2026-04-10' }),
  n('drainage', 'topic', 'Drainage', 'Drenaje', 'Beds 1 and 2 hold too much water. Compost loosens the soil.', 'Los canteros 1 y 2 juntan demasiada agua. El compost afloja la tierra.', 'garden soiltest'),
  n('rotation', 'topic', 'Crop rotation', 'Rotación', 'Not the same family in the same bed two seasons running.', 'No repetir la misma familia en el mismo cantero dos temporadas seguidas.', 'garden'),
  n('mulch', 'topic', 'Mulch', 'Acolchado', 'Dry straw over the soil: it keeps moisture and slows the weeds.', 'Paja seca sobre la tierra: guarda la humedad y frena los yuyos.', 'watering market'),
  n('seedlings', 'topic', 'Seedlings', 'Almácigos', 'Lettuce starts in trays. Fava beans go straight in the bed.', 'La lechuga empieza en bandejas. Las habas van directo al cantero.', 'nursery favas cloth'),
  n('harvest', 'topic', 'Harvest', 'Cosecha', 'What to pick each week, and how much came out.', 'Qué cortar cada semana y cuánto salió.', 'harvestlog lettuce'),
  n('sun', 'topic', 'Sun and shade', 'Sol y sombra', 'In autumn beds 5 and 6 get the most sun.', 'En otoño los canteros 5 y 6 son los que más sol reciben.', 'garden favas'),

  // Entities
  n('garden', 'entity', 'Back garden', 'Huerta del fondo', "Six beds behind Ana's house. Beds 1 and 2 drain poorly.", 'Seis canteros en el fondo de la casa de Ana. El 1 y el 2 drenan mal.', 'watering frost', example),
  n('nursery', 'entity', 'Los Aromos Nursery', 'Vivero Los Aromos', 'Where Ana buys seedlings. Nobody has checked this note yet.', 'Donde Ana compra plantines. Nadie verificó esta nota todavía.', 'guide prices', { example: true, unverified: true }),
  n('neighbour', 'entity', 'The neighbour', 'La vecina', 'Swaps seeds with Ana. Her phone number is not in the wiki.', 'Cambia semillas con Ana. Su teléfono no está en la wiki.', 'seedbox whenfavas'),
  n('market', 'entity', 'Sunday market', 'Feria del domingo', 'Straw, and garlic heads for planting.', 'Paja y cabezas de ajo para plantar.', 'garlic'),
  n('shed', 'entity', 'The shed', 'El galpón', 'Tools, frost cloth, straw and the seed box.', 'Herramientas, tela antiheladas, paja y la caja de semillas.', 'cloth seedbox tools'),
  n('cloth', 'entity', 'Frost cloth', 'Tela antiheladas', 'One roll, in the shed. It covers two beds.', 'Un rollo, en el galpón. Alcanza para dos canteros.', ''),
  n('bin', 'entity', 'Compost bin', 'Compostera', 'Behind the shed. The left half will be ready first.', 'Atrás del galpón. La mitad izquierda va a estar lista primero.', 'shed'),
  n('trellis', 'entity', 'Trellis', 'Enrejado', 'Against the north wall of bed 6.', 'Contra la pared norte del cantero 6.', 'garden'),
  n('seedbox', 'entity', 'Seed box', 'Caja de semillas', 'What is left of each packet, with its year.', 'Lo que queda de cada sobre, con su año.', 'howlong'),
  n('pots', 'entity', 'Pots by the wall', 'Macetas de la pared', 'Eight pots: tomatoes and basil in summer.', 'Ocho macetas: tomates y albahaca en verano.', 'garden'),
  n('tools', 'entity', 'Tools', 'Herramientas', 'What there is and what needs sharpening.', 'Qué hay y qué falta afilar.', ''),
  n('sheet', 'entity', 'Watering sheet', 'Planilla de riego', 'Each watering and each rain, in a spreadsheet of the Drive.', 'Cada riego y cada lluvia, en una planilla del Drive.', ''),

  // Summaries
  n('guide', 'summary', 'Nursery watering guide', 'Guía de riego del vivero', 'Watering, heat, frost and fava beans in autumn.', 'Riego, calor, heladas y habas en otoño.', 'nursery whenfavas', { example: true, date: '2026-03-02' }),
  n('prices', 'summary', 'Nursery price list', 'Lista de precios del vivero', 'Seed and seedling prices. Prices change, so this note has an early review date.', 'Precios de semillas y plantines. Cambian seguido: la nota tiene una fecha de revisión corta.', 'seedbox', { date: '2026-02-27', reviewBy: '2026-03-15' }),
  n('soiltest', 'summary', 'Soil test', 'Análisis de suelo', 'Heavy soil in beds 1 and 2, looser in the rest.', 'Tierra pesada en los canteros 1 y 2, más suelta en el resto.', 'garden', { date: '2026-02-21' }),
  n('workshop', 'summary', 'Compost workshop', 'Taller de compost', 'What Ana wrote down: what goes in and what does not.', 'Lo que anotó Ana: qué va y qué no va.', 'bin', { date: '2026-01-18' }),
  n('chardpacket', 'summary', 'Chard seed packet', 'Sobre de semillas de acelga', 'Spacing and depth, as printed on the packet.', 'Distancia y profundidad, como dice el sobre.', 'seedbox', { date: '2026-02-10' }),
  n('harvestlog', 'summary', 'Summer harvest log', 'Registro de cosecha del verano', 'How much came out of each bed, December to March.', 'Cuánto salió de cada cantero, de diciembre a marzo.', 'garden', { date: '2026-03-08' }),

  // Questions
  n('whenfavas', 'question', 'When to sow fava beans', 'Cuándo sembrar habas', "March to May. In Ana's garden, in April.", 'De marzo a mayo. En la huerta de Ana, en abril.', 'frost garden', example),
  n('whengarlic', 'question', 'Can I plant garlic now?', '¿Puedo plantar ajo ahora?', 'Yes, autumn is the time. Bed 3 is free after the lettuce.', 'Sí, el otoño es el momento. El cantero 3 queda libre después de la lechuga.', 'garden market'),
  n('bolting', 'question', 'Why does the lettuce go to seed?', '¿Por qué la lechuga se va en flor?', 'Heat and long days. In autumn it lasts longer.', 'Por el calor y los días largos. En otoño aguanta más.', 'sun watering'),
  n('howlong', 'question', 'How long do tomato seeds last?', '¿Cuánto duran las semillas de tomate?', 'About four years, if they stay cool and dry.', 'Unos cuatro años, si están en un lugar fresco y seco.', 'tomatoes'),
  n('howmuch', 'question', 'How much compost per bed?', '¿Cuánto compost por cantero?', 'A layer of about 3 cm, mixed with the top soil.', 'Una capa de unos 3 cm, mezclada con la tierra de arriba.', 'compost garden'),
];

/**
 * What a visitor can ask. The path is the order in which the bot reads: Now,
 * the INDEX and the notes. `review` lights up the notes whose date arrived.
 */
const DEMO_QUESTIONS = [
  {
    id: 'watering', path: ['now', 'index', 'watering', 'garden'],
    ask: { en: 'Which days do I water?', es: '¿Qué días riego?' },
    answer: {
      en: 'Tuesday, Thursday and Saturday at 8. Not every day, because beds 1 and 2 drain poorly.',
      es: 'Martes, jueves y sábado a las 8. No todos los días, porque los canteros 1 y 2 drenan mal.',
    },
  },
  {
    id: 'frost', path: ['now', 'index', 'frost', 'cloth', 'shed'],
    ask: { en: 'It will be 2 °C tonight', es: 'Hoy bajan a 2 °C' },
    answer: {
      en: 'Cover the seedlings before night. You have frost cloth in the shed, and one roll covers two beds.',
      es: 'Tapá los almácigos antes de la noche. Tenés tela antiheladas en el galpón, y un rollo alcanza para dos canteros.',
    },
  },
  {
    id: 'aphids', path: ['now', 'index', 'overview'],
    ask: { en: 'What do I do about aphids?', es: '¿Qué hago con los pulgones?' },
    answer: {
      en: 'The wiki has no note on pests, so it says so instead of making something up. Give the bot a source and it adds one.',
      es: 'La wiki no tiene nota de plagas, así que te lo dice en vez de inventar. Le pasás una fuente y la suma.',
    },
  },
  {
    id: 'review', review: true,
    ask: { en: 'What needs a check?', es: '¿Qué hay que revisar?' },
    answer: {
      en: 'Two notes: the price list, whose review date was March 15, and the nursery, which nobody has verified.',
      es: 'Dos notas: la lista de precios, que había que revisar el 15 de marzo, y el vivero, que nadie verificó.',
    },
  },
];

/** The notes that need a check on a given date (YYYY-MM-DD). */
function notesToReview(notes, today) {
  return notes.filter(x => x.unverified || (x.reviewBy && x.reviewBy <= today)).map(x => x.id);
}

if (typeof module !== 'undefined') module.exports = { DEMO_NOTES, DEMO_QUESTIONS, DEMO_TODAY, notesToReview };
