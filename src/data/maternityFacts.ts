export type IllustrationType =
  | "heartbeat"
  | "voice"
  | "footprints"
  | "taste"
  | "dreams"
  | "kicks"
  | "hiccups"
  | "smile"
  | "superpower"
  | "lullaby"
  | "sunlight"
  | "cells";

export interface MaternityFact {
  id: number;
  tag: string;
  title: string;
  description: string;
  tip: string;
  illustration: IllustrationType;
}

export const MATERNITY_FACTS: MaternityFact[] = [
  {
    id: 1,
    tag: "Latido mágico",
    title: "Su corazón late el doble de rápido que el nuestro",
    description:
      "Desde las primeras semanas de gestación, el corazoncito del bebé late entre 120 y 160 veces por minuto, ¡como un tamborcito lleno de vida!",
    tip: "Escuchar su latido suele ser uno de los recuerdos más emocionantes de todo el embarazo.",
    illustration: "heartbeat",
  },
  {
    id: 2,
    tag: "Conexión sonora",
    title: "Reconoce la voz de mamá y papá desde el vientre",
    description:
      "Alrededor de la semana 20 ya puede escuchar sonidos internos y externos. La voz grave de papá y la dulzura de mamá son sus melodías favoritas.",
    tip: "Hablarle o contarle su día ayuda a calmar su ritmo cardíaco incluso antes de nacer.",
    illustration: "voice",
  },
  {
    id: 3,
    tag: "Huellitas únicas",
    title: "Sus huellas dactilares son únicas desde el 4.º mes",
    description:
      "Mucho antes de nacer, sus deditos ya tienen trazadas esas pequeñas espirales irrepetibles que lo acompañarán toda la vida.",
    tip: "A veces incluso se chupa el pulgar en las ecografías mientras practica el reflejo de succión.",
    illustration: "footprints",
  },
  {
    id: 4,
    tag: "Pequeño gourmet",
    title: "Prueba lo que come mamá a través del líquido amniótico",
    description:
      "Sus papilas gustativas se desarrollan en el segundo trimestre y perciben sabores suaves como vainilla, frutas o especias que mamá disfruta.",
    tip: "¡Por eso muchos bebés ya muestran preferencia por sus comidas favoritas desde recién nacidos!",
    illustration: "taste",
  },
  {
    id: 5,
    tag: "Dulces sueños",
    title: "También sueña mientras descansa en la pancita",
    description:
      "Hacia el tercer trimestre el bebé tiene ciclos de sueño REM. Aunque no sabemos qué sueña, su cerebro procesa recuerdos sensoriales de calor y voz.",
    tip: "Muchas veces está más despierto cuando mamá se acuesta a descansar porque ya no lo arrulla el movimiento.",
    illustration: "dreams",
  },
  {
    id: 6,
    tag: "Primeras mariposas",
    title: "Sus primeras pataditas se sienten como burbujitas",
    description:
      "Entre las semanas 16 y 22, las mamás sienten un suave aleteo o cosquilleo: ¡es el bebé saludando y ejercitando sus músculos!",
    tip: "Cada patadita es su forma de decir «¡Aquí estoy, mamá!».",
    illustration: "kicks",
  },
  {
    id: 7,
    tag: "Hipo tierno",
    title: "Al bebé también le da hipo dentro del vientre",
    description:
      "Esos pequeños saltitos rítmicos en la pancita son reflejos completamente normales que entrenan su diafragma para su primera respiración.",
    tip: "Puede durar unos minutitos y no le molesta para nada: ¡está practicando!",
    illustration: "hiccups",
  },
  {
    id: 8,
    tag: "Sonrisas en eco",
    title: "Ensaya sonrisas y gestos antes de conocer el mundo",
    description:
      "En las ecografías 3D y 4D se puede ver cómo frunce el ceño, bosteza o regala una sonrisa involuntaria mientras crece.",
    tip: "Esos gestos preparan los músculos de su carita para el primer abrazo con sus papás.",
    illustration: "smile",
  },
  {
    id: 9,
    tag: "Superpoder materno",
    title: "El cuerpo de mamá aumenta hasta un 50 % su volumen de sangre",
    description:
      "Durante el embarazo, el corazón de mamá trabaja con fuerza extra para nutrir, oxigenar y cuidar cada milímetro de su rayito de sol.",
    tip: "Mimar a mamá con agua fresca, descanso y mucho cariño es cuidar a dos corazones a la vez.",
    illustration: "superpower",
  },
  {
    id: 10,
    tag: "Música que abraza",
    title: "Recuerda las canciones de cuna después de nacer",
    description:
      "Estudios muestran que los bebés reconocen las melodías que escucharon repetidamente durante el embarazo y se tranquilizan más rápido con ellas.",
    tip: "Elegir una canción especial de familia desde ahora crea un puente mágico para cuando nazca.",
    illustration: "lullaby",
  },
  {
    id: 11,
    tag: "Rayito de luz",
    title: "Puede percibir el resplandor cálido de la luz solar",
    description:
      "En las últimas semanas, cuando mamá se acerca a una ventana soleada, un suave resplandor dorado atraviesa el vientre y despierta su curiosidad.",
    tip: "Un verdadero Rayito de Sol reconociendo la luz desde antes de llegar.",
    illustration: "sunlight",
  },
  {
    id: 12,
    tag: "Lazo eterno",
    title: "Mamá y bebé intercambian células que permanecen años",
    description:
      "Gracias al microquimerismo fetal, pequeñas células viajan entre mamá y bebé creando un vínculo biológico que perdura mucho después del parto.",
    tip: "Literalmente, siempre llevan un pedacito el uno del otro en su corazón.",
    illustration: "cells",
  },
];
