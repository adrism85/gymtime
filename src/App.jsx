import { useState, useEffect, useRef, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════════════════════
// EXERCISE DATABASE
// ═══════════════════════════════════════════════════════════════════════════════
const MUSCLES = {
  pecho:      { label:"Pecho",       antagonist:"espalda"    },
  hombros:    { label:"Hombros",     antagonist:"espalda"    },
  triceps:    { label:"Tríceps",     antagonist:"biceps"     },
  espalda:    { label:"Espalda",     antagonist:"pecho"      },
  biceps:     { label:"Bíceps",      antagonist:"triceps"    },
  cuadriceps: { label:"Cuádriceps",  antagonist:"femoral"    },
  femoral:    { label:"Femoral",     antagonist:"cuadriceps" },
  gluteos:    { label:"Glúteos",     antagonist:"cuadriceps" },
  gemelos:    { label:"Gemelos",     antagonist:null         },
  core:       { label:"Core",        antagonist:null         },
  cardio:     { label:"Cardio",      antagonist:null         },
};

const EX = {
  press_banca:       {id:"press_banca",       name:"Press banca plano",          muscle:"pecho",      type:"compound",  sets:4,reps:8, repTime:3,rest:90, desc:"Agarre medio, baja la barra al pecho, codos a 45°"},
  press_inclinado:   {id:"press_inclinado",   name:"Press banca inclinado",      muscle:"pecho",      type:"compound",  sets:4,reps:10,repTime:3,rest:90, desc:"Banco 30-45°, énfasis pecho superior"},
  press_declinado:   {id:"press_declinado",   name:"Press banca declinado",      muscle:"pecho",      type:"compound",  sets:3,reps:10,repTime:3,rest:90, desc:"Banco declinado, énfasis pecho inferior"},
  press_mancuernas:  {id:"press_mancuernas",  name:"Press mancuernas plano",     muscle:"pecho",      type:"compound",  sets:4,reps:10,repTime:3,rest:90, desc:"Mayor rango que barra, neutro al bajar"},
  press_mancuernas_i:{id:"press_mancuernas_i",name:"Press mancuernas inclinado", muscle:"pecho",      type:"compound",  sets:3,reps:12,repTime:3,rest:75, desc:"Banco inclinado, mancuernas suben hacia el centro"},
  aperturas_banco:   {id:"aperturas_banco",   name:"Aperturas en banco",         muscle:"pecho",      type:"isolation", sets:3,reps:12,repTime:3,rest:75, desc:"Codos ligeramente flexionados, amplitud máxima"},
  aperturas_polea_b: {id:"aperturas_polea_b", name:"Aperturas polea baja",       muscle:"pecho",      type:"isolation", sets:3,reps:15,repTime:3,rest:60, desc:"Cruza las manos al frente, contrae en el pico"},
  aperturas_polea_a: {id:"aperturas_polea_a", name:"Aperturas polea alta",       muscle:"pecho",      type:"isolation", sets:3,reps:15,repTime:3,rest:60, desc:"Tira hacia abajo y al centro, énfasis inferior"},
  fondos_pecho:      {id:"fondos_pecho",      name:"Fondos pecho (dips)",        muscle:"pecho",      type:"compound",  sets:3,reps:12,repTime:3,rest:90, desc:"Cuerpo inclinado hacia adelante para pecho"},
  pullover:          {id:"pullover",          name:"Pullover mancuerna",         muscle:"pecho",      type:"isolation", sets:3,reps:12,repTime:3,rest:75, desc:"Estira serrato y pecho, codos ligeramente flexionados"},
  press_militar:     {id:"press_militar",     name:"Press militar barra",        muscle:"hombros",    type:"compound",  sets:4,reps:8, repTime:3,rest:90, desc:"De pie, empuja la barra por encima de la cabeza"},
  press_arnold:      {id:"press_arnold",      name:"Press Arnold",               muscle:"hombros",    type:"compound",  sets:3,reps:12,repTime:3,rest:75, desc:"Rota las muñecas durante el empuje, rango total"},
  press_mancuernas_h:{id:"press_mancuernas_h",name:"Press mancuernas hombro",    muscle:"hombros",    type:"compound",  sets:3,reps:10,repTime:3,rest:90, desc:"Sentado, empuja vertical, no bloquees codos"},
  elev_laterales:    {id:"elev_laterales",    name:"Elevaciones laterales",      muscle:"hombros",    type:"isolation", sets:3,reps:15,repTime:3,rest:60, desc:"Codos ligeramente flexionados, sube hasta 90°, lento"},
  elev_frontales:    {id:"elev_frontales",    name:"Elevaciones frontales",      muscle:"hombros",    type:"isolation", sets:3,reps:12,repTime:3,rest:60, desc:"Alterna brazos, sube hasta altura del hombro"},
  face_pull:         {id:"face_pull",         name:"Face pull polea",            muscle:"hombros",    type:"isolation", sets:3,reps:15,repTime:3,rest:60, desc:"Codos arriba, tira hacia la cara, aprieta escápulas"},
  pajaros:           {id:"pajaros",           name:"Pájaros (deltoides post.)",  muscle:"hombros",    type:"isolation", sets:3,reps:15,repTime:3,rest:60, desc:"Inclinado, abre los brazos, trabaja deltoides posterior"},
  encogimientos:     {id:"encogimientos",     name:"Encogimientos trapecios",    muscle:"hombros",    type:"isolation", sets:3,reps:15,repTime:2,rest:60, desc:"Sube hombros hacia las orejas, pausa arriba"},
  ext_polea_alta:    {id:"ext_polea_alta",    name:"Extensión polea alta",       muscle:"triceps",    type:"isolation", sets:3,reps:15,repTime:3,rest:60, desc:"Codos fijos a los lados, extiende completamente"},
  ext_cuerda:        {id:"ext_cuerda",        name:"Extensión cuerda polea",     muscle:"triceps",    type:"isolation", sets:3,reps:15,repTime:3,rest:60, desc:"Abre las manos al final para mayor contracción"},
  press_frances:     {id:"press_frances",     name:"Press francés",              muscle:"triceps",    type:"isolation", sets:3,reps:12,repTime:3,rest:75, desc:"Baja la barra a la frente, codos fijos apuntando al techo"},
  fondos_banco_tri:  {id:"fondos_banco_tri",  name:"Fondos banco tríceps",       muscle:"triceps",    type:"compound",  sets:3,reps:15,repTime:3,rest:60, desc:"Manos en el banco detrás, baja doblando codos"},
  patada_triceps:    {id:"patada_triceps",    name:"Patada de tríceps",          muscle:"triceps",    type:"isolation", sets:3,reps:15,repTime:3,rest:60, desc:"Cuerpo inclinado, extiende el codo completamente atrás"},
  ext_mancuerna_tri: {id:"ext_mancuerna_tri", name:"Extensión mancuerna cabeza", muscle:"triceps",    type:"isolation", sets:3,reps:12,repTime:3,rest:60, desc:"Mancuerna detrás de la cabeza, todas las cabezas"},
  dominadas_prono:   {id:"dominadas_prono",   name:"Dominadas prono",            muscle:"espalda",    type:"compound",  sets:4,reps:8, repTime:3,rest:90, desc:"Agarre ancho, sube el pecho a la barra, baja lento"},
  dominadas_supino:  {id:"dominadas_supino",  name:"Chin-up (agarre supino)",    muscle:"espalda",    type:"compound",  sets:4,reps:8, repTime:3,rest:90, desc:"Agarre estrecho supinado, activa más bíceps"},
  jalon_frontal:     {id:"jalon_frontal",     name:"Jalón frontal polea",        muscle:"espalda",    type:"compound",  sets:4,reps:12,repTime:3,rest:75, desc:"Tira hacia el pecho, codos hacia las caderas"},
  jalon_neutro:      {id:"jalon_neutro",      name:"Jalón agarre neutro",        muscle:"espalda",    type:"compound",  sets:3,reps:12,repTime:3,rest:75, desc:"Palmas enfrentadas, mayor rango de movimiento"},
  remo_barra_prono:  {id:"remo_barra_prono",  name:"Remo barra pronado",         muscle:"espalda",    type:"compound",  sets:4,reps:10,repTime:3,rest:90, desc:"Espalda paralela al suelo, tira al ombligo"},
  remo_barra_supino: {id:"remo_barra_supino", name:"Remo barra supinado",        muscle:"espalda",    type:"compound",  sets:4,reps:10,repTime:3,rest:90, desc:"Agarre supino, activa más bíceps y espalda baja"},
  remo_mancuerna:    {id:"remo_mancuerna",    name:"Remo mancuerna unilateral",  muscle:"espalda",    type:"compound",  sets:3,reps:12,repTime:3,rest:75, desc:"Rodilla en banco, tira al costado, codo alto"},
  remo_polea_baja:   {id:"remo_polea_baja",   name:"Remo polea baja",            muscle:"espalda",    type:"compound",  sets:4,reps:12,repTime:3,rest:75, desc:"Tira el agarre al abdomen, espalda erguida"},
  peso_muerto:       {id:"peso_muerto",       name:"Peso muerto convencional",   muscle:"espalda",    type:"compound",  sets:4,reps:6, repTime:4,rest:120,desc:"Espalda recta, empuja el suelo, no tires con la espalda"},
  peso_muerto_rum:   {id:"peso_muerto_rum",   name:"Peso muerto rumano",         muscle:"espalda",    type:"compound",  sets:4,reps:10,repTime:3,rest:90, desc:"Caderas atrás, barra cerca de las piernas"},
  pullover_polea:    {id:"pullover_polea",    name:"Pullover en polea",          muscle:"espalda",    type:"isolation", sets:3,reps:12,repTime:3,rest:75, desc:"De pie, tira la barra en arco hasta las caderas"},
  hiperextension:    {id:"hiperextension",    name:"Hiperextensión lumbar",      muscle:"espalda",    type:"isolation", sets:3,reps:15,repTime:3,rest:60, desc:"En banco romano, sube hasta alinear con el cuerpo"},
  curl_barra_ez:     {id:"curl_barra_ez",     name:"Curl barra EZ",              muscle:"biceps",     type:"isolation", sets:3,reps:12,repTime:3,rest:75, desc:"Agarre semipronado, reduce tensión en muñecas"},
  curl_barra_recta:  {id:"curl_barra_recta",  name:"Curl barra recta",           muscle:"biceps",     type:"isolation", sets:3,reps:12,repTime:3,rest:75, desc:"Supinación máxima, aprieta en la cima"},
  curl_mancuernas:   {id:"curl_mancuernas",   name:"Curl mancuernas alterno",    muscle:"biceps",     type:"isolation", sets:3,reps:12,repTime:3,rest:75, desc:"Alterna brazos, supina la muñeca al subir"},
  curl_martillo:     {id:"curl_martillo",     name:"Curl martillo",              muscle:"biceps",     type:"isolation", sets:3,reps:12,repTime:3,rest:60, desc:"Agarre neutro, trabaja braquial y braquiorradial"},
  curl_concentrado:  {id:"curl_concentrado",  name:"Curl concentrado",           muscle:"biceps",     type:"isolation", sets:3,reps:12,repTime:3,rest:60, desc:"Codo apoyado en rodilla, contracción máxima arriba"},
  curl_polea:        {id:"curl_polea",        name:"Curl polea baja",            muscle:"biceps",     type:"isolation", sets:3,reps:15,repTime:3,rest:60, desc:"Tensión constante durante todo el recorrido"},
  curl_inclinado:    {id:"curl_inclinado",    name:"Curl inclinado banco",       muscle:"biceps",     type:"isolation", sets:3,reps:12,repTime:3,rest:60, desc:"Banco 45°, mayor estiramiento del bíceps"},
  curl_predicador:   {id:"curl_predicador",   name:"Curl predicador",            muscle:"biceps",     type:"isolation", sets:3,reps:12,repTime:3,rest:60, desc:"Codo fijo en el soporte, aísla el bíceps"},
  sentadilla:        {id:"sentadilla",        name:"Sentadilla barra libre",     muscle:"cuadriceps", type:"compound",  sets:4,reps:8, repTime:4,rest:120,desc:"Pies anchura hombros, baja paralelo al suelo"},
  sentadilla_goblet: {id:"sentadilla_goblet", name:"Sentadilla goblet",          muscle:"cuadriceps", type:"compound",  sets:3,reps:12,repTime:3,rest:75, desc:"Mancuerna al pecho, rodillas hacia afuera"},
  sentadilla_hack:   {id:"sentadilla_hack",   name:"Sentadilla hack máquina",    muscle:"cuadriceps", type:"compound",  sets:4,reps:12,repTime:3,rest:90, desc:"Pies adelantados para más cuádriceps"},
  sentadilla_bulgara:{id:"sentadilla_bulgara",name:"Sentadilla búlgara",         muscle:"cuadriceps", type:"compound",  sets:3,reps:10,repTime:3,rest:90, desc:"Pie trasero elevado, rodilla delantera sobre talón"},
  prensa:            {id:"prensa",            name:"Prensa de piernas",          muscle:"cuadriceps", type:"compound",  sets:4,reps:12,repTime:3,rest:90, desc:"Pies al centro, baja hasta 90° sin despegar glúteos"},
  ext_cuadriceps:    {id:"ext_cuadriceps",    name:"Extensión cuádriceps",       muscle:"cuadriceps", type:"isolation", sets:3,reps:15,repTime:3,rest:75, desc:"Extiende completamente, pausa 1 segundo arriba"},
  zancadas:          {id:"zancadas",          name:"Zancadas caminando",         muscle:"cuadriceps", type:"compound",  sets:3,reps:12,repTime:3,rest:75, desc:"Alterna piernas avanzando, mantén equilibrio"},
  step_up:           {id:"step_up",           name:"Subida al cajón (step-up)",  muscle:"cuadriceps", type:"compound",  sets:3,reps:12,repTime:3,rest:75, desc:"Sube con una pierna, extiende completamente la cadera"},
  femoral_tumbado:   {id:"femoral_tumbado",   name:"Curl femoral tumbado",       muscle:"femoral",    type:"isolation", sets:3,reps:15,repTime:3,rest:75, desc:"Pausa al llegar arriba, baja lento 3 segundos"},
  femoral_sentado:   {id:"femoral_sentado",   name:"Curl femoral sentado",       muscle:"femoral",    type:"isolation", sets:3,reps:15,repTime:3,rest:75, desc:"Mayor rango inferior, no levantes caderas"},
  peso_muerto_pier:  {id:"peso_muerto_pier",  name:"Peso muerto piernas rígidas",muscle:"femoral",    type:"compound",  sets:4,reps:10,repTime:3,rest:90, desc:"Rodilla ligeramente flexionada, espalda recta"},
  nordic_curl:       {id:"nordic_curl",       name:"Nordic curl",                muscle:"femoral",    type:"compound",  sets:3,reps:8, repTime:4,rest:90, desc:"Avanzado: baja frenando con los isquios"},
  hip_thrust:        {id:"hip_thrust",        name:"Hip thrust con barra",       muscle:"gluteos",    type:"compound",  sets:4,reps:12,repTime:3,rest:90, desc:"Hombros en banco, empuja caderas arriba, aprieta"},
  hip_thrust_mc:     {id:"hip_thrust_mc",     name:"Hip thrust mancuerna",       muscle:"gluteos",    type:"compound",  sets:3,reps:15,repTime:3,rest:75, desc:"Mancuerna en caderas, misma ejecución que barra"},
  patada_gluteo:     {id:"patada_gluteo",     name:"Patada glúteo polea",        muscle:"gluteos",    type:"isolation", sets:3,reps:15,repTime:3,rest:60, desc:"Tobillera en polea baja, extiende cadera atrás"},
  abduccion:         {id:"abduccion",         name:"Abducción en máquina",       muscle:"gluteos",    type:"isolation", sets:3,reps:20,repTime:2,rest:60, desc:"Abre las piernas contra resistencia, pausa al final"},
  sentadilla_sumo:   {id:"sentadilla_sumo",   name:"Sentadilla sumo",            muscle:"gluteos",    type:"compound",  sets:4,reps:12,repTime:3,rest:90, desc:"Pies muy abiertos, puntas hacia afuera, más glúteos"},
  puente_gluteo:     {id:"puente_gluteo",     name:"Puente de glúteo en suelo",  muscle:"gluteos",    type:"isolation", sets:3,reps:20,repTime:2,rest:60, desc:"Tumbado, empuja caderas al techo, aprieta arriba"},
  patada_cuadrupedia:{id:"patada_cuadrupedia",name:"Patada en cuadrupedia",      muscle:"gluteos",    type:"isolation", sets:3,reps:20,repTime:2,rest:60, desc:"A 4 patas, extiende la cadera hacia atrás y arriba"},
  gemelos_pie:       {id:"gemelos_pie",       name:"Elevación gemelos de pie",   muscle:"gemelos",    type:"isolation", sets:4,reps:20,repTime:2,rest:60, desc:"Rango completo, baja el talón por debajo del escalón"},
  gemelos_sentado:   {id:"gemelos_sentado",   name:"Elevación gemelos sentado",  muscle:"gemelos",    type:"isolation", sets:4,reps:20,repTime:2,rest:60, desc:"Trabaja el sóleo, peso en las rodillas"},
  burpees:           {id:"burpees",           name:"Burpees",                    muscle:"cardio",     type:"compound",  sets:4,reps:15,repTime:3,rest:60, desc:"Plancha, flexión, salta arriba con brazos"},
  mountain_climber:  {id:"mountain_climber",  name:"Mountain climber",           muscle:"cardio",     type:"compound",  sets:4,reps:20,repTime:2,rest:45, desc:"Plancha, alterna rodillas al pecho rápido"},
  saltos_comba:      {id:"saltos_comba",      name:"Saltos a la comba",          muscle:"cardio",     type:"compound",  sets:4,reps:50,repTime:1,rest:45, desc:"Muñecas girando, rebota suavemente"},
  jumping_jacks:     {id:"jumping_jacks",     name:"Jumping jacks",              muscle:"cardio",     type:"compound",  sets:4,reps:30,repTime:1,rest:30, desc:"Salta abriendo piernas y brazos simultáneamente"},
  sprints_sitio:     {id:"sprints_sitio",     name:"Sprints en el sitio",        muscle:"cardio",     type:"compound",  sets:6,reps:20,repTime:2,rest:30, desc:"Rodillas altas, máxima velocidad"},
  box_jumps:         {id:"box_jumps",         name:"Saltos al cajón",            muscle:"cardio",     type:"compound",  sets:4,reps:10,repTime:3,rest:60, desc:"Cae con rodillas flexionadas, baja controlado"},
  kettlebell_swing:  {id:"kettlebell_swing",  name:"Kettlebell swing",           muscle:"cardio",     type:"compound",  sets:4,reps:20,repTime:2,rest:60, desc:"Bisagra de cadera, impulso explosivo"},
};

const ABS = [
  {id:"crunch",          name:"Crunch básico",              muscle:"core", type:"isolation", sets:3,reps:20,repTime:2,rest:45, desc:"Sube solo los hombros del suelo, no el cuello"},
  {id:"crunch_bicicleta",name:"Crunch bicicleta",           muscle:"core", type:"isolation", sets:3,reps:20,repTime:2,rest:45, desc:"Codo opuesto a rodilla, alterna lento y controlado"},
  {id:"plancha",         name:"Plancha frontal",            muscle:"core", type:"isolation", sets:3,reps:1, repTime:30,rest:45,desc:"Cuerpo recto como tabla, no eleves las caderas"},
  {id:"plancha_lateral", name:"Plancha lateral",            muscle:"core", type:"isolation", sets:3,reps:1, repTime:20,rest:45,desc:"Cadera arriba, cuerpo en línea recta lateral"},
  {id:"elev_piernas",    name:"Elevación piernas suelo",    muscle:"core", type:"isolation", sets:3,reps:15,repTime:3,rest:45, desc:"Piernas rectas, baja sin tocar el suelo"},
  {id:"elev_piernas_c",  name:"Elevación piernas colgado",  muscle:"core", type:"compound",  sets:3,reps:12,repTime:3,rest:60, desc:"Colgado de la barra, sube las rodillas al pecho"},
  {id:"russian_twist",   name:"Russian twist",              muscle:"core", type:"isolation", sets:3,reps:20,repTime:2,rest:45, desc:"Pies elevados, gira el tronco tocando el suelo"},
  {id:"rueda_abdominal", name:"Rueda abdominal",            muscle:"core", type:"compound",  sets:3,reps:12,repTime:3,rest:60, desc:"Estira lento, contrae el core al volver"},
  {id:"dead_bug",        name:"Dead bug",                   muscle:"core", type:"isolation", sets:3,reps:12,repTime:3,rest:45, desc:"Espalda pegada al suelo, alterna brazo-pierna opuesta"},
  {id:"hollow_body",     name:"Hollow body hold",           muscle:"core", type:"isolation", sets:3,reps:1, repTime:20,rest:45,desc:"Zona lumbar pegada al suelo, piernas y hombros elevados"},
  {id:"dragon_flag",     name:"Dragon flag",                muscle:"core", type:"compound",  sets:3,reps:8, repTime:4,rest:60, desc:"Avanzado: cuerpo recto, desciende lento"},
  {id:"oblicuos_polea",  name:"Oblicuos en polea",          muscle:"core", type:"isolation", sets:3,reps:15,repTime:3,rest:45, desc:"De lado a la polea, rota el tronco hacia abajo"},
];

const DAY_TEMPLATES = {
  empuje: {
    label:"Empuje", emoji:"🔴", desc:"Pecho · Hombros · Tríceps",
    muscles:[
      {id:"pecho",    compound:["press_banca","press_inclinado","press_mancuernas","fondos_pecho"],         isolation:["aperturas_banco","aperturas_polea_b","aperturas_polea_a","pullover"],              slots:[1,1,2,3]},
      {id:"hombros",  compound:["press_militar","press_arnold","press_mancuernas_h"],                       isolation:["elev_laterales","face_pull","pajaros","elev_frontales","encogimientos"],           slots:[1,1,2,3]},
      {id:"triceps",  compound:["fondos_banco_tri"],                                                        isolation:["ext_polea_alta","ext_cuerda","press_frances","patada_triceps","ext_mancuerna_tri"],slots:[0,1,1,2]},
    ],
  },
  tiron: {
    label:"Tirón", emoji:"🔵", desc:"Espalda · Bíceps",
    muscles:[
      {id:"espalda",  compound:["dominadas_prono","jalon_frontal","remo_barra_prono","remo_mancuerna","peso_muerto"], isolation:["remo_polea_baja","pullover_polea","hiperextension"],                  slots:[1,2,3,4]},
      {id:"biceps",   compound:[],                                                                          isolation:["curl_barra_ez","curl_mancuernas","curl_martillo","curl_predicador","curl_inclinado","curl_concentrado","curl_polea"],slots:[1,1,2,3]},
    ],
  },
  pierna: {
    label:"Piernas", emoji:"🟢", desc:"Cuádriceps · Femoral · Glúteos",
    muscles:[
      {id:"cuadriceps",compound:["sentadilla","prensa","sentadilla_hack","sentadilla_bulgara","zancadas"],   isolation:["ext_cuadriceps","step_up"],                                                     slots:[1,1,2,3]},
      {id:"femoral",   compound:["peso_muerto_pier","nordic_curl"],                                         isolation:["femoral_tumbado","femoral_sentado"],                                             slots:[1,1,1,2]},
      {id:"gluteos",   compound:["hip_thrust","sentadilla_sumo"],                                           isolation:["patada_gluteo","abduccion","puente_gluteo","patada_cuadrupedia"],                slots:[1,1,2,2]},
      {id:"gemelos",   compound:[],                                                                         isolation:["gemelos_pie","gemelos_sentado"],                                                 slots:[0,1,1,1]},
    ],
  },
  upper: {
    label:"Upper", emoji:"⬆️", desc:"Tren superior completo",
    muscles:[
      {id:"pecho",    compound:["press_banca","press_inclinado"],    isolation:["aperturas_banco"],         slots:[1,1,1,2]},
      {id:"espalda",  compound:["jalon_frontal","remo_barra_prono"], isolation:["remo_polea_baja"],         slots:[1,1,2,2]},
      {id:"hombros",  compound:["press_militar"],                    isolation:["elev_laterales","face_pull"],slots:[1,1,1,2]},
      {id:"biceps",   compound:[],                                   isolation:["curl_barra_ez","curl_mancuernas"],slots:[0,1,1,1]},
      {id:"triceps",  compound:[],                                   isolation:["ext_polea_alta","press_frances"],slots:[0,1,1,1]},
    ],
  },
  lower: {
    label:"Lower", emoji:"⬇️", desc:"Tren inferior completo",
    muscles:[
      {id:"cuadriceps",compound:["sentadilla","prensa"],             isolation:["ext_cuadriceps"],          slots:[1,1,2,2]},
      {id:"femoral",   compound:["peso_muerto_rum"],                 isolation:["femoral_tumbado"],         slots:[1,1,1,2]},
      {id:"gluteos",   compound:["hip_thrust"],                      isolation:["abduccion","patada_gluteo"],slots:[1,1,1,2]},
      {id:"gemelos",   compound:[],                                  isolation:["gemelos_pie"],             slots:[0,0,1,1]},
    ],
  },
  fullbody: {
    label:"Full Body", emoji:"⚡", desc:"Todo el cuerpo",
    muscles:[
      {id:"cuadriceps",compound:["sentadilla"],                      isolation:["prensa"],                  slots:[1,1,1,1]},
      {id:"pecho",     compound:["press_banca"],                     isolation:["aperturas_banco"],         slots:[1,1,1,1]},
      {id:"espalda",   compound:["peso_muerto","remo_barra_prono"],  isolation:["jalon_frontal"],           slots:[1,1,1,2]},
      {id:"hombros",   compound:["press_militar"],                   isolation:["elev_laterales"],          slots:[0,1,1,1]},
      {id:"biceps",    compound:[],                                  isolation:["curl_mancuernas"],         slots:[0,0,1,1]},
      {id:"triceps",   compound:[],                                  isolation:["ext_polea_alta"],          slots:[0,0,1,1]},
    ],
  },
  cardio: {
    label:"Cardio", emoji:"🔥", desc:"Cardio funcional · HIIT",
    muscles:[
      {id:"cardio",   compound:["burpees","mountain_climber","saltos_comba","jumping_jacks","sprints_sitio","box_jumps","kettlebell_swing"],isolation:[],slots:[3,4,5,6]},
    ],
  },
};

const DURATION_IDX = {30:0,45:1,60:2,90:3};

function buildExerciseList(dayType, duration, objective) {
  const template = DAY_TEMPLATES[dayType];
  if (!template) return [];
  const dIdx = DURATION_IDX[duration]??2;
  const list = [];
  for (const ms of template.muscles) {
    const slots = ms.slots[dIdx];
    if (!slots) continue;
    let picked = 0;
    for (const id of ms.compound) {
      if (picked >= slots) break;
      if (list.find(e=>e.id===id)) continue;
      if (EX[id]) { list.push({...EX[id]}); picked++; }
    }
    for (const id of ms.isolation) {
      if (picked >= slots) break;
      if (list.find(e=>e.id===id)) continue;
      if (EX[id]) { list.push({...EX[id]}); picked++; }
    }
  }
  return list.map(ex => {
    if (objective==="fuerza")     return {...ex, sets:Math.min(ex.sets+1,5), reps:Math.max(ex.reps-2,4), rest:Math.min(ex.rest+30,150)};
    if (objective==="definicion") return {...ex, reps:Math.min(ex.reps+4,20), rest:Math.max(ex.rest-20,30)};
    return ex;
  });
}

function pairAntagonists(exercises) {
  const byMuscle = {};
  for (const ex of exercises) {
    if (!byMuscle[ex.muscle]) byMuscle[ex.muscle]=[];
    byMuscle[ex.muscle].push(ex);
  }
  const paired=[], used=new Set();
  for (const ex of exercises) {
    if (used.has(ex.id)) continue;
    used.add(ex.id); paired.push(ex);
    const ant = MUSCLES[ex.muscle]?.antagonist;
    if (ant && byMuscle[ant]) {
      const antEx = byMuscle[ant].find(e=>!used.has(e.id));
      if (antEx) { used.add(antEx.id); paired.push(antEx); }
    }
  }
  for (const ex of exercises) if (!used.has(ex.id)) { used.add(ex.id); paired.push(ex); }
  return paired;
}

function pickAbs(duration, workMin) {
  const rem = duration - workMin;
  if (rem<=5)  return ABS.slice(0,2);
  if (rem<=10) return ABS.slice(0,3);
  if (rem<=15) return ABS.slice(0,4);
  return ABS.slice(0,5);
}

function getDayPool(dayType) {
  const t = DAY_TEMPLATES[dayType];
  if (!t) return [...ABS];
  const ids = t.muscles.flatMap(m=>[...m.compound,...m.isolation]);
  return [...[...new Set(ids)].map(id=>EX[id]).filter(Boolean), ...ABS];
}

function detectRotation(history, dayType) {
  if (!history||history.length<8) return false;
  const recent = history.filter(h=>h.dayType===dayType).slice(-4);
  if (recent.length<4) return false;
  const sets = recent.map(h=>JSON.stringify((h.exercises||[]).map(e=>e.id).sort()));
  return sets.every(s=>s===sets[0]);
}

function applyRotation(dayType, current, duration, objective) {
  const t = DAY_TEMPLATES[dayType];
  if (!t) return current;
  const dIdx = DURATION_IDX[duration]??2;
  const list = [];
  for (const ms of t.muscles) {
    const slots = ms.slots[dIdx];
    if (!slots) continue;
    const currIds = current.filter(e=>e.muscle===ms.id).map(e=>e.id);
    const all = [...ms.compound,...ms.isolation];
    const rotated = [...all.filter(id=>!currIds.includes(id)),...all.filter(id=>currIds.includes(id))];
    let picked=0;
    for (const id of rotated) {
      if (picked>=slots) break;
      if (EX[id]) { list.push({...EX[id]}); picked++; }
    }
  }
  return list.map(ex=>{
    if (objective==="fuerza")     return {...ex,sets:Math.min(ex.sets+1,5),reps:Math.max(ex.reps-2,4),rest:Math.min(ex.rest+30,150)};
    if (objective==="definicion") return {...ex,reps:Math.min(ex.reps+4,20),rest:Math.max(ex.rest-20,30)};
    return ex;
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// STORAGE
// ═══════════════════════════════════════════════════════════════════════════════
const SK = "gymtimer_v5";
function load() {
  try { const r=localStorage.getItem(SK); if(r) return JSON.parse(r); } catch {}
  return {profile:null, weights:{}, history:[], streak:{count:0,lastDate:null}, notes:{}};
}
function save(d){ try{localStorage.setItem(SK,JSON.stringify(d));}catch{} }
function updateStore(fn){ const next=fn(load()); save(next); return next; }
function updateStreak(){
  updateStore(prev=>{
    const today=new Date().toDateString(), last=prev.streak?.lastDate;
    const yesterday=new Date(Date.now()-86400000).toDateString();
    let count=prev.streak?.count||0;
    if(last===today) return prev;
    count=last===yesterday?count+1:1;
    return{...prev,streak:{count,lastDate:today}};
  });
}
function saveNote(exId, note){
  updateStore(prev=>({...prev,notes:{...(prev.notes||{}),[exId]:note}}));
}
function loadNotes(){ return load().notes||{}; }

// ═══════════════════════════════════════════════════════════════════════════════
// WAKELOCK — keeps screen on during workout
// ═══════════════════════════════════════════════════════════════════════════════
function useWakeLock(active) {
  const lockRef = useRef(null);
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let cancelled = false;
    navigator.wakeLock.request('screen').then(lock => {
      if (cancelled) { lock.release(); return; }
      lockRef.current = lock;
    }).catch(() => {});
    return () => {
      cancelled = true;
      lockRef.current?.release();
      lockRef.current = null;
    };
  }, [active]);
}

// ═══════════════════════════════════════════════════════════════════════════════
// AUDIO + HAPTICS
// ═══════════════════════════════════════════════════════════════════════════════
function vib(p){try{navigator.vibrate?.(p);}catch{}}
function useAudio(){
  const ctx=useRef(null);
  const gc=()=>{if(!ctx.current)ctx.current=new(window.AudioContext||window.webkitAudioContext)();return ctx.current;};
  const b=useCallback((f=880,d=.12,v=.4,t2=0)=>{
    try{const ac=gc(),o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.frequency.value=f;o.type="sine";const t=ac.currentTime+t2;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.start(t);o.stop(t+d+.05);}catch{}
  },[]);
  const endSet=useCallback(()=>{b(660,.1,.3,0);b(880,.1,.3,.15);b(1100,.15,.5,.3);vib([80,40,80,40,120]);},[b]);
  const nextEx=useCallback(()=>{b(770,.09,.4,0);b(990,.12,.4,.12);vib([40,30,40]);},[b]);
  const goBeep=useCallback(()=>{b(550,.1,.3,0);b(880,.2,.5,.12);vib([60,30,100]);},[b]);
  const upBeep=useCallback(()=>{b(660,.06,.15);vib(15);},[b]);
  const dnBeep=useCallback(()=>{b(440,.06,.12);vib(10);},[b]);
  return{endSet,nextEx,goBeep,upBeep,dnBeep};
}

// ═══════════════════════════════════════════════════════════════════════════════
// THEME
// ═══════════════════════════════════════════════════════════════════════════════
const THEMES=[
  {id:"yellow",label:"Amarillo",hex:"#e8ff47",rgb:"232,255,71"},
  {id:"green", label:"Verde",   hex:"#4dff91",rgb:"77,255,145"},
  {id:"cyan",  label:"Cyan",    hex:"#00e5ff",rgb:"0,229,255"},
  {id:"purple",label:"Púrpura", hex:"#bf80ff",rgb:"191,128,255"},
  {id:"pink",  label:"Rosa",    hex:"#ff6bcb",rgb:"255,107,203"},
  {id:"orange",label:"Naranja", hex:"#ff9240",rgb:"255,146,64"},
  {id:"red",   label:"Rojo",    hex:"#ff4d6a",rgb:"255,77,106"},
  {id:"white", label:"Blanco",  hex:"#f0f0f5",rgb:"240,240,245"},
];
const AVATARS=["💪","🦁","⚡","🔥","🐺","🎯","👊","🌟","🦅","🐉","💎","🚀","🏋️","⚔️","🧠","🐻"];

function useTheme(c,dark){
  useEffect(()=>{
    const r=document.documentElement.style;
    r.setProperty("--accent",c.hex); r.setProperty("--accentRgb",c.rgb);
    r.setProperty("--bg",    dark?"#08080f":"#f0f0f5");
    r.setProperty("--bg2",   dark?"#0f0f1a":"#e2e2ec");
    r.setProperty("--bg3",   dark?"#141420":"#d4d4e0");
    r.setProperty("--border",dark?"#1e1e2e":"#c8c8d8");
    r.setProperty("--border2",dark?"#252535":"#b8b8cc");
    r.setProperty("--text",  dark?"#eeeef5":"#0a0a12");
    r.setProperty("--muted", dark?"#666":"#888");
    r.setProperty("--dim",   dark?"#333":"#aaa");
    r.setProperty("--card",  dark?"#0f0f1a":"#ffffff");
  },[c,dark]);
}

// ═══════════════════════════════════════════════════════════════════════════════
// ONBOARDING
// ═══════════════════════════════════════════════════════════════════════════════
function Onboarding({onDone}){
  const[step,setStep]=useState(0);
  const[name,setName]=useState("");
  const[avatar,setAvatar]=useState("💪");
  const[colorId,setColorId]=useState("yellow");
  const color=THEMES.find(c=>c.id===colorId)||THEMES[0];
  return(
    <div className="onboard">
      <div className="ob-logo"><span>⚡</span><h1>GYM<span style={{color:color.hex}}>TIMER</span></h1></div>
      <div className="ob-dots">{[0,1,2].map(i=><div key={i} className="ob-dot" style={{background:i<=step?color.hex:"var(--border2)"}}/>)}</div>
      {step===0&&<div className="ob-block"><div className="ob-title">¿Cómo te llamas?</div><input className="ob-input" placeholder="Tu nombre" value={name} onChange={e=>setName(e.target.value)} autoFocus onKeyDown={e=>e.key==="Enter"&&name.trim()&&setStep(1)}/></div>}
      {step===1&&<div className="ob-block"><div className="ob-title">Tu avatar</div><div className="avatar-grid">{AVATARS.map(a=><button key={a} className="av-btn" style={avatar===a?{borderColor:color.hex,background:`rgba(${color.rgb},.08)`}:{}} onClick={()=>setAvatar(a)}>{a}</button>)}</div></div>}
      {step===2&&<div className="ob-block"><div className="ob-title">Tu color</div><div className="color-grid">{THEMES.map(c=><button key={c.id} className="col-btn" style={colorId===c.id?{borderColor:c.hex}:{}} onClick={()=>setColorId(c.id)}><div className="col-swatch" style={{background:c.hex}}/><span>{c.label}</span></button>)}</div><div className="ob-preview" style={{borderColor:`${color.hex}44`,background:`rgba(${color.rgb},.06)`}}><span style={{fontSize:28}}>{avatar}</span><span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:20,letterSpacing:3,color:color.hex}}>{name||"Tú"}</span></div></div>}
      <div className="ob-btns">
        {step>0&&<button className="ob-back" onClick={()=>setStep(s=>s-1)}>←</button>}
        {step<2?<button className="btn-primary" disabled={step===0&&!name.trim()} onClick={()=>setStep(s=>s+1)}>Siguiente →</button>
               :<button className="btn-primary" onClick={()=>onDone({name:name.trim(),colorId,avatar,dark:true})}>Empezar 🚀</button>}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// WARMUP
// ═══════════════════════════════════════════════════════════════════════════════
function WarmupScreen({onSkip,onDone,accentHex}){
  const[secs,setSecs]=useState(300);
  const[running,setRunning]=useState(false);
  const doneRef=useRef(onDone); doneRef.current=onDone;
  useEffect(()=>{
    if(!running||secs<=0) return;
    const iv=setInterval(()=>setSecs(s=>{if(s<=1){clearInterval(iv);doneRef.current();return 0;}return s-1;}),1000);
    return()=>clearInterval(iv);
  },[running]);
  const mm=String(Math.floor(secs/60)).padStart(2,"0");
  const ss2=String(secs%60).padStart(2,"0");
  return(
    <div className="warmup-screen">
      <div className="wu-title">Calentamiento</div>
      <div className="wu-sub">5 min antes de empezar</div>
      <div className="wu-tips">{["Movilidad de cuello y hombros","Rotaciones de cadera","Sentadillas sin peso ×10","Jumping jacks ×20","Cardio suave 2 min"].map((t,i)=><div key={i} className="wu-tip">✓ {t}</div>)}</div>
      {running?(<>
        <div className="wu-clock" style={{color:accentHex}}>{mm}:{ss2}</div>
        <div className="wu-pbar"><div className="wu-fill" style={{width:`${(300-secs)/300*100}%`,background:accentHex}}/></div>
        <button className="btn-primary" onClick={onDone}>Listo, empezar →</button>
      </>):(
        <div className="wu-btns">
          <button className="btn-primary" onClick={()=>setRunning(true)}>Iniciar timer calentamiento</button>
          <button className="skip-link" onClick={onSkip}>Omitir calentamiento →</button>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ORB — differentiated colors for supersets A/B
// ═══════════════════════════════════════════════════════════════════════════════
function Orb({repProgress,currentRep,totalReps,isRest,timeLeft,accentRgb,isSuperB}){
  const half=repProgress<=.5?repProgress*2:(1-repProgress)*2;
  const scale=.55+half*.55;
  // Blue for rest, orange for superB, accent for normal/superA
  const c=isRest?"90,150,255":isSuperB?"255,146,64":accentRgb;
  return(
    <div className="orb-wrap">
      <div className="orb-ring" style={{transform:`scale(${.35+half*.75})`,opacity:half*.2,  borderColor:`rgba(${c},.4)`}}/>
      <div className="orb-ring" style={{transform:`scale(${.5+half*.6})`, opacity:half*.35, borderColor:`rgba(${c},.55)`}}/>
      <div className="orb" style={{transform:`scale(${scale})`,background:`radial-gradient(circle at 38% 33%, rgba(${c},.22), rgba(${c},.06) 55%, rgba(10,10,18,.95))`,boxShadow:`0 0 ${30+half*70}px rgba(${c},${(.06+half*.18).toFixed(2)})`}}>
        <div className="orb-inner">
          {isRest?(<><span className="o-lbl">DESCANSA</span><span className="o-big">{timeLeft}</span><span className="o-lbl">seg</span></>)
                 :(<><span className="o-rep">{currentRep}</span><span className="o-of">/ {totalReps}</span><span className="o-lbl">{repProgress<=.5?"↑ sube":"↓ baja"}</span></>)}
        </div>
      </div>
      {!isRest&&<div className="rep-dots">{Array.from({length:Math.min(totalReps,20)},(_,i)=><div key={i} className={`rdot ${i<currentRep-1?"done":""} ${i===currentRep-1?"cur":""}`} style={i===currentRep-1?{background:`rgba(${c},1)`,borderColor:`rgba(${c},1)`}:{}}/>)}</div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// IN-TIMER WEIGHT EDITOR
// ═══════════════════════════════════════════════════════════════════════════════
function WeightEditorInline({exId,currentWeight,accentHex,onUpdate}){
  const[editing,setEditing]=useState(false);
  const[val,setVal]=useState(currentWeight?String(currentWeight):"");
  if(!editing) return(
    <button className="weight-inline" onClick={()=>setEditing(true)}>
      {currentWeight?`${currentWeight}kg`:"+ peso"} ✏️
    </button>
  );
  return(
    <div className="weight-inline-edit">
      <button onClick={()=>setVal(v=>Math.max(0,(parseFloat(v)||0)-2.5).toString())}>−</button>
      <input type="number" inputMode="decimal" value={val} onChange={e=>setVal(e.target.value)} style={{width:60,textAlign:"center",background:"var(--bg2)",border:"1px solid var(--border2)",borderRadius:8,color:"var(--text)",fontSize:16,padding:"4px 8px"}}/>
      <button onClick={()=>setVal(v=>((parseFloat(v)||0)+2.5).toString())}>+</button>
      <span style={{color:"var(--muted)",fontSize:12}}>kg</span>
      <button className="weight-confirm" style={{color:accentHex}} onClick={()=>{
        const p=parseFloat(val);
        onUpdate(isNaN(p)?null:p);
        setEditing(false);
      }}>✓</button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// WEIGHT MODAL — post exercise, with option to do all at end
// ═══════════════════════════════════════════════════════════════════════════════
function WeightModal({exercise,prevWeight,suggestion,accentHex,accentRgb,onSave,onDefer}){
  const[kg,setKg]=useState(suggestion?String(suggestion):prevWeight?String(prevWeight):"");
  const[bodyweight,setBodyweight]=useState(false);
  const parsed=parseFloat(kg);
  const isPR=!isNaN(parsed)&&prevWeight&&parsed>prevWeight;
  return(
    <div className="overlay">
      <div className="wmodal">
        <div className="wm-exname">{exercise.name}</div>
        <div className="wm-sub">{exercise.sets} series · {exercise.reps} reps</div>
        {prevWeight&&<div className="wm-prev">
          <div><span className="wm-lbl">Anterior</span><b className="wm-val">{prevWeight}kg</b></div>
          {suggestion&&suggestion!==prevWeight&&<div><span className="wm-lbl">Sugerido</span><b className="wm-val" style={{color:accentHex}}>{suggestion}kg</b></div>}
        </div>}
        {/* Bodyweight toggle */}
        <div className="bw-toggle-row">
          <span>Peso corporal / sin carga</span>
          <button className={`toggle ${bodyweight?"on":""}`} style={bodyweight?{background:accentHex}:{}} onClick={()=>setBodyweight(v=>!v)}><div className="toggle-knob"/></button>
        </div>
        {!bodyweight&&<>
          <div className="field-label">Peso máximo usado</div>
          <div className="wm-row">
            <button className="wm-pm" onClick={()=>setKg(k=>Math.max(0,(parseFloat(k)||0)-2.5).toString())}>−</button>
            <input className="wm-input" type="number" inputMode="decimal" placeholder="—" value={kg} onChange={e=>setKg(e.target.value)}/>
            <button className="wm-pm" onClick={()=>setKg(k=>((parseFloat(k)||0)+2.5).toString())}>+</button>
            <span className="wm-unit">kg</span>
          </div>
        </>}
        {isPR&&!bodyweight&&<div className="wm-pr" style={{color:accentHex,background:`rgba(${accentRgb},.1)`}}>🏆 ¡Nuevo récord personal!</div>}
        <button className="wm-btn" style={{background:accentHex}} onClick={()=>onSave(bodyweight?"bodyweight":isNaN(parsed)?null:parsed)}>Continuar →</button>
        {onDefer&&<button className="wm-skip" onClick={onDefer}>Registrar todo al final del entreno</button>}
        <button className="wm-skip" onClick={()=>onSave(null)}>Omitir</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PRE-EXERCISE CARD
// ═══════════════════════════════════════════════════════════════════════════════
function PreExCard({exercise,prevWeight,suggestion,accentHex,onReady}){
  return(
    <div className="overlay">
      <div className="preex-card">
        <div className="preex-tag">{MUSCLES[exercise.muscle]?.label||exercise.muscle} · {exercise.type==="compound"?"Multiarticular":"Aislamiento"}</div>
        <div className="preex-name">{exercise.name}</div>
        <div className="preex-meta">{exercise.sets} series · {exercise.reps} reps · {exercise.repTime}s/rep · {exercise.rest}s desc</div>
        <div className="preex-desc">{exercise.desc}</div>
        {prevWeight?(
          <div className="preex-weights">
            <div className="pw-item"><span>Última vez</span><b>{prevWeight==="bodyweight"?"Peso corporal":`${prevWeight}kg`}</b></div>
            {suggestion&&prevWeight!=="bodyweight"&&<div className="pw-item" style={{borderColor:`${accentHex}44`}}><span>Hoy prueba</span><b style={{color:accentHex}}>{suggestion}kg</b></div>}
          </div>
        ):<div className="preex-first">Primera vez — elige un peso con el que puedas completar todas las series</div>}
        {exercise.notes&&<div className="preex-note">📝 {exercise.notes}</div>}
        <button className="btn-primary" onClick={onReady}>¡Vamos! →</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// POST-WORKOUT SUMMARY
// ═══════════════════════════════════════════════════════════════════════════════
function WorkoutSummary({exercises,sessW,elapsedMin,dayType,accentHex,accentRgb,onFinish,onDeferred}){
  const data=load();
  // onDeferred: if any exercises were deferred, show weight inputs here
  const [deferredWeights,setDeferredWeights]=useState({});
  const deferred=exercises.filter(e=>!sessW[e.id]&&e.id);

  const allEx=[...Object.values(EX),...ABS];
  const DAY_LABELS={empuje:"🔴 Empuje",tiron:"🔵 Tirón",pierna:"🟢 Piernas",upper:"⬆️ Upper",lower:"⬇️ Lower",fullbody:"⚡ Full Body",cardio:"🔥 Cardio"};

  function saveAll(){
    const allWeights={...sessW,...deferredWeights};
    const date=new Date().toISOString();
    Object.entries(allWeights).forEach(([id,w])=>{
      if(w===null||w===undefined) return;
      updateStore(prev=>({...prev,weights:{...prev.weights,[id]:[...(prev.weights[id]||[]),{date,weight:w}]}}));
    });
    updateStore(prev=>({...prev,history:[...(prev.history||[]),{date,dayType,exercises:exercises.map(e=>({id:e.id,name:e.name})),durationMin:elapsedMin,weights:allWeights}]}));
    updateStreak();
    if(navigator.share){
      const lines=[`🔥 Entreno ${DAY_LABELS[dayType]||dayType} — ${elapsedMin} min`,...Object.entries(allWeights).filter(([,w])=>w&&w!=="bodyweight").map(([id,w])=>{const ex=allEx.find(e=>e.id===id);return`${ex?.name||id}: ${w}kg`;})];
      navigator.share({title:"Mi entreno",text:lines.join("\n")}).catch(()=>{});
    }
    onFinish();
  }

  return(
    <div className="summary-screen">
      <div className="sum-header">
        <div className="sum-title">🔥 Entreno completado</div>
        <div className="sum-meta">{DAY_LABELS[dayType]||dayType} · {elapsedMin} min · {exercises.length} ejercicios</div>
      </div>

      {/* Results per exercise */}
      <div className="sum-list">
        {exercises.map(ex=>{
          const w=sessW[ex.id];
          const hist=data.weights[ex.id]||[];
          const prevBest=hist.length>1?Math.max(...hist.slice(0,-1).map(h=>h.weight)):null;
          const isPR=w&&w!=="bodyweight"&&prevBest&&w>prevBest;
          const isNew=w&&w!=="bodyweight"&&!prevBest&&hist.length>0;
          return(
            <div key={ex.id} className="sum-row">
              <div className="sum-ex">
                <span className="sum-ex-name">{ex.name}</span>
                <span className="sum-ex-muscle">{MUSCLES[ex.muscle]?.label||ex.muscle}</span>
              </div>
              <div className="sum-weight">
                {w==="bodyweight"?<span className="sum-bw">Peso corporal</span>
                :w?<span className={isPR?"sum-pr":isNew?"sum-new":"sum-kg"}>{isPR?"🏆 ":""}{w}kg</span>
                :<span className="sum-none">—</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Deferred weight inputs */}
      {deferred.length>0&&(
        <div className="deferred-block">
          <div className="field-label">Registrar pesos pendientes</div>
          {deferred.map(ex=>{
            const prev=data.weights[ex.id]?.slice(-1)[0]?.weight??null;
            return(
              <div key={ex.id} className="deferred-row">
                <span className="def-name">{ex.name}</span>
                <div className="def-input-row">
                  <button onClick={()=>setDeferredWeights(w=>({...w,[ex.id]:Math.max(0,((w[ex.id])||prev||0)-2.5)}))}>−</button>
                  <input type="number" inputMode="decimal" placeholder={prev?String(prev):"kg"} value={deferredWeights[ex.id]||""} onChange={e=>setDeferredWeights(w=>({...w,[ex.id]:parseFloat(e.target.value)||null}))} style={{width:64,textAlign:"center",background:"var(--bg2)",border:"1px solid var(--border2)",borderRadius:8,color:"var(--text)",fontSize:16,padding:"6px 8px"}}/>
                  <button onClick={()=>setDeferredWeights(w=>({...w,[ex.id]:((w[ex.id])||prev||0)+2.5}))}>+</button>
                  <span style={{color:"var(--muted)",fontSize:12}}>kg</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button className="btn-primary" onClick={saveAll}>💾 Guardar entreno</button>
      <button className="wm-skip" onClick={onFinish}>Salir sin guardar</button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// WORKOUT TIMER
// ═══════════════════════════════════════════════════════════════════════════════
function WorkoutTimer({exercises,mode,duration,dayType,accentHex,accentRgb,onFinish}){
  const{endSet,nextEx,goBeep,upBeep,dnBeep}=useAudio();
  useWakeLock(true); // Keep screen on

  const[exIdx,   setExIdx]  =useState(0);
  const[phase,   setPhase]  =useState("pre");
  const[curSet,  setCurSet] =useState(1);
  const[phaseT,  setPhaseT] =useState(0);
  const[elapsed, setElapsed]=useState(0);
  const[paused,  setPaused] =useState(false);
  const[showW,   setShowW]  =useState(false);
  const[deferAll,setDeferAll]=useState(false);
  const[sessW,   setSessW]  =useState({});
  const[inlineW, setInlineW]=useState({}); // weights edited inline during timer
  const[showSummary,setShowSummary]=useState(false);

  const ex=exercises[exIdx];
  const workDur=ex.repTime*ex.reps;
  const phaseDur=phase==="rest"?ex.rest:workDur;
  const totalSec=duration*60;
  const isSuper=mode==="superseries";
  const isSuperB=isSuper&&phase==="workB";

  const refs=useRef({phase:"pre",exIdx:0,curSet:1,paused:false});
  refs.current={phase,exIdx,curSet,paused};

  const currentRep =phase!=="rest"?Math.min(Math.floor(phaseT/ex.repTime)+1,ex.reps):0;
  const repProgress=phase!=="rest"?(phaseT%ex.repTime)/ex.repTime:0;
  const phaseRem   =Math.max(0,Math.ceil(phaseDur-phaseT));

  const data=load();
  const prevWeight=data.weights[ex.id]?.slice(-1)[0]?.weight??null;
  const suggestion=prevWeight&&prevWeight!=="bodyweight"?Math.round((prevWeight+2.5)*2)/2:null;

  const triggerWeight=useCallback(()=>{ if(!deferAll) setShowW(true); },[deferAll]);

  const moveToNext=useCallback((idx)=>{
    if(idx+1>=exercises.length){
      setShowSummary(true);
    } else {
      setExIdx(i=>{refs.current.exIdx=i+1;return i+1;});
      setCurSet(1); refs.current.curSet=1;
      setPhase("pre"); setPhaseT(0);
    }
  },[exercises]);

  const advancePhase=useCallback((skip=false)=>{
    const{phase:p,exIdx:idx,curSet:cs}=refs.current;
    const e=exercises[idx];
    if(p==="workA"){
      if(!skip&&isSuper){nextEx();setPhase("workB");setPhaseT(0);}
      else{endSet();cs>=e.sets?triggerWeight()||(deferAll&&moveToNext(idx)):(setPhase("rest"),setPhaseT(0));}
    }else if(p==="workB"){
      endSet();cs>=e.sets?triggerWeight()||(deferAll&&moveToNext(idx)):(setPhase("rest"),setPhaseT(0));
    }else if(p==="rest"){
      goBeep();setCurSet(s=>{refs.current.curSet=s+1;return s+1;});setPhase("workA");setPhaseT(0);
    }
  },[isSuper,exercises,endSet,nextEx,goBeep,triggerWeight,deferAll,moveToNext]);

  const skipSeries  =useCallback(()=>advancePhase(true),[advancePhase]);
  const skipExercise=useCallback(()=>{endSet();setPhaseT(0);triggerWeight();if(deferAll)moveToNext(refs.current.exIdx);},[endSet,triggerWeight,deferAll,moveToNext]);

  const handleWeightSaved=useCallback((kg)=>{
    const idx=refs.current.exIdx;
    const curEx=exercises[idx];
    if(kg!==null){
      setSessW(sw=>({...sw,[curEx.id]:kg}));
      if(kg!=="bodyweight"){
        updateStore(prev=>({...prev,weights:{...prev.weights,[curEx.id]:[...(prev.weights[curEx.id]||[]),{date:new Date().toISOString(),weight:kg}]}}));
      }
    }
    setShowW(false);
    moveToNext(idx);
  },[exercises,moveToNext]);

  // Advance when deferred (no weight modal)
  useEffect(()=>{
    if(!deferAll) return;
    // When deferAll is toggled on, close any open weight modal
    setShowW(false);
  },[deferAll]);

  useEffect(()=>{
    if(phase==="done"||phase==="pre"||refs.current.paused||showW||showSummary) return;
    const iv=setInterval(()=>{
      if(refs.current.paused) return;
      setElapsed(e=>{const n=e+.1;if(n>=totalSec){setShowSummary(true);}return n;});
      setPhaseT(pt=>{
        const n=pt+.1,idx=refs.current.exIdx,exc=exercises[idx];
        const dur=refs.current.phase==="rest"?exc.rest:exc.repTime*exc.reps;
        if(refs.current.phase!=="rest"){
          const ph=p=>p%exc.repTime/exc.repTime<=.5?"u":"d";
          const rn=r=>Math.min(Math.floor(r/exc.repTime)+1,exc.reps);
          if(ph(pt)==="u"&&ph(n)==="d")dnBeep();
          if(rn(n)>rn(pt)&&rn(n)<=exc.reps)upBeep();
        }
        if(n>=dur){advancePhase();return 0;}
        return n;
      });
    },100);
    return()=>clearInterval(iv);
  },[phase,showW,showSummary,advancePhase,totalSec,exercises,upBeep,dnBeep]);

  const pct=Math.min(elapsed/totalSec,1);
  const rem=Math.max(0,totalSec-elapsed);
  const mm=String(Math.floor(rem/60)).padStart(2,"0");
  const ss=String(Math.floor(rem%60)).padStart(2,"0");

  // Show summary
  if(showSummary) return(
    <WorkoutSummary
      exercises={exercises}
      sessW={sessW}
      elapsedMin={Math.round(elapsed/60)}
      dayType={dayType}
      accentHex={accentHex}
      accentRgb={accentRgb}
      onFinish={onFinish}
    />
  );

  if(phase==="pre") return(
    <PreExCard exercise={ex} prevWeight={prevWeight} suggestion={suggestion} accentHex={accentHex}
      onReady={()=>{setPhase("workA");setPhaseT(0);goBeep();}}/>
  );

  const partnerEx=isSuper&&phase==="workA"&&exercises[exIdx+1]?exercises[exIdx+1]:null;
  const currentInlineW=inlineW[ex.id]??sessW[ex.id]??null;

  return(
    <div className="timer-screen">
      {showW&&<WeightModal exercise={ex} prevWeight={prevWeight} suggestion={suggestion} accentHex={accentHex} accentRgb={accentRgb}
        onSave={handleWeightSaved}
        onDefer={()=>{setDeferAll(true);setShowW(false);moveToNext(refs.current.exIdx);}}/>}

      <div className="t-header">
        <div className="t-left">
          <div className="t-exname">{ex.name}</div>
          <div className="t-meta">
            <span className="t-muscle-tag">{MUSCLES[ex.muscle]?.label||ex.muscle}</span>
            <span className="t-set">Serie {curSet}/{ex.sets}</span>
            <span className="t-exc">{exIdx+1}/{exercises.length}</span>
            {isSuper&&<span className="t-super-badge" style={{color:isSuperB?"#ff9240":accentHex,borderColor:isSuperB?"rgba(255,146,64,.3)":`rgba(${accentRgb},.3)`}}>{isSuperB?"EJ B":"EJ A"}</span>}
          </div>
          {isSuper&&phase==="workA"&&partnerEx&&<div className="t-hint">↔ Siguiente: <b>{partnerEx.name}</b></div>}
          {/* Inline weight editor */}
          <WeightEditorInline exId={ex.id} currentWeight={currentInlineW} accentHex={accentHex}
            onUpdate={w=>{setInlineW(iw=>({...iw,[ex.id]:w}));setSessW(sw=>({...sw,[ex.id]:w}));}}/>
        </div>
        <div className="t-clock">{mm}:{ss}</div>
      </div>

      <div className="pbar"><div className="pbar-fill" style={{width:`${pct*100}%`,background:`linear-gradient(90deg,${accentHex},rgba(${accentRgb},.5))`}}/></div>
      <div className="ex-dots">{exercises.map((e,i)=><div key={e.id+i} title={e.name} className={`ex-dot ${i<exIdx?"done":""} ${i===exIdx?"cur":""}`} style={i===exIdx?{background:accentHex,borderColor:accentHex}:{}}/>)}</div>

      <Orb repProgress={repProgress} currentRep={currentRep} totalReps={ex.reps} isRest={phase==="rest"} timeLeft={phaseRem} accentRgb={accentRgb} isSuperB={isSuperB}/>

      <div className={`phase-pill ${phase==="rest"?"rest":isSuperB?"superb":""}`}
        style={phase==="rest"?{}:isSuperB?{borderColor:"rgba(255,146,64,.25)",background:"rgba(255,146,64,.08)",color:"#ff9240"}:{borderColor:`rgba(${accentRgb},.25)`,background:`rgba(${accentRgb},.08)`,color:accentHex}}>
        {phase==="rest"?"DESCANSA":isSuperB?"EJ B — ANTAGONISTA":"EJECUTA"}
      </div>

      <div className="skip-row">
        <button className="skip-btn" onClick={skipSeries}>⏭ Terminar serie</button>
        <button className="skip-btn" style={{borderColor:`rgba(${accentRgb},.3)`,color:accentHex}} onClick={skipExercise}>⏩ Saltar ejercicio</button>
      </div>
      <div className="t-controls">
        <button className="ctrl" onClick={()=>setShowSummary(true)}>✕</button>
        <button className="ctrl primary" style={{background:accentHex}} onClick={()=>setPaused(p=>!p)}>{paused?"▶":"⏸"}</button>
        <button className="ctrl" onClick={()=>{setPhase("workA");setPhaseT(0);goBeep();}}>↺</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXERCISE SELECTOR + EDITOR
// ═══════════════════════════════════════════════════════════════════════════════
function ExSelector({dayType,currentIds,onAdd,onClose}){
  const[search,setSearch]=useState("");
  const[group,setGroup]=useState("all");
  const pool=getDayPool(dayType);
  const muscles=["all",...new Set(pool.map(e=>MUSCLES[e.muscle]?.label||e.muscle))];
  const filtered=pool.filter(e=>{
    const mG=group==="all"||(MUSCLES[e.muscle]?.label||e.muscle)===group;
    const mS=!search||e.name.toLowerCase().includes(search.toLowerCase());
    return mG&&mS&&!currentIds.includes(e.id);
  });
  return(
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="selector-modal">
        <div className="sel-header"><span className="sel-title">Añadir ejercicio</span><button className="em-close" onClick={onClose}>✕</button></div>
        <input className="sel-search" placeholder="🔍 Buscar..." value={search} onChange={e=>setSearch(e.target.value)}/>
        <div className="sel-groups">{muscles.map(g=><button key={g} className={`sel-grp ${group===g?"on":""}`} onClick={()=>setGroup(g)}>{g==="all"?"Todos":g}</button>)}</div>
        <div className="sel-list">
          {filtered.length===0?<div className="sel-empty">Sin resultados</div>
          :filtered.map(e=>(
            <button key={e.id} className="sel-ex" onClick={()=>onAdd({...e})}>
              <div className="sel-ex-info">
                <span className="sel-ex-name">{e.name}</span>
                <span className="sel-ex-muscle">{MUSCLES[e.muscle]?.label||e.muscle} · {e.type==="compound"?"Multiarticular":"Aislamiento"}</span>
                <span className="sel-ex-meta">{e.sets}×{e.reps} · {e.rest}s desc</span>
              </div>
              <span className="sel-add-icon">+</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ExEditor({exercises,dayType,onUpdate}){
  const notes=loadNotes();
  const[list,setList]=useState(()=>exercises.map(e=>({...e,notes:notes[e.id]||e.notes||""})));
  const[adding,setAdding]=useState(false);
  const[editIdx,setEditIdx]=useState(null);
  function upd(i,f,v){setList(l=>l.map((e,j)=>j===i?{...e,[f]:v}:e));}
  function saveAndClose(){
    // Persist notes
    list.forEach(e=>{ if(e.notes!==undefined) saveNote(e.id,e.notes); });
    onUpdate(list);
  }
  return(
    <>
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&saveAndClose()}>
      <div className="editor-modal">
        <div className="em-header"><span className="em-title">Editar rutina</span><button className="em-close" onClick={saveAndClose}>✓ Listo</button></div>
        <div className="em-list">
          {list.map((ex,i)=>(
            <div key={ex.id+i} className="em-row">
              <div className="em-top" onClick={()=>setEditIdx(editIdx===i?null:i)}>
                <span className="em-num">{i+1}</span>
                <div className="em-info"><span className="em-name">{ex.name}</span><span className="em-muscle-tag">{MUSCLES[ex.muscle]?.label||ex.muscle}</span></div>
                <span className="em-summary">{ex.sets}×{ex.reps} · {ex.rest}s</span>
                <button className="em-del" onClick={e=>{e.stopPropagation();setList(l=>l.filter((_,j)=>j!==i));if(editIdx===i)setEditIdx(null);}}>✕</button>
                <span className="em-chevron">{editIdx===i?"▲":"▼"}</span>
              </div>
              {editIdx===i&&(
                <div className="em-fields">
                  {[["sets","Series",1,6,1],["reps","Reps",1,30,1],["repTime","s/rep",1,10,1],["rest","Desc(s)",0,300,15]].map(([f,lbl,mn,mx,step])=>(
                    <div key={f} className="em-field"><label>{lbl}</label><div className="spin"><button onClick={()=>upd(i,f,Math.max(mn,ex[f]-step))}>−</button><span>{ex[f]}{f==="rest"?"s":""}</span><button onClick={()=>upd(i,f,Math.min(mx,ex[f]+step))}>+</button></div></div>
                  ))}
                  <div className="em-field full"><label>Notas</label><input className="em-notes" placeholder="Ej: agarre estrecho, mancuernas 20kg..." value={ex.notes||""} onChange={e=>upd(i,"notes",e.target.value)}/></div>
                </div>
              )}
            </div>
          ))}
        </div>
        <button className="em-add-btn" onClick={()=>setAdding(true)}>+ Añadir ejercicio</button>
      </div>
    </div>
    {adding&&<ExSelector dayType={dayType} currentIds={list.map(e=>e.id)} onAdd={e=>{setList(l=>[...l,e]);setAdding(false);}} onClose={()=>setAdding(false)}/>}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// RECORDS / HISTORY
// ═══════════════════════════════════════════════════════════════════════════════
function RecordsScreen({accentHex,onBack}){
  const data=load();
  const allEx=[...Object.values(EX),...ABS];
  const entries=Object.entries(data.weights).map(([id,arr])=>{
    const ex=allEx.find(e=>e.id===id);
    const nums=arr.filter(h=>typeof h.weight==="number").map(h=>h.weight);
    if(!nums.length) return null;
    const best=Math.max(...nums), recent=nums[nums.length-1];
    const prog=nums.length>1?nums[nums.length-1]-nums[0]:0;
    return{id,name:ex?.name||id,muscle:ex?MUSCLES[ex.muscle]?.label||ex.muscle:"—",best,recent,sessions:arr.length,prog};
  }).filter(Boolean).sort((a,b)=>a.name.localeCompare(b.name));
  return(
    <div className="screen">
      <div className="s-header"><button className="back" onClick={onBack}>←</button><h2>🏆 Pesos máximos</h2></div>
      {entries.length===0?<div className="empty">Aún no hay registros.</div>
      :<div className="rec-list">{entries.map(e=>(
        <div key={e.id} className="rec-card">
          <div className="rc-top"><span className="rc-name">{e.name}</span><span className="rc-muscle">{e.muscle}</span></div>
          <div className="rc-stats">
            <div className="rc-stat"><div className="rc-val" style={{color:accentHex}}>{e.best}kg</div><div className="rc-lbl">Máximo</div></div>
            <div className="rc-stat"><div className="rc-val">{e.recent}kg</div><div className="rc-lbl">Último</div></div>
            <div className="rc-stat"><div className="rc-val">{e.sessions}</div><div className="rc-lbl">Sesiones</div></div>
            {e.prog!==0&&<div className="rc-stat"><div className="rc-val" style={{color:e.prog>0?"#6aff9a":"#ff6a6a"}}>{e.prog>0?"+":""}{e.prog.toFixed(1)}kg</div><div className="rc-lbl">Progreso</div></div>}
          </div>
        </div>
      ))}</div>}
    </div>
  );
}

function HistoryScreen({onBack}){
  const data=load();
  const allEx=[...Object.values(EX),...ABS];
  const DAY_LABELS={empuje:"🔴 Empuje",tiron:"🔵 Tirón",pierna:"🟢 Piernas",upper:"⬆️ Upper",lower:"⬇️ Lower",fullbody:"⚡ Full Body",cardio:"🔥 Cardio"};
  return(
    <div className="screen">
      <div className="s-header"><button className="back" onClick={onBack}>←</button><h2>📋 Historial</h2></div>
      {[...(data.history||[])].reverse().slice(0,30).length===0?<div className="empty">Aún no hay entrenos.</div>
      :<div className="hist-list">{[...(data.history||[])].reverse().slice(0,30).map((h,i)=>{
        const d=new Date(h.date);
        return(
          <div key={i} className="hist-card">
            <div className="hc-row"><span className="hc-date">{d.toLocaleDateString("es-ES",{weekday:"short",day:"numeric",month:"short"})}</span><span className="hc-tag">{DAY_LABELS[h.dayType]||h.dayType}</span><span className="hc-dur">{h.durationMin} min</span></div>
            <div className="hc-exlist">{h.exercises?.map(e=>e.name).join(" · ")}</div>
            {h.weights&&Object.keys(h.weights).length>0&&<div className="hc-weights">{Object.entries(h.weights).filter(([,w])=>w&&w!=="bodyweight").map(([id,w])=>{const ex=allEx.find(e=>e.id===id);return<span key={id}>{ex?.name||id}: <b>{w}kg</b></span>;})}</div>}
          </div>
        );
      })}</div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROFILE
// ═══════════════════════════════════════════════════════════════════════════════
function ProfileSettings({profile,dark,onSave,onBack}){
  const[name,setName]=useState(profile.name);
  const[colorId,setColorId]=useState(profile.colorId);
  const[avatar,setAvatar]=useState(profile.avatar);
  const[isDark,setIsDark]=useState(dark);
  const color=THEMES.find(c=>c.id===colorId)||THEMES[0];
  return(
    <div className="screen">
      <div className="s-header"><button className="back" onClick={onBack}>←</button><h2>Mi perfil</h2></div>
      <div className="field-label">Nombre</div>
      <input className="ob-input" value={name} onChange={e=>setName(e.target.value)}/>
      <div className="field-label">Avatar</div>
      <div className="avatar-grid">{AVATARS.map(a=><button key={a} className="av-btn" style={avatar===a?{borderColor:color.hex,background:`rgba(${color.rgb},.08)`}:{}} onClick={()=>setAvatar(a)}>{a}</button>)}</div>
      <div className="field-label">Color de tema</div>
      <div className="color-grid">{THEMES.map(c=><button key={c.id} className="col-btn" style={colorId===c.id?{borderColor:c.hex}:{}} onClick={()=>setColorId(c.id)}><div className="col-swatch" style={{background:c.hex}}/><span>{c.label}</span></button>)}</div>
      <div className="field-label">Apariencia</div>
      <div className="dark-toggle-row"><span>Modo oscuro</span><button className={`toggle ${isDark?"on":""}`} style={isDark?{background:color.hex}:{}} onClick={()=>setIsDark(d=>!d)}><div className="toggle-knob"/></button></div>
      <div className="ob-preview" style={{borderColor:`${color.hex}44`,background:`rgba(${color.rgb},.06)`}}><span style={{fontSize:28}}>{avatar}</span><span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:20,letterSpacing:3,color:color.hex}}>{name||"Tú"}</span></div>
      <button className="btn-primary" onClick={()=>onSave({name,colorId,avatar,dark:isDark})}>Guardar cambios</button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// SETUP
// ═══════════════════════════════════════════════════════════════════════════════
const OBJECTIVES=[
  {id:"hipertrofia",label:"Hipertrofia",desc:"Volumen moderado · más masa"},
  {id:"fuerza",     label:"Fuerza",     desc:"Cargas altas · pocas reps"},
  {id:"definicion", label:"Definición", desc:"Más reps · menos descanso"},
];

function SetupScreen({profile,accentHex,accentRgb,onStart,onRecords,onHistory,onProfile}){
  const data=load();
  const notes=loadNotes();
  const[dayType, setDayType] =useState(null);
  const[duration,setDuration]=useState(60);
  const[mode,    setMode]    =useState("simple");
  const[objective,setObj]   =useState("hipertrofia");
  const[addAbs,  setAddAbs] =useState(false);
  const[exercises,setEx]    =useState([]);
  const[editing, setEditing]=useState(false);
  const[rotBanner,setRot]   =useState(false);

  function rebuild(dt,dur,obj,abs){
    if(!dt) return;
    let list=buildExerciseList(dt,dur,obj);
    // Apply persisted notes
    list=list.map(ex=>({...ex,notes:notes[ex.id]||""}));
    if(abs){
      const baseMin=Math.round(list.reduce((s,e)=>s+e.sets*(e.reps*e.repTime+e.rest),0)/60);
      list=[...list,...pickAbs(dur,baseMin).map(ex=>({...ex,notes:notes[ex.id]||""}))];
    }
    setEx(list);
    setRot(detectRotation(data.history,dt));
  }

  useEffect(()=>rebuild(dayType,duration,objective,addAbs),[dayType,duration,objective,addAbs]);

  const workSec=exercises.reduce((s,e)=>s+e.sets*(e.reps*e.repTime+e.rest),0);
  const workMin=Math.round(workSec/60);
  const fitOk  =workMin<=duration;
  const streak =data.streak?.count||0;

  const byMuscle={};
  for(const ex of exercises){
    const m=MUSCLES[ex.muscle]?.label||ex.muscle;
    if(!byMuscle[m]) byMuscle[m]=[];
    byMuscle[m].push(ex);
  }

  return(
    <div className="screen">
      <div className="home-header">
        <div className="logo"><span>⚡</span><h1>GYM<span style={{color:accentHex}}>TIMER</span></h1></div>
        <button className="profile-btn" onClick={onProfile}><span style={{fontSize:18}}>{profile.avatar}</span><span style={{color:accentHex,fontFamily:"'Bebas Neue',sans-serif",fontSize:15,letterSpacing:2}}>{profile.name}</span></button>
      </div>

      {streak>0&&<div className="streak-bar" style={{borderColor:`${accentHex}33`,background:`rgba(${accentRgb},.06)`}}>🔥 Racha: <b style={{color:accentHex}}>{streak} {streak===1?"entreno":"entrenos"}</b> esta semana</div>}

      <div className="quick-row">
        <button className="quick-btn" onClick={onRecords}>🏆 Récords</button>
        <button className="quick-btn" onClick={onHistory}>📋 Historial</button>
      </div>

      <div className="field-label">¿Qué entrenas hoy?</div>
      <div className="day-grid">
        {Object.entries(DAY_TEMPLATES).map(([id,t])=>(
          <button key={id} className={`day-card ${dayType===id?"active":""}`}
            style={dayType===id?{borderColor:accentHex,background:`rgba(${accentRgb},.05)`}:{}}
            onClick={()=>setDayType(id)}>
            <span className="dc-emoji">{t.emoji}</span>
            <span className="dc-label" style={dayType===id?{color:accentHex}:{}}>{t.label}</span>
            <span className="dc-desc">{t.desc}</span>
          </button>
        ))}
      </div>

      {dayType&&(<>
        {rotBanner&&<div className="rot-banner">🔄 <b>4 semanas con la misma rutina.</b> ¿Aplicar variación?<button className="rot-btn" style={{color:accentHex}} onClick={()=>{setEx(applyRotation(dayType,exercises,duration,objective));setRot(false);}}>Aplicar cambios</button></div>}

        <div className="field-label">Objetivo</div>
        <div className="obj-row">{OBJECTIVES.map(o=><button key={o.id} className={`obj-btn ${objective===o.id?"active":""}`} style={objective===o.id?{borderColor:accentHex,color:accentHex,background:`rgba(${accentRgb},.06)`}:{}} onClick={()=>setObj(o.id)}><span className="obj-label">{o.label}</span><span className="obj-desc">{o.desc}</span></button>)}</div>

        <div className="field-label">Tiempo disponible</div>
        <div className="chip-row">{[30,45,60,90].map(v=><button key={v} className={`chip ${duration===v?"active":""}`} style={duration===v?{background:accentHex,borderColor:accentHex,color:"#08080f"}:{}} onClick={()=>setDuration(v)}>{v} min</button>)}</div>

        <div className="field-label">Modo</div>
        <div className="chip-row">
          <button className={`chip ${mode==="simple"?"active":""}`} style={mode==="simple"?{background:accentHex,borderColor:accentHex,color:"#08080f"}:{}} onClick={()=>setMode("simple")}>Series</button>
          <button className={`chip ${mode==="superseries"?"active":""}`} style={mode==="superseries"?{background:accentHex,borderColor:accentHex,color:"#08080f"}:{}} onClick={()=>setMode("superseries")}>Superseries</button>
        </div>
        {mode==="superseries"&&<div className="super-info">↔ Los ejercicios se combinan por <b>antagonistas</b>: pecho↔espalda, cuádriceps↔femoral, bíceps↔tríceps. Sin pausa entre ellos.</div>}

        <div className="abs-block">
          <div className="abs-block-header">
            <div><div className="abs-block-title">🔲 Bloque de Abs</div><div className="abs-block-sub">Al final · cantidad según tiempo restante</div></div>
            <button className={`toggle ${addAbs?"on":""}`} style={addAbs?{background:accentHex}:{}} onClick={()=>setAddAbs(v=>!v)}><div className="toggle-knob"/></button>
          </div>
          {addAbs&&<div className="abs-preview">{exercises.filter(e=>ABS.find(a=>a.id===e.id)).map((ex,i)=><span key={i} className="abs-pill">{ex.name}</span>)}</div>}
        </div>

        <div className="ex-preview-header">
          <span className="field-label" style={{marginBottom:0}}>{exercises.length} ejercicios</span>
          <button className="edit-link" onClick={()=>setEditing(true)}>✏️ Editar</button>
        </div>
        {Object.entries(byMuscle).map(([muscle,exs])=>(
          <div key={muscle} className="muscle-group">
            <div className="mg-label">{muscle}</div>
            {exs.map((ex,i)=>(
              <div key={ex.id+i} className="ep-row">
                <div className="ep-left">
                  <span className={`ep-type ${ex.type==="compound"?"comp":"iso"}`}>{ex.type==="compound"?"M":"A"}</span>
                  <div><div className="ep-name">{ex.name}</div>{ex.notes&&<div className="ep-note">📝 {ex.notes}</div>}</div>
                </div>
                <div className="ep-right"><span>{ex.sets}×{ex.reps}</span><span className="ep-rest">{ex.rest}s</span></div>
              </div>
            ))}
          </div>
        ))}

        <div className={`fit-bar ${fitOk?"ok":"warn"}`}>
          <div className="fit-track"><div className="fit-fill" style={{width:`${Math.min(workMin/duration*100,100)}%`,background:fitOk?accentHex:"#ff5555"}}/></div>
          <span>{fitOk?`✓ ~${workMin} min · encaja en ${duration} min`:`⚠️ ~${workMin} min · excede ${duration} min`}</span>
        </div>

        <button className="btn-primary" onClick={()=>{
          const finalEx=mode==="superseries"?pairAntagonists(exercises):exercises;
          onStart({exercises:finalEx,mode,duration,dayType,objective});
        }}>EMPEZAR</button>
      </>)}

      {editing&&<ExEditor exercises={exercises} dayType={dayType} onUpdate={updated=>{setEx(updated);setEditing(false);}}/>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// APP ROOT
// ═══════════════════════════════════════════════════════════════════════════════
export default function GymTimer(){
  const[appData,setAppData]=useState(()=>load());
  const[screen, setScreen] =useState(()=>load().profile?"setup":"onboard");
  const[config, setConfig] =useState(null);
  const[warmup, setWarmup] =useState(false);

  const profile =appData.profile||{name:"Tú",colorId:"yellow",avatar:"💪",dark:true};
  const colorObj=THEMES.find(c=>c.id===profile.colorId)||THEMES[0];
  const dark    =profile.dark!==false;

  useTheme(colorObj,dark);
  function refresh(){setAppData(load());}
  function saveProfile(p){updateStore(prev=>({...prev,profile:p}));refresh();setScreen("setup");}
  const handleWarmupDone=useCallback(()=>{setWarmup(false);setScreen("workout");},[]);

  return(
    <div className="app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        :root{--accent:#e8ff47;--accentRgb:232,255,71;--bg:#08080f;--bg2:#0f0f1a;--bg3:#141420;--border:#1e1e2e;--border2:#252535;--text:#eeeef5;--muted:#666;--dim:#333;--card:#0f0f1a;}
        .app{min-height:100vh;background:var(--bg);color:var(--text);font-family:'DM Sans',sans-serif;display:flex;align-items:flex-start;justify-content:center;transition:background .3s,color .3s;}
        .screen{width:100%;max-width:440px;padding:24px 18px 60px;display:flex;flex-direction:column;gap:14px;}
        .s-header{display:flex;align-items:center;gap:12px;}
        .s-header h2{font-family:'Bebas Neue',sans-serif;font-size:24px;letter-spacing:3px;}
        .back{background:transparent;border:1px solid var(--border);border-radius:50%;width:36px;height:36px;color:var(--muted);font-size:15px;cursor:pointer;}
        .back:hover{border-color:var(--muted);color:var(--text);}
        .field-label{font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:var(--muted);}
        .empty{color:var(--dim);font-size:14px;text-align:center;padding:40px 0;line-height:1.9;}
        .btn-primary{width:100%;padding:16px;border-radius:13px;border:none;background:var(--accent);color:#08080f;font-family:'Bebas Neue',sans-serif;font-size:20px;letter-spacing:4px;cursor:pointer;transition:all .2s;}
        .btn-primary:hover{opacity:.9;transform:translateY(-1px);}
        .btn-primary:disabled{opacity:.3;pointer-events:none;}
        /* ONBOARD */
        .onboard{width:100%;max-width:380px;padding:40px 20px 60px;display:flex;flex-direction:column;gap:20px;min-height:100vh;}
        .ob-logo{display:flex;align-items:center;gap:10px;}
        .ob-logo span{font-size:24px;}
        .ob-logo h1{font-family:'Bebas Neue',sans-serif;font-size:32px;letter-spacing:5px;}
        .ob-dots{display:flex;gap:6px;}
        .ob-dot{width:24px;height:3px;border-radius:2px;transition:background .3s;}
        .ob-block{display:flex;flex-direction:column;gap:12px;}
        .ob-title{font-family:'Bebas Neue',sans-serif;font-size:28px;letter-spacing:3px;}
        .ob-input{background:var(--bg2);border:1.5px solid var(--border2);border-radius:12px;padding:14px 16px;color:var(--text);font-size:18px;font-family:'DM Sans',sans-serif;width:100%;}
        .ob-input:focus{outline:none;border-color:var(--accent);}
        .avatar-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;}
        .av-btn{aspect-ratio:1;border-radius:12px;border:1.5px solid var(--border);background:var(--bg2);font-size:24px;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;}
        .av-btn:hover{border-color:var(--border2);}
        .color-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;}
        .col-btn{border-radius:10px;border:1.5px solid var(--border);background:var(--bg2);padding:10px 6px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;transition:all .2s;}
        .col-swatch{width:26px;height:26px;border-radius:50%;}
        .col-btn span{font-size:10px;color:var(--muted);font-weight:500;}
        .ob-preview{display:flex;align-items:center;justify-content:center;gap:12px;border:1.5px solid;border-radius:14px;padding:16px;}
        .ob-btns{display:flex;gap:10px;}
        .ob-back{width:46px;height:46px;border-radius:50%;border:1px solid var(--border);background:transparent;color:var(--muted);font-size:16px;cursor:pointer;}
        /* SETUP */
        .home-header{display:flex;align-items:center;justify-content:space-between;}
        .logo{display:flex;align-items:center;gap:8px;}
        .logo span{font-size:22px;}
        .logo h1{font-family:'Bebas Neue',sans-serif;font-size:30px;letter-spacing:5px;}
        .profile-btn{display:flex;align-items:center;gap:8px;background:var(--bg2);border:1px solid var(--border);border-radius:100px;padding:7px 12px;cursor:pointer;}
        .profile-btn:hover{border-color:var(--muted);}
        .streak-bar{display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:10px;border:1px solid;font-size:13px;color:var(--muted);}
        .quick-row{display:flex;gap:8px;}
        .quick-btn{flex:1;padding:10px;border-radius:10px;border:1px solid var(--border);background:var(--bg2);color:var(--muted);font-size:13px;font-family:'DM Sans',sans-serif;cursor:pointer;}
        .quick-btn:hover{border-color:var(--muted);color:var(--text);}
        .day-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;}
        .day-card{background:var(--bg2);border:1.5px solid var(--border);border-radius:12px;padding:12px;cursor:pointer;text-align:left;display:flex;flex-direction:column;gap:3px;transition:all .2s;}
        .day-card:hover:not(.active){border-color:var(--border2);}
        .dc-emoji{font-size:19px;}
        .dc-label{font-family:'Bebas Neue',sans-serif;font-size:16px;letter-spacing:2px;}
        .dc-desc{font-size:10px;color:var(--muted);line-height:1.4;}
        .rot-banner{background:rgba(255,180,50,.08);border:1px solid rgba(255,180,50,.25);border-radius:10px;padding:12px 14px;font-size:13px;color:#ffb432;display:flex;flex-direction:column;gap:8px;}
        .rot-btn{background:transparent;border:1px solid currentColor;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:12px;font-weight:700;font-family:'DM Sans',sans-serif;align-self:flex-start;}
        .obj-row{display:flex;gap:8px;}
        .obj-btn{flex:1;padding:10px 8px;border-radius:10px;border:1px solid var(--border);background:var(--bg2);cursor:pointer;display:flex;flex-direction:column;gap:3px;text-align:left;transition:all .2s;}
        .obj-label{font-size:12px;font-weight:700;color:var(--muted);}
        .obj-desc{font-size:10px;color:var(--dim);}
        .obj-btn.active .obj-label{color:inherit;}
        .chip-row{display:flex;gap:7px;}
        .chip{flex:1;padding:9px 6px;border-radius:9px;border:1px solid var(--border);background:var(--bg2);color:var(--muted);font-size:13px;font-weight:500;cursor:pointer;transition:all .2s;font-family:'DM Sans',sans-serif;}
        .chip:hover:not(.active){border-color:var(--border2);color:var(--text);}
        .super-info{font-size:12px;color:var(--muted);background:var(--bg2);border:1px solid var(--border);border-radius:10px;padding:10px 14px;line-height:1.5;}
        .abs-block{background:var(--bg2);border:1px solid var(--border);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px;}
        .abs-block-header{display:flex;align-items:center;justify-content:space-between;gap:12px;}
        .abs-block-title{font-size:14px;font-weight:700;color:var(--text);}
        .abs-block-sub{font-size:11px;color:var(--muted);margin-top:2px;}
        .abs-preview{display:flex;flex-wrap:wrap;gap:6px;}
        .abs-pill{font-size:11px;color:var(--muted);background:var(--bg3);padding:3px 10px;border-radius:100px;border:1px solid var(--border);}
        .toggle{width:46px;height:26px;border-radius:100px;border:none;background:var(--border2);cursor:pointer;position:relative;transition:background .3s;flex-shrink:0;}
        .toggle-knob{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .3s;box-shadow:0 1px 4px rgba(0,0,0,.3);}
        .toggle.on .toggle-knob{transform:translateX(20px);}
        .dark-toggle-row,.bw-toggle-row{display:flex;justify-content:space-between;align-items:center;background:var(--bg2);border:1px solid var(--border);border-radius:10px;padding:12px 16px;}
        .dark-toggle-row span,.bw-toggle-row span{font-size:14px;font-weight:500;}
        .ex-preview-header{display:flex;align-items:center;justify-content:space-between;}
        .edit-link{font-size:12px;color:var(--muted);cursor:pointer;background:transparent;border:1px solid var(--border);border-radius:8px;padding:5px 10px;font-family:'DM Sans',sans-serif;}
        .edit-link:hover{color:var(--text);border-color:var(--muted);}
        .muscle-group{display:flex;flex-direction:column;gap:4px;}
        .mg-label{font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--muted);padding:2px 0 2px 2px;}
        .ep-row{display:flex;align-items:center;justify-content:space-between;background:var(--bg2);border:1px solid var(--border);border-radius:9px;padding:9px 12px;}
        .ep-left{display:flex;align-items:center;gap:9px;}
        .ep-type{width:20px;height:20px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;flex-shrink:0;}
        .ep-type.comp{background:rgba(var(--accentRgb),.15);color:var(--accent);}
        .ep-type.iso{background:var(--bg3);color:var(--muted);}
        .ep-name{font-size:13px;font-weight:600;color:var(--text);}
        .ep-note{font-size:10px;color:var(--muted);margin-top:2px;}
        .ep-right{display:flex;flex-direction:column;align-items:flex-end;gap:2px;font-size:13px;font-weight:600;color:var(--muted);}
        .ep-rest{font-size:11px;color:var(--dim);}
        .fit-bar{display:flex;flex-direction:column;gap:5px;}
        .fit-track{height:4px;background:var(--bg3);border-radius:3px;overflow:hidden;}
        .fit-fill{height:100%;border-radius:3px;transition:width .4s;}
        .fit-bar span{font-size:11px;color:var(--muted);}
        .fit-bar.warn span{color:#ff7070;}
        .fit-bar.ok span{color:#6aaa60;}
        /* OVERLAY */
        .overlay{position:fixed;inset:0;background:rgba(0,0,0,.85);display:flex;align-items:flex-end;justify-content:center;z-index:200;}
        /* EDITOR */
        .editor-modal{background:var(--card);border-top:1px solid var(--border2);border-radius:20px 20px 0 0;width:100%;max-width:440px;max-height:90vh;overflow-y:auto;display:flex;flex-direction:column;}
        .em-header{display:flex;justify-content:space-between;align-items:center;padding:16px 18px 12px;position:sticky;top:0;background:var(--card);border-bottom:1px solid var(--border);z-index:1;}
        .em-title{font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:2px;}
        .em-close{padding:7px 13px;border-radius:9px;border:none;background:var(--accent);color:#08080f;font-family:'Bebas Neue',sans-serif;font-size:14px;letter-spacing:1px;cursor:pointer;}
        .em-list{display:flex;flex-direction:column;padding:0 16px;}
        .em-row{border-bottom:1px solid var(--border);}
        .em-top{display:flex;align-items:center;gap:8px;padding:12px 0;cursor:pointer;}
        .em-num{font-family:'Bebas Neue',sans-serif;font-size:18px;color:var(--dim);width:18px;flex-shrink:0;}
        .em-info{flex:1;display:flex;flex-direction:column;gap:2px;}
        .em-name{font-size:13px;font-weight:600;color:var(--text);}
        .em-muscle-tag{font-size:10px;color:var(--dim);text-transform:uppercase;letter-spacing:.5px;}
        .em-summary{font-size:12px;color:var(--muted);flex-shrink:0;}
        .em-del{background:transparent;border:1px solid #2a1a1a;border-radius:7px;color:#554444;padding:4px 8px;cursor:pointer;font-size:12px;flex-shrink:0;}
        .em-del:hover{border-color:#ff4444;color:#ff6666;}
        .em-chevron{color:var(--dim);font-size:11px;flex-shrink:0;}
        .em-fields{display:flex;gap:8px;flex-wrap:wrap;padding:0 0 12px 26px;}
        .em-field{display:flex;flex-direction:column;align-items:center;gap:4px;}
        .em-field.full{width:100%;}
        .em-field label{font-size:10px;color:var(--muted);letter-spacing:.5px;text-transform:uppercase;}
        .em-notes{width:100%;background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:8px 12px;color:var(--text);font-size:13px;font-family:'DM Sans',sans-serif;}
        .em-notes:focus{outline:none;border-color:var(--accent);}
        .spin{display:flex;align-items:center;background:var(--bg2);border:1px solid var(--border);border-radius:8px;overflow:hidden;}
        .spin button{width:30px;height:32px;background:transparent;border:none;color:var(--muted);font-size:16px;cursor:pointer;}
        .spin button:hover{background:var(--bg3);color:var(--text);}
        .spin span{min-width:38px;text-align:center;font-size:12px;font-weight:600;color:var(--text);}
        .em-add-btn{margin:12px 16px 16px;padding:12px;border-radius:10px;border:1px dashed var(--border2);background:transparent;color:var(--muted);cursor:pointer;font-size:13px;font-family:'DM Sans',sans-serif;}
        .em-add-btn:hover{border-color:var(--muted);color:var(--text);}
        /* SELECTOR */
        .selector-modal{background:var(--card);border-top:1px solid var(--border2);border-radius:20px 20px 0 0;width:100%;max-width:440px;max-height:90vh;overflow-y:auto;display:flex;flex-direction:column;}
        .sel-header{display:flex;justify-content:space-between;align-items:center;padding:16px 18px 10px;position:sticky;top:0;background:var(--card);z-index:1;border-bottom:1px solid var(--border);}
        .sel-title{font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:2px;}
        .sel-search{margin:10px 16px 0;padding:10px 14px;background:var(--bg2);border:1px solid var(--border);border-radius:10px;color:var(--text);font-size:14px;font-family:'DM Sans',sans-serif;}
        .sel-search:focus{outline:none;border-color:var(--accent);}
        .sel-groups{display:flex;gap:6px;overflow-x:auto;padding:8px 16px;scrollbar-width:none;}
        .sel-groups::-webkit-scrollbar{display:none;}
        .sel-grp{padding:5px 12px;border-radius:100px;border:1px solid var(--border);background:var(--bg2);color:var(--muted);font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap;font-family:'DM Sans',sans-serif;}
        .sel-grp.on{background:var(--accent);border-color:var(--accent);color:#08080f;}
        .sel-list{display:flex;flex-direction:column;padding:4px 16px 20px;}
        .sel-empty{padding:20px;text-align:center;color:var(--dim);font-size:13px;}
        .sel-ex{background:transparent;border:0;border-bottom:1px solid var(--border);padding:12px 0;cursor:pointer;display:flex;align-items:center;justify-content:space-between;width:100%;}
        .sel-ex:hover{background:rgba(255,255,255,.02);}
        .sel-ex-info{display:flex;flex-direction:column;gap:3px;text-align:left;}
        .sel-ex-name{font-size:14px;font-weight:600;color:var(--text);}
        .sel-ex-muscle{font-size:10px;color:var(--dim);text-transform:uppercase;letter-spacing:.5px;}
        .sel-ex-meta{font-size:11px;color:var(--muted);}
        .sel-add-icon{font-size:22px;color:var(--accent);font-weight:300;flex-shrink:0;}
        /* WARMUP */
        .warmup-screen{width:100%;max-width:440px;padding:32px 20px 52px;display:flex;flex-direction:column;gap:16px;min-height:100vh;}
        .wu-title{font-family:'Bebas Neue',sans-serif;font-size:30px;letter-spacing:4px;}
        .wu-sub{font-size:14px;color:var(--muted);}
        .wu-tips{display:flex;flex-direction:column;gap:8px;background:var(--bg2);border:1px solid var(--border);border-radius:12px;padding:16px;}
        .wu-tip{font-size:13px;color:var(--text);}
        .wu-clock{font-family:'Bebas Neue',sans-serif;font-size:72px;letter-spacing:4px;text-align:center;}
        .wu-pbar{height:4px;background:var(--bg3);border-radius:3px;overflow:hidden;}
        .wu-fill{height:100%;border-radius:3px;transition:width 1s linear;}
        .wu-btns{display:flex;flex-direction:column;gap:10px;}
        .skip-link{background:transparent;border:none;color:var(--muted);font-size:13px;cursor:pointer;text-align:center;font-family:'DM Sans',sans-serif;padding:6px;}
        .skip-link:hover{color:var(--text);}
        /* PRE-EXERCISE */
        .preex-card{background:var(--card);border:1px solid var(--border2);border-radius:20px;padding:24px;width:100%;max-width:340px;display:flex;flex-direction:column;gap:12px;margin:auto;}
        .preex-tag{font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--muted);}
        .preex-name{font-family:'Bebas Neue',sans-serif;font-size:24px;letter-spacing:2px;}
        .preex-meta{font-size:12px;color:var(--muted);}
        .preex-desc{font-size:13px;color:var(--text);background:var(--bg2);border-radius:10px;padding:10px 14px;line-height:1.5;border-left:3px solid var(--accent);}
        .preex-weights{display:flex;gap:12px;}
        .pw-item{display:flex;flex-direction:column;gap:4px;background:var(--bg2);border-radius:10px;padding:10px 14px;flex:1;border:1px solid var(--border);}
        .pw-item span{font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:.5px;}
        .pw-item b{font-family:'Bebas Neue',sans-serif;font-size:22px;letter-spacing:1px;color:var(--text);}
        .preex-first{font-size:12px;color:var(--muted);font-style:italic;}
        .preex-note{font-size:12px;color:var(--muted);background:var(--bg2);padding:8px 12px;border-radius:8px;}
        /* WEIGHT MODAL */
        .wmodal{background:var(--card);border:1px solid var(--border2);border-radius:20px;padding:22px;width:100%;max-width:340px;display:flex;flex-direction:column;gap:12px;margin:auto;}
        .wm-exname{font-family:'Bebas Neue',sans-serif;font-size:21px;letter-spacing:2px;}
        .wm-sub{font-size:12px;color:var(--muted);}
        .wm-prev{display:flex;gap:12px;}
        .wm-prev>div{display:flex;flex-direction:column;gap:3px;background:var(--bg2);border-radius:9px;padding:9px 13px;flex:1;}
        .wm-lbl{font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:.5px;}
        .wm-val{font-family:'Bebas Neue',sans-serif;font-size:20px;letter-spacing:1px;color:var(--text);}
        .wm-row{display:flex;align-items:center;gap:8px;}
        .wm-pm{width:42px;height:50px;border-radius:10px;border:1px solid var(--border2);background:var(--bg3);color:var(--text);font-size:22px;cursor:pointer;}
        .wm-pm:hover{border-color:var(--muted);}
        .wm-input{flex:1;background:var(--bg2);border:1.5px solid var(--border2);border-radius:10px;padding:10px 8px;color:var(--text);font-size:28px;font-family:'Bebas Neue',sans-serif;letter-spacing:2px;text-align:center;}
        .wm-input:focus{outline:none;border-color:var(--accent);}
        .wm-unit{font-size:17px;font-weight:700;color:var(--muted);}
        .wm-pr{font-size:13px;font-weight:600;text-align:center;padding:8px;border-radius:9px;}
        .wm-btn{padding:14px;border-radius:12px;border:none;color:#08080f;font-family:'Bebas Neue',sans-serif;font-size:16px;letter-spacing:2px;cursor:pointer;}
        .wm-btn:hover{opacity:.9;}
        .wm-skip{background:transparent;border:none;color:var(--dim);font-size:12px;cursor:pointer;text-align:center;font-family:'DM Sans',sans-serif;padding:4px;}
        .wm-skip:hover{color:var(--muted);}
        /* IN-TIMER WEIGHT */
        .weight-inline{background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:4px 10px;color:var(--muted);font-size:12px;cursor:pointer;font-family:'DM Sans',sans-serif;margin-top:4px;align-self:flex-start;}
        .weight-inline:hover{border-color:var(--muted);color:var(--text);}
        .weight-inline-edit{display:flex;align-items:center;gap:6px;margin-top:4px;}
        .weight-inline-edit button{width:28px;height:28px;border-radius:7px;border:1px solid var(--border);background:var(--bg2);color:var(--muted);font-size:16px;cursor:pointer;}
        .weight-inline-edit button:hover{border-color:var(--muted);color:var(--text);}
        .weight-confirm{background:transparent;border:1px solid currentColor;border-radius:7px;padding:4px 10px;font-size:13px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif;}
        /* TIMER */
        .timer-screen{width:100%;max-width:440px;min-height:100vh;padding:24px 18px 20px;display:flex;flex-direction:column;align-items:center;gap:10px;}
        .t-header{width:100%;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;}
        .t-left{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1;}
        .t-exname{font-family:'Bebas Neue',sans-serif;font-size:22px;letter-spacing:2px;line-height:1;}
        .t-meta{display:flex;align-items:center;gap:7px;flex-wrap:wrap;}
        .t-muscle-tag{font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--muted);background:var(--bg2);padding:2px 7px;border-radius:100px;border:1px solid var(--border);}
        .t-set{font-size:12px;color:var(--muted);}
        .t-exc{font-size:11px;color:var(--dim);}
        .t-super-badge{font-size:10px;font-weight:800;letter-spacing:1px;padding:2px 8px;border-radius:100px;border:1px solid;}
        .t-hint{font-size:11px;color:var(--muted);}
        .t-clock{font-family:'Bebas Neue',sans-serif;font-size:46px;letter-spacing:3px;line-height:1;flex-shrink:0;}
        .pbar{width:100%;height:3px;background:var(--bg3);border-radius:2px;overflow:hidden;}
        .pbar-fill{height:100%;border-radius:2px;transition:width .5s linear;}
        .ex-dots{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;}
        .ex-dot{width:7px;height:7px;border-radius:50%;background:var(--bg3);border:1px solid var(--border);transition:all .2s;}
        .ex-dot.done{background:#3a5a40;border-color:#5a9a60;}
        .orb-wrap{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;width:280px;min-height:240px;}
        .orb-ring{position:absolute;width:280px;height:280px;border-radius:50%;border:1px solid;pointer-events:none;}
        .orb{width:220px;height:220px;border-radius:50%;position:absolute;display:flex;align-items:center;justify-content:center;}
        .orb-inner{display:flex;flex-direction:column;align-items:center;gap:1px;}
        .o-lbl{font-size:10px;font-weight:700;letter-spacing:2px;color:rgba(128,128,160,.5);text-transform:uppercase;}
        .o-big{font-family:'Bebas Neue',sans-serif;font-size:76px;letter-spacing:-2px;color:var(--text);line-height:1;}
        .o-rep{font-family:'Bebas Neue',sans-serif;font-size:84px;letter-spacing:-4px;color:var(--text);line-height:1;}
        .o-of{font-size:13px;font-weight:600;color:rgba(128,128,160,.4);letter-spacing:1px;margin-top:-4px;}
        .rep-dots{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;max-width:240px;margin-top:16px;z-index:2;}
        .rdot{width:8px;height:8px;border-radius:50%;background:var(--bg3);border:1px solid var(--border2);transition:all .15s;}
        .rdot.done{background:#3a5a40;border-color:#5a9a60;}
        .phase-pill{font-family:'Bebas Neue',sans-serif;font-size:14px;letter-spacing:3px;padding:6px 18px;border-radius:100px;border:1px solid;transition:all .3s;}
        .phase-pill.rest{border-color:rgba(90,150,255,.2) !important;background:rgba(90,150,255,.07) !important;color:#8aabff !important;}
        .skip-row{display:flex;gap:8px;width:100%;}
        .skip-btn{flex:1;padding:10px 8px;border-radius:10px;border:1px solid var(--border);background:var(--bg2);color:var(--muted);font-size:12px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;}
        .skip-btn:hover{border-color:var(--muted);color:var(--text);}
        .t-controls{display:flex;gap:12px;align-items:center;padding-bottom:6px;}
        .ctrl{width:52px;height:52px;border-radius:50%;border:1px solid var(--border);background:var(--bg2);color:var(--muted);font-size:17px;cursor:pointer;transition:all .2s;}
        .ctrl:hover{border-color:var(--muted);color:var(--text);}
        .ctrl.primary{width:66px;height:66px;border:none;color:#08080f;font-size:22px;}
        /* SUMMARY */
        .summary-screen{width:100%;max-width:440px;padding:24px 18px 60px;display:flex;flex-direction:column;gap:16px;min-height:100vh;}
        .sum-header{display:flex;flex-direction:column;gap:4px;}
        .sum-title{font-family:'Bebas Neue',sans-serif;font-size:28px;letter-spacing:3px;}
        .sum-meta{font-size:13px;color:var(--muted);}
        .sum-list{display:flex;flex-direction:column;gap:6px;}
        .sum-row{display:flex;justify-content:space-between;align-items:center;background:var(--bg2);border:1px solid var(--border);border-radius:10px;padding:10px 14px;}
        .sum-ex{display:flex;flex-direction:column;gap:2px;}
        .sum-ex-name{font-size:13px;font-weight:600;color:var(--text);}
        .sum-ex-muscle{font-size:10px;color:var(--dim);text-transform:uppercase;letter-spacing:.5px;}
        .sum-weight{flex-shrink:0;}
        .sum-kg{font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:1px;color:var(--muted);}
        .sum-pr{font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:1px;color:var(--accent);}
        .sum-new{font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:1px;color:#6aff9a;}
        .sum-bw{font-size:12px;color:var(--muted);}
        .sum-none{font-size:14px;color:var(--dim);}
        .deferred-block{display:flex;flex-direction:column;gap:10px;background:var(--bg2);border:1px solid var(--border);border-radius:12px;padding:14px 16px;}
        .deferred-row{display:flex;justify-content:space-between;align-items:center;gap:8px;}
        .def-name{font-size:13px;font-weight:600;color:var(--text);flex:1;}
        .def-input-row{display:flex;align-items:center;gap:6px;}
        .def-input-row button{width:28px;height:32px;border-radius:7px;border:1px solid var(--border);background:var(--bg3);color:var(--muted);font-size:16px;cursor:pointer;}
        .def-input-row button:hover{border-color:var(--muted);color:var(--text);}
        /* RECORDS / HISTORY */
        .rec-list,.hist-list{display:flex;flex-direction:column;gap:10px;}
        .rec-card{background:var(--bg2);border:1px solid var(--border);border-radius:12px;padding:13px 15px;}
        .rc-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px;}
        .rc-name{font-size:14px;font-weight:600;color:var(--text);}
        .rc-muscle{font-size:10px;color:var(--dim);text-transform:uppercase;letter-spacing:.5px;}
        .rc-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;}
        .rc-stat{display:flex;flex-direction:column;gap:3px;}
        .rc-val{font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:1px;color:var(--muted);}
        .rc-lbl{font-size:10px;color:var(--dim);text-transform:uppercase;letter-spacing:.5px;}
        .hist-card{background:var(--bg2);border:1px solid var(--border);border-radius:12px;padding:11px 15px;display:flex;flex-direction:column;gap:5px;}
        .hc-row{display:flex;justify-content:space-between;align-items:center;gap:8px;}
        .hc-date{font-size:12px;font-weight:600;color:var(--muted);}
        .hc-tag{font-size:11px;color:var(--muted);background:var(--bg3);padding:2px 8px;border-radius:100px;}
        .hc-dur{font-size:12px;color:var(--dim);}
        .hc-exlist{font-size:12px;color:var(--muted);line-height:1.5;}
        .hc-weights{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px;}
        .hc-weights span{font-size:11px;color:var(--dim);}
        .hc-weights b{color:var(--muted);}
      `}</style>

      {screen==="onboard" && <Onboarding onDone={p=>{saveProfile(p);}}/>}
      {screen==="setup"   && !warmup && <SetupScreen profile={profile} accentHex={colorObj.hex} accentRgb={colorObj.rgb} onStart={c=>{setConfig(c);setWarmup(true);}} onRecords={()=>setScreen("records")} onHistory={()=>setScreen("history")} onProfile={()=>setScreen("profile")}/>}
      {screen==="setup"   && warmup  && <WarmupScreen accentHex={colorObj.hex} onSkip={handleWarmupDone} onDone={handleWarmupDone}/>}
      {screen==="workout" && config  && <WorkoutTimer {...config} accentHex={colorObj.hex} accentRgb={colorObj.rgb} onFinish={()=>{refresh();setScreen("setup");}}/>}
      {screen==="records" && <RecordsScreen accentHex={colorObj.hex} onBack={()=>setScreen("setup")}/>}
      {screen==="history" && <HistoryScreen onBack={()=>setScreen("setup")}/>}
      {screen==="profile" && <ProfileSettings profile={profile} dark={dark} onSave={saveProfile} onBack={()=>setScreen("setup")}/>}
    </div>
  );
}
