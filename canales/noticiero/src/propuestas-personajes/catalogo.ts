export const catalogo=[
  {
    "numero": 1,
    "id": "sapo",
    "nombre": "Sapo de sobremesa",
    "gesto": "La pausa incómoda",
    "imagen": "propuestas-personajes/01-sapo.png",
    "composicion": "PropuestaSapo"
  },
  {
    "numero": 2,
    "id": "paloma",
    "nombre": "Paloma de banqueta",
    "gesto": "Ya iba de salida",
    "imagen": "propuestas-personajes/02-paloma.png",
    "composicion": "PropuestaPaloma"
  },
  {
    "numero": 3,
    "id": "cucaracha",
    "nombre": "Cucaracha optimista",
    "gesto": "Todavía se puede arreglar",
    "imagen": "propuestas-personajes/03-cucaracha.png",
    "composicion": "PropuestaCucaracha"
  },
  {
    "numero": 4,
    "id": "radio",
    "nombre": "Radio pirata",
    "gesto": "Estamos perdiendo la señal",
    "imagen": "propuestas-personajes/04-radio.png",
    "composicion": "PropuestaRadio"
  },
  {
    "numero": 5,
    "id": "cangrejo",
    "nombre": "Cangrejo de redacción",
    "gesto": "Todo estaba en la escaleta",
    "imagen": "propuestas-personajes/05-cangrejo.png",
    "composicion": "PropuestaCangrejo"
  },
  {
    "numero": 6,
    "id": "camaleon",
    "nombre": "Camaleón multitarea",
    "gesto": "Estoy siguiendo las dos cosas",
    "imagen": "propuestas-personajes/06-camaleon.png",
    "composicion": "PropuestaCamaleon"
  },
  {
    "numero": 7,
    "id": "murcielago",
    "nombre": "Murciélago de guardia",
    "gesto": "Sigo despierto",
    "imagen": "propuestas-personajes/07-murcielago.png",
    "composicion": "PropuestaMurcielago"
  },
  {
    "numero": 8,
    "id": "tamal",
    "nombre": "Tamal bajo presión",
    "gesto": "Conservando la compostura",
    "imagen": "propuestas-personajes/08-tamal.png",
    "composicion": "PropuestaTamal"
  },
  {
    "numero": 9,
    "id": "guante",
    "nombre": "Guante de box sensible",
    "gesto": "Lo voy a decir con cuidado",
    "imagen": "propuestas-personajes/09-guante-box.png",
    "composicion": "PropuestaGuante"
  },
  {
    "numero": 10,
    "id": "robot",
    "nombre": "Robot de ferretería",
    "gesto": "Eso no estaba especificado",
    "imagen": "propuestas-personajes/10-robot-ferreteria.png",
    "composicion": "PropuestaRobot"
  }
] as const;
export type Propuesta=typeof catalogo[number];
