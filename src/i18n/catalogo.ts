import type { Comodo, Habito, HabitoId } from '@/data/catalogo';
import type { Cabelo } from '@/heroi/aparencia';

import type { Idioma } from './idiomas';

/**
 * Tradução do que a criança vê do catálogo: nome, dica e os 3 passos de cada tarefa,
 * os cômodos, os objetos da casa e as opções do "Meu herói".
 * O português continua vindo do próprio catálogo (fonte única); aqui ficam inglês e espanhol.
 */
type Tarefa = { nome: string; dica: string; passos: [string, string, string] };

const TAREFAS: Record<HabitoId, Record<'en' | 'es', Tarefa>> = {
  banho: {
    en: { nome: 'Take a bath', dica: 'Go to the shower', passos: ['Take off clothes', 'Wash your body', 'Dry with the towel'] },
    es: { nome: 'Bañarse', dica: 'Ve a la ducha', passos: ['Quitarse la ropa', 'Lavarse el cuerpo', 'Secarse con la toalla'] },
  },
  dentes: {
    en: { nome: 'Brush your teeth', dica: 'Walk to the sink', passos: ['Put on toothpaste', 'Brush', 'Rinse'] },
    es: { nome: 'Cepillarse los dientes', dica: 'Camina hasta el lavabo', passos: ['Poner la pasta', 'Cepillar', 'Enjuagar'] },
  },
  quarto: {
    en: { nome: 'Tidy your room', dica: 'Make the bed and put things away', passos: ['Smooth the sheet', 'Put the pillow', 'Put clothes away'] },
    es: { nome: 'Ordenar el cuarto', dica: 'Haz la cama y guarda las cosas', passos: ['Estirar la sábana', 'Poner la almohada', 'Guardar la ropa'] },
  },
  comer: {
    en: { nome: 'Eat', dica: 'Sit at the table to eat', passos: ['Sit at the table', 'Eat slowly', 'Take your plate'] },
    es: { nome: 'Comer', dica: 'Siéntate a la mesa para comer', passos: ['Sentarse a la mesa', 'Comer despacio', 'Llevar el plato'] },
  },
  brincar: {
    en: { nome: 'Play', dica: 'Pick a toy', passos: ['Get the toy', 'Play', 'Put it in the box'] },
    es: { nome: 'Jugar', dica: 'Elige un juguete', passos: ['Tomar el juguete', 'Jugar', 'Guardar en la caja'] },
  },
  higiene: {
    en: { nome: 'Use the bathroom', dica: 'Use the toilet and flush', passos: ['Use the toilet', 'Flush', 'Wash your hands'] },
    es: { nome: 'Ir al baño', dica: 'Usa el inodoro y tira de la cadena', passos: ['Usar el inodoro', 'Tirar de la cadena', 'Lavarse las manos'] },
  },
  maos: {
    en: { nome: 'Wash your hands', dica: 'Go to the kitchen sink', passos: ['Wet your hands', 'Use soap', 'Rinse and dry'] },
    es: { nome: 'Lavarse las manos', dica: 'Ve al fregadero de la cocina', passos: ['Mojarse las manos', 'Poner jabón', 'Enjuagar y secar'] },
  },
  arrumar: {
    en: { nome: 'Get dressed', dica: 'Go to the closet and change clothes', passos: ['Get the clothes', 'Put them on', 'Put on shoes'] },
    es: { nome: 'Vestirse', dica: 'Ve al armario y cámbiate de ropa', passos: ['Tomar la ropa', 'Ponérsela', 'Ponerse los zapatos'] },
  },
  comunicar: {
    en: { nome: 'Talk to your parents', dica: 'Go to the couch and say how you feel', passos: ['Come close', 'Look at them', 'Say how you feel'] },
    es: { nome: 'Hablar con tus padres', dica: 'Ve al sofá y cuenta cómo estás', passos: ['Acercarse', 'Mirarlos', 'Decir cómo estás'] },
  },
};

/** A tarefa (nome, dica, passos) no idioma pedido. */
export function tarefaNoIdioma(h: Habito, idioma: Idioma): Tarefa {
  if (idioma === 'pt') return { nome: h.nome, dica: h.dica, passos: h.passos };
  return TAREFAS[h.id][idioma];
}

const COMODOS: Record<'en' | 'es', Record<Comodo | 'Quintal', string>> = {
  en: { Banheiro: 'bathroom', Quarto: 'bedroom', Cozinha: 'kitchen', Sala: 'living room', Quintal: 'yard' },
  es: { Banheiro: 'baño', Quarto: 'dormitorio', Cozinha: 'cocina', Sala: 'salón', Quintal: 'patio' },
};

/** Nome do cômodo (em inglês e espanhol vem em minúsculas; use `maiuscula` para começar frase). */
export function comodoNoIdioma(c: Comodo | 'Quintal', idioma: Idioma): string {
  if (idioma === 'pt') return c;
  return COMODOS[idioma][c];
}

export function maiuscula(t: string) {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Objetos da casa (os nomes do arquivo gerado da maquete estão em português). */
const OBJETOS_CASA: Record<string, Record<'en' | 'es', string>> = {
  Abajur: { en: 'Lamp', es: 'Lámpara' },
  Arbusto: { en: 'Bush', es: 'Arbusto' },
  Armário: { en: 'Closet', es: 'Armario' },
  Balanço: { en: 'Swing', es: 'Columpio' },
  Bola: { en: 'Ball', es: 'Pelota' },
  Brinquedos: { en: 'Toys', es: 'Juguetes' },
  Cachorro: { en: 'Dog', es: 'Perro' },
  'Caixa de areia': { en: 'Sandbox', es: 'Arenero' },
  'Caixa de brinquedos': { en: 'Toy box', es: 'Caja de juguetes' },
  'Caixa de correio': { en: 'Mailbox', es: 'Buzón' },
  Cama: { en: 'Bed', es: 'Cama' },
  Carrinho: { en: 'Toy car', es: 'Cochecito' },
  Chuveiro: { en: 'Shower', es: 'Ducha' },
  Flores: { en: 'Flowers', es: 'Flores' },
  Gato: { en: 'Cat', es: 'Gato' },
  Geladeira: { en: 'Fridge', es: 'Nevera' },
  Livros: { en: 'Books', es: 'Libros' },
  Mesa: { en: 'Table', es: 'Mesa' },
  'Pia da cozinha': { en: 'Kitchen sink', es: 'Fregadero' },
  Pia: { en: 'Sink', es: 'Lavabo' },
  Planta: { en: 'Plant', es: 'Planta' },
  Sofá: { en: 'Couch', es: 'Sofá' },
  Vaso: { en: 'Toilet', es: 'Inodoro' },
};

export function objetoCasaNoIdioma(nome: string, idioma: Idioma): string {
  if (idioma === 'pt') return nome;
  return OBJETOS_CASA[nome]?.[idioma] ?? nome;
}

export const NOMES_OBJETOS_CASA = Object.keys(OBJETOS_CASA);

const CABELOS: Record<Idioma, Record<Cabelo, string>> = {
  pt: { curto: 'Curto', cacheado: 'Cacheado', longo: 'Longo', rabo: 'Rabo de cavalo', espetado: 'Espetado' },
  en: { curto: 'Short', cacheado: 'Curly', longo: 'Long', rabo: 'Ponytail', espetado: 'Spiky' },
  es: { curto: 'Corto', cacheado: 'Rizado', longo: 'Largo', rabo: 'Coleta', espetado: 'De punta' },
};

export function cabeloNoIdioma(c: Cabelo, idioma: Idioma) {
  return CABELOS[idioma][c];
}

/** Nomes das cores (para quem usa leitor de tela no "Meu herói"). */
const CORES: Record<string, Record<'en' | 'es', string>> = {
  preto: { en: 'black', es: 'negro' },
  castanho: { en: 'brown', es: 'castaño' },
  ruivo: { en: 'red', es: 'pelirrojo' },
  loiro: { en: 'blond', es: 'rubio' },
  azul: { en: 'blue', es: 'azul' },
  verde: { en: 'green', es: 'verde' },
  vermelho: { en: 'red', es: 'rojo' },
  roxo: { en: 'purple', es: 'morado' },
  laranja: { en: 'orange', es: 'naranja' },
  amarelo: { en: 'yellow', es: 'amarillo' },
  rosa: { en: 'pink', es: 'rosa' },
};

export function corNoIdioma(cor: string, idioma: Idioma) {
  if (idioma === 'pt') return cor;
  return CORES[cor]?.[idioma] ?? cor;
}
