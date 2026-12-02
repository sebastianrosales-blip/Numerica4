import {
  BadgeDefinition,
  DifficultyLevel,
  Exercise,
  TopicId,
  TopicMeta,
  TopicProgressMap,
} from '../types/math';

export const TOPIC_ORDER: TopicId[] = [
  'enteros',
  'fracciones',
  'decimales',
  'potencias',
  'raices',
];

export const TOPICS_META: Record<TopicId, TopicMeta> = {
  enteros: {
    id: 'enteros',
    code: 'a)',
    title: 'Operaciones con enteros',
    symbol: 'ℤ',
    shortDesc: 'Signos, paréntesis, jerarquía de operaciones y divisibilidad.',
    curriculumFocus: '4º ESO Opción A · Números enteros y jerarquía',
    levels: [
      {
        level: 1,
        name: 'Fundamentos',
        subtitle: 'Suma, resta y regla de signos',
        skills: ['Suma y resta con signo', 'Regla de signos en producto/cociente', 'Valor absoluto'],
        xpPerCorrect: 20,
      },
      {
        level: 2,
        name: 'Práctica Guiada',
        subtitle: 'Prioridad de operaciones y m.c.m.',
        skills: ['Multiplicación antes que suma', 'Potencias con signos', 'm.c.d. y m.c.m.'],
        xpPerCorrect: 35,
      },
      {
        level: 3,
        name: 'Dominio 4º ESO',
        subtitle: 'Corchetes anidados y problemas',
        skills: ['Paréntesis y corchetes', 'Combinadas completas', 'Problemas aplicados'],
        xpPerCorrect: 50,
      },
    ],
    quickRules: [
      {
        title: 'Jerarquía de operaciones',
        formula: '1. Paréntesis  →  2. Potencias  →  3. × y ÷  →  4. + y −',
        formulaLatex: '\\text{1. Paréntesis} \\;\\to\\; \\text{2. Potencias} \\;\\to\\; \\text{3. } \\times,\\, : \\;\\to\\; \\text{4. } +,\, -',
        note: 'A igual prioridad (× y ÷, o + y −), resuelve siempre de izquierda a derecha.',
      },
      {
        title: 'Regla de los signos',
        formula: '(+) · (−) = −    |    (−) · (−) = +',
        formulaLatex: '(+)\\cdot(-)=- \\qquad (-)\\cdot(-)=+',
        note: 'Signos iguales dan resultado positivo; signos distintos dan resultado negativo.',
      },
      {
        title: 'Signo menos delante de paréntesis',
        formula: '−(a − b) = −a + b',
        formulaLatex: '-(a - b) = -a + b',
        note: 'Un signo negativo delante de un paréntesis cambia el signo de todos los términos interiores.',
      },
    ],
  },
  fracciones: {
    id: 'fracciones',
    code: 'b)',
    title: 'Operaciones con fracciones',
    symbol: 'ℚ',
    shortDesc: 'Fracción irreducible, común denominador, producto, cociente y combinadas.',
    curriculumFocus: '4º ESO Opción A · Números racionales',
    levels: [
      {
        level: 1,
        name: 'Fundamentos',
        subtitle: 'Simplificación y operaciones directas',
        skills: ['Fracción irreducible', 'Suma con distinto denominador', 'Producto y división'],
        xpPerCorrect: 20,
      },
      {
        level: 2,
        name: 'Práctica Guiada',
        subtitle: 'Operaciones combinadas con signos',
        skills: ['Prioridad con fracciones', 'Fracciones negativas', 'Fracción de una cantidad'],
        xpPerCorrect: 35,
      },
      {
        level: 3,
        name: 'Dominio 4º ESO',
        subtitle: 'Castillos, corchetes y problemas de resto',
        skills: ['Paréntesis y divisiones', 'Fracciones compuestas', 'Problemas de gasto sucesivo'],
        xpPerCorrect: 50,
      },
    ],
    quickRules: [
      {
        title: 'Suma y resta',
        formula: 'a/b + c/d = (a·d + b·c) / (b·d)',
        formulaLatex: '\\dfrac{a}{b} + \\dfrac{c}{d} = \\dfrac{a\\cdot d + b\\cdot c}{b\\cdot d}',
        note: 'Busca primero el m.c.m. de los denominadores; nunca sumes los denominadores entre sí.',
      },
      {
        title: 'Multiplicación y división',
        formula: '(a/b) · (c/d) = (a·c)/(b·d)    |    (a/b) : (c/d) = (a·d)/(b·c)',
        formulaLatex: '\\dfrac{a}{b}\\cdot\\dfrac{c}{d}=\\dfrac{a\\cdot c}{b\\cdot d} \\qquad \\dfrac{a}{b}:\\dfrac{c}{d}=\\dfrac{a\\cdot d}{b\\cdot c}',
        note: 'Multiplicar es en línea; dividir es multiplicar por la fracción inversa (en cruz).',
      },
      {
        title: 'Simplificación obligatoria',
        formula: 'Divide numerador y denominador por su m.c.d.',
        formulaLatex: '\\dfrac{a}{b} = \\dfrac{a : d}{b : d}, \\quad d = \\mathrm{m.c.d.}(a,b)',
        note: 'En 4º ESO el resultado final siempre debe expresarse como fracción irreducible.',
      },
    ],
  },
  decimales: {
    id: 'decimales',
    code: 'c)',
    title: 'Operaciones con decimales',
    symbol: '0,n',
    shortDesc: 'Decimales exactos, redondeo, truncamiento y fracción generatriz.',
    curriculumFocus: '4º ESO Opción A · Aproximaciones y decimales periódicos',
    levels: [
      {
        level: 1,
        name: 'Fundamentos',
        subtitle: 'Cálculo exacto y aproximaciones',
        skills: ['Producto y división decimal', 'Redondeo a décimas/centésimas', 'Truncamiento'],
        xpPerCorrect: 20,
      },
      {
        level: 2,
        name: 'Práctica Guiada',
        subtitle: 'Decimal exacto y periódico puro a fracción',
        skills: ['Exacto → fracción', 'Periódico puro → fracción', 'Error absoluto'],
        xpPerCorrect: 35,
      },
      {
        level: 3,
        name: 'Dominio 4º ESO',
        subtitle: 'Periódico mixto y combinadas con fracciones',
        skills: ['Periódico mixto → fracción', 'Combinadas decimal-fracción', 'Errores y precisión'],
        xpPerCorrect: 50,
      },
    ],
    quickRules: [
      {
        title: 'Redondeo vs. Truncamiento',
        formula: 'Redondear 3,476 a centésimas → 3,48  |  Truncar → 3,47',
        formulaLatex: '3{,}476 \\xrightarrow{\\text{redondeo}} 3{,}48 \\qquad 3{,}476 \\xrightarrow{\\text{trunc.}} 3{,}47',
        note: 'Al redondear, si la cifra siguiente es ≥ 5 se suma 1 a la última cifra conservada.',
      },
      {
        title: 'Fracción generatriz (periódico puro)',
        formula: '0,⌢a = a / 9    |    1,⌢2 = (12 − 1) / 9 = 11/9',
        formulaLatex: '0{,}\\widehat{a} = \\dfrac{a}{9} \\qquad 1{,}\\widehat{2} = \\dfrac{12 - 1}{9} = \\dfrac{11}{9}',
        note: 'Tantos nueves en el denominador como cifras tenga el periodo.',
      },
      {
        title: 'Fracción generatriz (periódico mixto)',
        formula: '0,a⌢b = (ab − a) / 90',
        formulaLatex: '0{,}a\\widehat{b} = \\dfrac{ab - a}{90}',
        note: 'Un 9 por cada cifra periódica seguido de un 0 por cada cifra del anteperiodo.',
      },
    ],
  },
  potencias: {
    id: 'potencias',
    code: 'd)',
    title: 'Operaciones con potencias',
    symbol: 'aⁿ',
    shortDesc: 'Propiedades de exponentes, exponente negativo y notación científica.',
    curriculumFocus: '4º ESO Opción A · Potencias y notación científica',
    levels: [
      {
        level: 1,
        name: 'Fundamentos',
        subtitle: 'Igual base, potencia de potencia y exponente 0',
        skills: ['aᵐ · aⁿ = aᵐ⁺ⁿ', 'aᵐ : aⁿ = aᵐ⁻ⁿ', '(aᵐ)ⁿ = aᵐ·ⁿ y a⁰ = 1'],
        xpPerCorrect: 20,
      },
      {
        level: 2,
        name: 'Práctica Guiada',
        subtitle: 'Exponentes negativos y paréntesis en la base',
        skills: ['a⁻ⁿ = 1/aⁿ', '(a/b)⁻ⁿ = (b/a)ⁿ', '(-2)² vs -2²'],
        xpPerCorrect: 35,
      },
      {
        level: 3,
        name: 'Dominio 4º ESO',
        subtitle: 'Bases compuestas y notación científica',
        skills: ['Factorización de bases', 'Operaciones con exponentes negativos', 'Notación científica'],
        xpPerCorrect: 50,
      },
    ],
    quickRules: [
      {
        title: 'Exponente negativo',
        formula: 'a⁻ⁿ = 1 / aⁿ    |    (a/b)⁻ⁿ = (b/a)ⁿ',
        formulaLatex: 'a^{-n} = \\dfrac{1}{a^n} \\qquad \\left(\\dfrac{a}{b}\\right)^{-n} = \\left(\\dfrac{b}{a}\\right)^n',
        note: 'El signo menos del exponente invierte la base; no cambia el signo del número.',
      },
      {
        title: 'Cuidado con el paréntesis',
        formula: '(−3)² = +9    pero    −3² = −9',
        formulaLatex: '(-3)^2 = +9 \\quad \\neq \\quad -3^2 = -9',
        note: 'Sin paréntesis, el exponente afecta únicamente al número y no al signo menos.',
      },
      {
        title: 'Notación científica',
        formula: 'k · 10ⁿ   con   1 ≤ |k| < 10',
        formulaLatex: 'k \\cdot 10^n \\quad \\text{con } 1 \\le |k| < 10',
        note: 'Para multiplicar en notación científica: multiplica las mantisas y suma los exponentes de 10.',
      },
    ],
  },
  raices: {
    id: 'raices',
    code: 'e)',
    title: 'Operaciones con raíces',
    symbol: '√a',
    shortDesc: 'Extracción de factores, suma de radicales, producto y racionalización.',
    curriculumFocus: '4º ESO Opción A · Radicales y potencias fraccionarias',
    levels: [
      {
        level: 1,
        name: 'Fundamentos',
        subtitle: 'Raíces exactas y exponente fraccionario',
        skills: ['Raíces cuadradas y cúbicas', 'Raíz de índice impar negativa', 'ⁿ√(aᵐ) = aᵐ/ⁿ'],
        xpPerCorrect: 20,
      },
      {
        level: 2,
        name: 'Práctica Guiada',
        subtitle: 'Extracción de factores y radicales semejantes',
        skills: ['Extraer factores (√12 = 2√3)', 'Suma/resta de radicales semejantes', 'Introducir factores'],
        xpPerCorrect: 35,
      },
      {
        level: 3,
        name: 'Dominio 4º ESO',
        subtitle: 'Simplificación combinada y racionalización',
        skills: ['Sumar simplificando primero', 'Producto y cociente de radicales', 'Racionalizar k / √a'],
        xpPerCorrect: 50,
      },
    ],
    quickRules: [
      {
        title: 'Extraer factores de √',
        formula: '√(a² · b) = a√b',
        formulaLatex: '\\sqrt{a^2 \\cdot b} = a\\sqrt{b}',
        note: 'Descompón el radicando en factores primos; cada pareja de factores iguales sale fuera.',
      },
      {
        title: 'Suma y resta de radicales',
        formula: 'a√c + b√c = (a + b)√c   (¡√a + √b ≠ √(a+b)!)',
        formulaLatex: 'a\\sqrt{c} + b\\sqrt{c} = (a+b)\\sqrt{c} \\qquad \\sqrt{a}+\\sqrt{b} \\neq \\sqrt{a+b}',
        note: 'Solo pueden sumarse o restarse radicales que tengan exactamente el mismo índice y radicando.',
      },
      {
        title: 'Racionalización básica',
        formula: 'k / √a = (k√a) / a',
        formulaLatex: '\\dfrac{k}{\\sqrt{a}} = \\dfrac{k\\sqrt{a}}{a}',
        note: 'Multiplica numerador y denominador por √a para eliminar la raíz del denominador.',
      },
    ],
  },
};

export const BADGES: BadgeDefinition[] = [
  {
    id: 'primer_paso',
    title: 'Primer Paso',
    description: 'Has completado tu primera tanda de ejercicios.',
    criteriaText: 'Responde al menos 5 ejercicios en cualquier apartado.',
    category: 'progreso',
    accentColor: 'indigo',
  },
  {
    id: 'racha_fuego',
    title: 'Racha Imparable',
    description: 'Encadena 5 aciertos seguidos sin cometer fallos.',
    criteriaText: 'Alcanza una racha máxima de 5 aciertos consecutivos.',
    category: 'progreso',
    accentColor: 'amber',
  },
  {
    id: 'racha_10',
    title: 'Imbatible (10 seguidos)',
    description: 'Has completado 10 ejercicios seguidos sin cometer ningún fallo.',
    criteriaText: 'Completa 10 ejercicios consecutivos sin fallos.',
    category: 'maestria',
    accentColor: 'amber',
  },
  {
    id: 'precision_25',
    title: 'Cálculo Certero',
    description: 'Has resuelto correctamente 25 ejercicios en el aula virtual.',
    criteriaText: 'Acumula 25 aciertos totales en tu historial.',
    category: 'progreso',
    accentColor: 'emerald',
  },
  {
    id: 'veterano_50',
    title: 'Maratón Numérico',
    description: 'Has completado 50 ejercicios de repaso en 4º ESO.',
    criteriaText: 'Responde al menos 50 ejercicios en total.',
    category: 'progreso',
    accentColor: 'indigo',
  },
  {
    id: 'maestro_enteros',
    title: 'Señor de los Signos',
    description: 'Has superado los 3 niveles de operaciones con enteros.',
    criteriaText: 'Consigue al menos 3/5 en el Nivel 3 de Enteros.',
    category: 'apartado',
    accentColor: 'indigo',
  },
  {
    id: 'maestro_fracciones',
    title: 'Maestro Fraccionario',
    description: 'Dominas las fracciones y las operaciones combinadas en ℚ.',
    criteriaText: 'Consigue al menos 3/5 en el Nivel 3 de Fracciones.',
    category: 'apartado',
    accentColor: 'indigo',
  },
  {
    id: 'maestro_decimales',
    title: 'Precisión Decimal',
    description: 'Controlas redondeos, errores y fracciones generatrices.',
    criteriaText: 'Consigue al menos 3/5 en el Nivel 3 de Decimales.',
    category: 'apartado',
    accentColor: 'indigo',
  },
  {
    id: 'maestro_potencias',
    title: 'Potencia Pura',
    description: 'Dominas exponentes negativos y notación científica.',
    criteriaText: 'Consigue al menos 3/5 en el Nivel 3 de Potencias.',
    category: 'apartado',
    accentColor: 'indigo',
  },
  {
    id: 'maestro_raices',
    title: 'Radical Libre',
    description: 'Extraes factores, operas radicales y racionalizas sin dudar.',
    criteriaText: 'Consigue al menos 3/5 en el Nivel 3 de Raíces.',
    category: 'apartado',
    accentColor: 'indigo',
  },
  {
    id: 'perfeccionista',
    title: 'Pleno de Nivel 3',
    description: 'Has logrado un 5 de 5 perfecto en un Nivel 3 de Dominio.',
    criteriaText: 'Obtén 5/5 en el Nivel 3 de cualquier apartado.',
    category: 'maestria',
    accentColor: 'emerald',
  },
  {
    id: 'explorador_total',
    title: 'Explorador Numérico',
    description: 'Has practicado en los cinco apartados del temario.',
    criteriaText: 'Completa ejercicios en Enteros, Fracciones, Decimales, Potencias y Raíces.',
    category: 'progreso',
    accentColor: 'emerald',
  },
  {
    id: 'maestro_total',
    title: 'Corona 4º ESO',
    description: 'Has superado el Nivel 3 en los cinco apartados del temario.',
    criteriaText: 'Supera el Nivel 3 (al menos 3/5) en todos los apartados.',
    category: 'maestria',
    accentColor: 'emerald',
  },
  {
    id: 'constancia_1000',
    title: 'Mil Puntos ESO',
    description: 'Superas los 1.000 XP acumulados de práctica.',
    criteriaText: 'Alcanza un total de 1.000 XP en tu perfil.',
    category: 'maestria',
    accentColor: 'amber',
  },
];

export interface StudentLevelInfo {
  level: number;
  title: string;
  currentXpInLevel: number;
  xpForNextLevel: number;
  progressPercent: number;
}

const LEVEL_TITLES = [
  'Aprendiz Numérico',
  'Calculista Ágil',
  'Explorador de ℝ',
  'Algebrista 4º ESO',
  'Analista Preciso',
  'Maestro Pitagórico',
  'Arquitecto de Euler',
  'Leyenda Numérica',
];

export function getLevelInfo(xp: number): StudentLevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  let level = 1;
  let threshold = 0;
  let step = 120;

  while (safeXp >= threshold + step && level < 50) {
    threshold += step;
    level += 1;
    step = 120 + (level - 1) * 45;
  }

  const currentXpInLevel = safeXp - threshold;
  const progressPercent = Math.min(100, Math.round((currentXpInLevel / step) * 100));
  const titleIdx = Math.min(LEVEL_TITLES.length - 1, Math.floor((level - 1) / 2));

  return {
    level,
    title: LEVEL_TITLES[titleIdx],
    currentXpInLevel,
    xpForNextLevel: step,
    progressPercent,
  };
}

export function createInitialTopicProgress(): TopicProgressMap {
  return {
    enteros: { unlockedLevel: 1, xp: 0, attempts: 0, correct: 0, bestScoreL1: 0, bestScoreL2: 0, bestScoreL3: 0 },
    fracciones: { unlockedLevel: 1, xp: 0, attempts: 0, correct: 0, bestScoreL1: 0, bestScoreL2: 0, bestScoreL3: 0 },
    decimales: { unlockedLevel: 1, xp: 0, attempts: 0, correct: 0, bestScoreL1: 0, bestScoreL2: 0, bestScoreL3: 0 },
    potencias: { unlockedLevel: 1, xp: 0, attempts: 0, correct: 0, bestScoreL1: 0, bestScoreL2: 0, bestScoreL3: 0 },
    raices: { unlockedLevel: 1, xp: 0, attempts: 0, correct: 0, bestScoreL1: 0, bestScoreL2: 0, bestScoreL3: 0 },
  };
}

export function normalizeMathAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .replace(/^\+/, '')
    .replace(/−/g, '-')
    .replace(/·/g, '*')
    .replace(/×/g, '*')
    .replace(/÷/g, ':');
}

export function isExerciseCorrect(exercise: Exercise, userInput: string): boolean {
  const norm = normalizeMathAnswer(userInput);
  return exercise.acceptedAnswers.some((ans) => normalizeMathAnswer(ans) === norm);
}

// Helpers matemáticos exactos
function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

function simplifyFrac(num: number, den: number): [number, number] {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const d = gcd(num, den);
  return [num / d, den / d];
}

function formatFrac(num: number, den: number): string {
  const [n, d] = simplifyFrac(num, den);
  if (d === 1) return `${n}`;
  return `${n}/${d}`;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function uniqueChoices(correct: string, candidates: string[]): string[] {
  const set = new Set<string>([correct]);
  for (const c of candidates) {
    if (c && !set.has(c)) set.add(c);
    if (set.size === 4) break;
  }
  let offset = 1;
  while (set.size < 4) {
    const num = Number(correct);
    if (!Number.isNaN(num)) {
      const alt = `${num + (offset % 2 === 0 ? offset : -offset)}`;
      if (!set.has(alt)) set.add(alt);
    } else {
      set.add(`${correct} (${offset})`);
    }
    offset++;
  }
  return shuffle(Array.from(set));
}

function genEnteros(level: DifficultyLevel): Exercise[] {
  const items: Exercise[] = [];

  if (level === 1) {
    // 1. Suma/resta con paréntesis
    const a = randInt(-12, -2);
    const b = randInt(-9, -2);
    const c = randInt(3, 12);
    const ans1 = a - b + c;
    items.push({
      id: `ent-1-${Date.now()}-a`,
      topic: 'enteros',
      level: 1,
      questionLabel: 'Calcula el valor exacto de la expresión:',
      promptDisplay: `${a} − (${b}) + ${c}`,
      promptLatex: `${a} - (${b}) + ${c}`,
      choices: uniqueChoices(`${ans1}`, [`${a + b + c}`, `${-a + b + c}`, `${ans1 - 2}`]),
      answerValue: `${ans1}`,
      acceptedAnswers: [`${ans1}`],
      inputType: 'text',
      conceptTag: 'enteros_signos_parentesis',
      conceptTitle: 'Signo menos delante de paréntesis',
      explanationSteps: [
        `El signo menos delante de (${b}) cambia su signo a positivo: −(${b}) = +${Math.abs(b)}.`,
        `Reescribimos: ${a} + ${Math.abs(b)} + ${c}.`,
        `Agrupamos y operamos de izquierda a derecha: ${a + Math.abs(b)} + ${c} = ${ans1}.`,
      ],
      keyRule: 'Restar un número negativo equivale a sumar su opuesto: −(−b) = +b.',
      commonMistakeHint: 'Cuidado: −(−b) no es −b, los dos signos menos se convierten en suma.',
    });

    // 2. Producto y cociente de signos
    const x = pick([-6, -5, -4, -3, 4, 5, 6]);
    const y = pick([-4, -3, -2, 3, 5]);
    const z = pick([-2, -3, 2]);
    const prod = x * y;
    const ans2 = prod * z;
    items.push({
      id: `ent-1-${Date.now()}-b`,
      topic: 'enteros',
      level: 1,
      questionLabel: 'Resuelve el siguiente producto de enteros:',
      promptDisplay: `(${x}) · (${y}) · (${z})`,
      promptLatex: `(${x}) \\cdot (${y}) \\cdot (${z})`,
      choices: uniqueChoices(`${ans2}`, [`${-ans2}`, `${Math.abs(ans2) + 2}`, `${x + y + z}`]),
      answerValue: `${ans2}`,
      acceptedAnswers: [`${ans2}`],
      inputType: 'choice',
      conceptTag: 'enteros_regla_signos',
      conceptTitle: 'Regla de los signos en multiplicación',
      explanationSteps: [
        `Primero multiplicamos los dos primeros factores: (${x}) · (${y}) = ${prod}.`,
        `Ahora multiplicamos por el último factor: (${prod}) · (${z}) = ${ans2}.`,
        `Recuerda: un número impar de signos negativos da resultado negativo; par, positivo.`,
      ],
      keyRule: '(+) · (−) = −  y  (−) · (−) = +',
      commonMistakeHint: 'Cuenta cuántos factores negativos hay antes de escribir el signo final.',
    });

    // 3. Valor absoluto
    const v1 = randInt(-14, -4);
    const v2 = randInt(-9, -2);
    const ans3 = Math.abs(v1) - Math.abs(v2);
    items.push({
      id: `ent-1-${Date.now()}-c`,
      topic: 'enteros',
      level: 1,
      questionLabel: 'Calcula usando la definición de valor absoluto:',
      promptDisplay: `|${v1}| − |${v2}|`,
      promptLatex: `|${v1}| - |${v2}|`,
      choices: uniqueChoices(`${ans3}`, [`${v1 - v2}`, `${Math.abs(v1) + Math.abs(v2)}`, `${-ans3}`]),
      answerValue: `${ans3}`,
      acceptedAnswers: [`${ans3}`],
      inputType: 'choice',
      conceptTag: 'enteros_valor_absoluto',
      conceptTitle: 'Valor absoluto de números enteros',
      explanationSteps: [
        `El valor absoluto convierte cualquier número en su distancia al cero (siempre ≥ 0).`,
        `|${v1}| = ${Math.abs(v1)} y |${v2}| = ${Math.abs(v2)}.`,
        `Por tanto: ${Math.abs(v1)} − ${Math.abs(v2)} = ${ans3}.`,
      ],
      keyRule: '|−a| = a. La resta exterior entre los dos valores absolutos se mantiene.',
      commonMistakeHint: 'Las barras |x| no actúan como paréntesis normales: primero evalúa cada valor absoluto.',
    });

    // 4. División exacta negativa
    const q = pick([-9, -8, -7, -6, 6, 7, 8]);
    const div = pick([-5, -4, -3, -2]);
    const dividend = q * div;
    items.push({
      id: `ent-1-${Date.now()}-d`,
      topic: 'enteros',
      level: 1,
      questionLabel: 'Calcula el cociente exacto:',
      promptDisplay: `(${dividend}) : (${div}) + (${div})`,
      promptLatex: `(${dividend}) : (${div}) + (${div})`,
      choices: uniqueChoices(`${q + div}`, [`${-q + div}`, `${q - div}`, `${q}`]),
      answerValue: `${q + div}`,
      acceptedAnswers: [`${q + div}`],
      inputType: 'text',
      conceptTag: 'enteros_cociente_prioridad',
      conceptTitle: 'División de enteros y suma posterior',
      explanationSteps: [
        `Resolvemos primero la división: (${dividend}) : (${div}) = ${q}.`,
        `Después sumamos (${div}): ${q} + (${div}) = ${q + div}.`,
      ],
      keyRule: 'La división tiene prioridad sobre la suma y sigue la misma regla de signos que el producto.',
      commonMistakeHint: 'No sumes antes de dividir y aplica la regla de los signos al cociente.',
    });

    // 5. Suma de opuestos y varios enteros
    const k1 = randInt(5, 11);
    const k2 = randInt(4, 10);
    const ans5 = -k1 + k2 - k1;
    items.push({
      id: `ent-1-${Date.now()}-e`,
      topic: 'enteros',
      level: 1,
      questionLabel: 'Simplifica la siguiente suma algebraica:',
      promptDisplay: `−${k1} + ${k2} − ${k1}`,
      promptLatex: `-${k1} + ${k2} - ${k1}`,
      choices: uniqueChoices(`${ans5}`, [`${k2}`, `${-k2}`, `${ans5 + 2}`]),
      answerValue: `${ans5}`,
      acceptedAnswers: [`${ans5}`],
      inputType: 'choice',
      conceptTag: 'enteros_suma_algebraica',
      conceptTitle: 'Agrupación de enteros por signo',
      explanationSteps: [
        `Agrupamos los números negativos: −${k1} − ${k1} = −${2 * k1}.`,
        `Sumamos el positivo: −${2 * k1} + ${k2} = ${ans5}.`,
      ],
      keyRule: 'Números con el mismo signo se suman y conservan el signo; con distinto signo se restan y manda el de mayor valor absoluto.',
      commonMistakeHint: 'No canceles −k1 con −k1: al tener el mismo signo, sus deudas se acumulan.',
    });
  } else if (level === 2) {
    // Nivel 2: Prioridad, potencias de enteros, mcd/mcm
    const a = randInt(2, 6);
    const b = randInt(-5, -2);
    const c = randInt(3, 8);
    const ans1 = a - b * c; // a - (b*c) -> a + |b|*c
    items.push({
      id: `ent-2-${Date.now()}-a`,
      topic: 'enteros',
      level: 2,
      questionLabel: 'Aplica la jerarquía de operaciones:',
      promptDisplay: `${a} − (${b}) · ${c}`,
      promptLatex: `${a} - (${b}) \\cdot ${c}`,
      choices: uniqueChoices(`${ans1}`, [`${(a - b) * c}`, `${a + b * c}`, `${-ans1}`]),
      answerValue: `${ans1}`,
      acceptedAnswers: [`${ans1}`],
      inputType: 'text',
      conceptTag: 'enteros_jerarquia_producto',
      conceptTitle: 'Prioridad de la multiplicación frente a la resta',
      explanationSteps: [
        `Primero multiplicamos: (${b}) · ${c} = ${b * c}.`,
        `Sustituimos en la resta: ${a} − (${b * c}) = ${a} + ${Math.abs(b * c)} = ${ans1}.`,
      ],
      keyRule: 'Nunca hagas la resta inicial antes de resolver la multiplicación.',
      commonMistakeHint: `Un error clásico es hacer (${a} − (${b})) primero; la multiplicación siempre va antes.`,
    });

    // Potencias y signos
    const base = pick([2, 3]);
    const powVal = base === 2 ? 3 : 2;
    const term1 = -Math.pow(base, powVal); // -(base^pow)
    const term2 = Math.pow(-base, 2); // (-base)^2
    const ans2 = term1 + term2;
    items.push({
      id: `ent-2-${Date.now()}-b`,
      topic: 'enteros',
      level: 2,
      questionLabel: 'Distingue el papel del paréntesis en las potencias:',
      promptDisplay: `−${base}^${powVal} + (−${base})²`,
      promptLatex: `-${base}^{${powVal}} + (-${base})^2`,
      choices: uniqueChoices(`${ans2}`, [`${Math.pow(base, powVal) + term2}`, `${term1 - term2}`, `${-ans2}`]),
      answerValue: `${ans2}`,
      acceptedAnswers: [`${ans2}`],
      inputType: 'choice',
      conceptTag: 'enteros_potencias_signo',
      conceptTitle: 'Potencias con y sin paréntesis',
      explanationSteps: [
        `En −${base}^${powVal} no hay paréntesis: la potencia solo afecta al ${base}, así que vale −${Math.pow(base, powVal)}.`,
        `En (−${base})² el paréntesis incluye al signo: (−${base})·(−${base}) = +${term2}.`,
        `Sumamos ambos resultados: ${term1} + ${term2} = ${ans2}.`,
      ],
      keyRule: '−a² = −(a·a) es negativo, mientras que (−a)² = (−a)·(−a) es positivo.',
      commonMistakeHint: 'Fíjate siempre en si el signo menos está dentro o fuera del paréntesis.',
    });

    // m.c.m. y m.c.d.
    const pair = pick([
      [12, 18],
      [15, 20],
      [18, 24],
      [14, 21],
    ]);
    const mcmVal = lcm(pair[0], pair[1]);
    const mcdVal = gcd(pair[0], pair[1]);
    items.push({
      id: `ent-2-${Date.now()}-c`,
      topic: 'enteros',
      level: 2,
      questionLabel: 'Calcula el mínimo común múltiplo menos el máximo común divisor:',
      promptDisplay: `m.c.m.(${pair[0]}, ${pair[1]}) − m.c.d.(${pair[0]}, ${pair[1]})`,
      promptLatex: `\\mathrm{m.c.m.}(${pair[0]},\\, ${pair[1]}) - \\mathrm{m.c.d.}(${pair[0]},\\, ${pair[1]})`,
      choices: uniqueChoices(`${mcmVal - mcdVal}`, [`${mcmVal + mcdVal}`, `${mcmVal}`, `${mcdVal}`]),
      answerValue: `${mcmVal - mcdVal}`,
      acceptedAnswers: [`${mcmVal - mcdVal}`],
      inputType: 'choice',
      conceptTag: 'enteros_mcd_mcm',
      conceptTitle: 'Diferencia entre m.c.m. y m.c.d.',
      explanationSteps: [
        `Descomponiendo en factores primos: m.c.m.(${pair[0]}, ${pair[1]}) = ${mcmVal}.`,
        `Los factores comunes al menor exponente dan m.c.d.(${pair[0]}, ${pair[1]}) = ${mcdVal}.`,
        `Restamos: ${mcmVal} − ${mcdVal} = ${mcmVal - mcdVal}.`,
      ],
      keyRule: 'm.c.m. = comunes y no comunes al mayor exponente; m.c.d. = solo comunes al menor exponente.',
      commonMistakeHint: 'No confundas múltiplos (mayores o iguales) con divisores (menores o iguales).',
    });

    // Doble división + producto
    const d1 = pick([-2, -3, 3, 4]);
    const d2 = pick([-6, -4, 4, 6]);
    const mult = pick([2, 3]);
    const start = d1 * d2 * mult;
    const ans4 = start / d1 + d2 * -2;
    items.push({
      id: `ent-2-${Date.now()}-d`,
      topic: 'enteros',
      level: 2,
      questionLabel: 'Resuelve respetando la prioridad:',
      promptDisplay: `${start} : (${d1}) + (${d2}) · (−2)`,
      promptLatex: `${start} : (${d1}) + (${d2}) \\cdot (-2)`,
      choices: uniqueChoices(`${ans4}`, [`${start / d1 - d2 * 2 + 4}`, `${-ans4}`, `${start / (d1 + d2)}`]),
      answerValue: `${ans4}`,
      acceptedAnswers: [`${ans4}`],
      inputType: 'text',
      conceptTag: 'enteros_jerarquia_producto',
      conceptTitle: 'Combinación de cociente y producto',
      explanationSteps: [
        `Resolvemos el cociente: ${start} : (${d1}) = ${start / d1}.`,
        `Resolvemos el producto: (${d2}) · (−2) = ${d2 * -2}.`,
        `Sumamos ambos términos: ${start / d1} + (${d2 * -2}) = ${ans4}.`,
      ],
      keyRule: 'Resuelve cada bloque de multiplicación o división por separado antes de sumar.',
      commonMistakeHint: 'Recuerda que (−) · (−) = + en el segundo término.',
    });

    // Paréntesis agrupador
    const p1 = randInt(-6, -2);
    const p2 = randInt(4, 9);
    const p3 = randInt(-4, -2);
    const ans5 = (p1 + p2) * p3 - 5;
    items.push({
      id: `ent-2-${Date.now()}-e`,
      topic: 'enteros',
      level: 2,
      questionLabel: 'Evalúa el paréntesis antes de multiplicar:',
      promptDisplay: `(${p1} + ${p2}) · (${p3}) − 5`,
      promptLatex: `(${p1} + ${p2}) \\cdot (${p3}) - 5`,
      choices: uniqueChoices(`${ans5}`, [`${p1 + p2 * p3 - 5}`, `${(p1 + p2) * (p3 - 5)}`, `${-ans5}`]),
      answerValue: `${ans5}`,
      acceptedAnswers: [`${ans5}`],
      inputType: 'choice',
      conceptTag: 'enteros_parentesis_primero',
      conceptTitle: 'Resolución de paréntesis interiores',
      explanationSteps: [
        `Calculamos primero el interior del paréntesis: ${p1} + ${p2} = ${p1 + p2}.`,
        `Multiplicamos por (${p3}): ${p1 + p2} · (${p3}) = ${(p1 + p2) * p3}.`,
        `Finalmente restamos 5: ${(p1 + p2) * p3} − 5 = ${ans5}.`,
      ],
      keyRule: 'Los paréntesis rompen la jerarquía habitual obligando a calcular su interior primero.',
      commonMistakeHint: 'No multipliques solo el segundo número del paréntesis por el factor exterior.',
    });
  } else {
    // Nivel 3: Corchetes y problemas 4º ESO
    const a = pick([-3, -2, 2, 3]);
    const b = randInt(3, 7);
    const c = pick([-2, 2]);
    const d = randInt(-6, -2);
    const e = randInt(2, 5);
    const inner = d + e;
    const bracket = b - c * inner;
    const extraDiv = pick([-4, -3, 3, 4]);
    const extraNum = extraDiv * pick([-3, -2, 2, 3]);
    const ans1 = a * bracket - extraNum / extraDiv;
    items.push({
      id: `ent-3-${Date.now()}-a`,
      topic: 'enteros',
      level: 3,
      questionLabel: 'Resuelve la operación combinada paso a paso:',
      promptDisplay: `${a} · [${b} − (${c}) · (${d} + ${e})] − (${extraNum}) : (${extraDiv})`,
      promptLatex: `${a} \\cdot \\left[${b} - (${c}) \\cdot (${d} + ${e})\\right] - (${extraNum}) : (${extraDiv})`,
      choices: uniqueChoices(`${ans1}`, [`${a * bracket + extraNum / extraDiv}`, `${-ans1}`, `${ans1 + 4}`]),
      answerValue: `${ans1}`,
      acceptedAnswers: [`${ans1}`],
      inputType: 'text',
      conceptTag: 'enteros_corchetes_anidados',
      conceptTitle: 'Corchetes y paréntesis anidados',
      explanationSteps: [
        `Paréntesis interior: (${d} + ${e}) = ${inner}.`,
        `Dentro del corchete multiplicamos antes de restar: ${b} − (${c})·(${inner}) = ${b} − (${c * inner}) = ${bracket}.`,
        `Multiplicamos por ${a}: ${a} · ${bracket} = ${a * bracket}.`,
        `Dividimos el bloque final: (${extraNum}) : (${extraDiv}) = ${extraNum / extraDiv}. Restamos: ${a * bracket} − (${extraNum / extraDiv}) = ${ans1}.`,
      ],
      keyRule: 'Resuelve de dentro hacia fuera: paréntesis → corchetes → productos/cocientes → sumas/restas.',
      commonMistakeHint: 'Vigila el signo menos delante de la división final: restar un negativo suma.',
    });

    // Combinada con potencia negativa y corchete
    const k = pick([-2, -3]);
    const m = randInt(4, 8);
    const ans2 = Math.pow(k, 3) - m * (2 - 5) + -Math.pow(2, 2);
    items.push({
      id: `ent-3-${Date.now()}-b`,
      topic: 'enteros',
      level: 3,
      questionLabel: 'Calcula atendiendo a signos y potencias:',
      promptDisplay: `(${k})³ − ${m} · (2 − 5) − 2²`,
      promptLatex: `(${k})^3 - ${m} \\cdot (2 - 5) - 2^2`,
      choices: uniqueChoices(`${ans2}`, [
        `${Math.pow(k, 3) - m * (2 - 5) + 4}`,
        `${-Math.pow(k, 3) - m * (2 - 5) - 4}`,
        `${ans2 - 8}`,
      ]),
      answerValue: `${ans2}`,
      acceptedAnswers: [`${ans2}`],
      inputType: 'choice',
      conceptTag: 'enteros_potencias_combinadas',
      conceptTitle: 'Potencias integradas en operaciones combinadas',
      explanationSteps: [
        `(${k})³ = ${Math.pow(k, 3)} (exponente impar mantiene el signo negativo).`,
        `El paréntesis: (2 − 5) = −3, por lo que −${m}·(−3) = +${m * 3}.`,
        `−2² = −4 (el cuadrado solo afecta al 2, no al signo menos).`,
        `Total: ${Math.pow(k, 3)} + ${m * 3} − 4 = ${ans2}.`,
      ],
      keyRule: 'Exponente impar de base negativa = negativo. Sin paréntesis (−2²), el signo queda fuera.',
      commonMistakeHint: 'El error más frecuente es convertir −2² en +4.',
    });

    // Problema térmico
    const tInit = randInt(-6, -2);
    const dropHours = randInt(3, 5);
    const dropRate = randInt(2, 3);
    const rise = randInt(8, 14);
    const ans3 = tInit - dropHours * dropRate + rise;
    items.push({
      id: `ent-3-${Date.now()}-c`,
      topic: 'enteros',
      level: 3,
      questionLabel: 'Problema de variación en ℤ:',
      promptDisplay: `A medianoche había ${tInit} °C. Bajó ${dropRate} °C cada hora durante ${dropHours} horas y luego subió ${rise} °C. ¿Temperatura final?`,
      promptLatex: `A medianoche había $${tInit}\\,^\\circ\\mathrm{C}$. Bajó $${dropRate}\\,^\\circ\\mathrm{C}$ cada hora durante $${dropHours}$ horas y luego subió $${rise}\\,^\\circ\\mathrm{C}$. ¿Temperatura final?`,
      isProsePrompt: true,
      choices: uniqueChoices(`${ans3}`, [`${tInit + dropHours * dropRate + rise}`, `${ans3 - 2}`, `${-ans3}`]),
      answerValue: `${ans3}`,
      acceptedAnswers: [`${ans3}`, `${ans3}°c`, `${ans3}ºc`, `${ans3}°`, `${ans3}º`],
      inputType: 'text',
      conceptTag: 'enteros_problemas_contexto',
      conceptTitle: 'Traducción de enunciados a operaciones con enteros',
      explanationSteps: [
        `Temperatura inicial: ${tInit}.`,
        `Descenso durante ${dropHours} horas a ${dropRate} °C/h: −(${dropHours} · ${dropRate}) = −${dropHours * dropRate}.`,
        `Ascenso final: +${rise}.`,
        `Expresión: ${tInit} − ${dropHours * dropRate} + ${rise} = ${ans3} °C.`,
      ],
      keyRule: 'Los descensos o pérdidas se representan como enteros negativos; las subidas como positivos.',
      commonMistakeHint: 'Multiplica primero el ritmo por las horas antes de restárselo a la temperatura inicial.',
    });

    // Corchete con valor absoluto
    const vA = randInt(-8, -3);
    const ans4 = 2 * (Math.abs(vA) - 10) - 3 * (-4);
    items.push({
      id: `ent-3-${Date.now()}-d`,
      topic: 'enteros',
      level: 3,
      questionLabel: 'Resuelve la expresión con valor absoluto:',
      promptDisplay: `2 · (|${vA}| − 10) − 3 · (−4)`,
      promptLatex: `2 \\cdot \\left(|${vA}| - 10\\right) - 3 \\cdot (-4)`,
      choices: uniqueChoices(`${ans4}`, [`${2 * (vA - 10) + 12}`, `${2 * (Math.abs(vA) - 10) - 12}`, `${ans4 + 6}`]),
      answerValue: `${ans4}`,
      acceptedAnswers: [`${ans4}`],
      inputType: 'choice',
      conceptTag: 'enteros_valor_absoluto',
      conceptTitle: 'Valor absoluto dentro de combinadas',
      explanationSteps: [
        `|${vA}| = ${Math.abs(vA)}.`,
        `Paréntesis: (${Math.abs(vA)} − 10) = ${Math.abs(vA) - 10}. Multiplicamos por 2: ${2 * (Math.abs(vA) - 10)}.`,
        `Segundo bloque: −3 · (−4) = +12.`,
        `Resultado: ${2 * (Math.abs(vA) - 10)} + 12 = ${ans4}.`,
      ],
      keyRule: 'Calcula el valor absoluto primero y aplica después la regla de los signos al segundo producto.',
      commonMistakeHint: 'No olvides que −3 · (−4) da +12.',
    });

    // Problema de ascensor / altitud
    const floorStart = pick([-3, -2, -1]);
    const up = randInt(7, 11);
    const down = randInt(9, 13);
    const ans5 = floorStart + up - down;
    items.push({
      id: `ent-3-${Date.now()}-e`,
      topic: 'enteros',
      level: 3,
      questionLabel: 'Problema de niveles en ℤ:',
      promptDisplay: `Un montacargas parte del sótano ${floorStart}, sube ${up} plantas y baja ${down}. ¿En qué planta termina?`,
      promptLatex: `Un montacargas parte del sótano $${floorStart}$, sube $${up}$ plantas y baja $${down}$. ¿En qué planta termina?`,
      isProsePrompt: true,
      choices: uniqueChoices(`${ans5}`, [`${Math.abs(floorStart) + up - down}`, `${ans5 + 1}`, `${-ans5}`]),
      answerValue: `${ans5}`,
      acceptedAnswers: [`${ans5}`],
      inputType: 'choice',
      conceptTag: 'enteros_problemas_contexto',
      conceptTitle: 'Desplazamientos positivos y negativos',
      explanationSteps: [
        `Partimos de ${floorStart}.`,
        `Subir ${up} plantas: +${up} → ${floorStart + up}.`,
        `Bajar ${down} plantas: −${down} → ${floorStart + up} − ${down} = ${ans5}.`,
      ],
      keyRule: 'El sótano n corresponde al número entero negativo −n.',
      commonMistakeHint: 'Ten en cuenta que al pasar por la planta 0 no se salta ningún número entero.',
    });
  }

  return shuffle(items).slice(0, 5);
}

function genFracciones(level: DifficultyLevel): Exercise[] {
  const items: Exercise[] = [];

  if (level === 1) {
    // 1. Simplificación
    const factor = pick([3, 4, 5, 6]);
    const [sn, sd] = pick([
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 7],
      [5, 6],
    ]);
    const ans1 = formatFrac(sn, sd);
    items.push({
      id: `fra-1-${Date.now()}-a`,
      topic: 'fracciones',
      level: 1,
      questionLabel: 'Expresa como fracción irreducible:',
      promptDisplay: `${sn * factor}/${sd * factor}`,
      promptLatex: `\\dfrac{${sn * factor}}{${sd * factor}}`,
      choices: uniqueChoices(ans1, [formatFrac(sn * 2, sd * 2 + 1), `${sd}/${sn}`, formatFrac(sn + 1, sd)]),
      answerValue: ans1,
      acceptedAnswers: [ans1],
      inputType: 'text',
      conceptTag: 'fracciones_simplificacion',
      conceptTitle: 'Simplificación a fracción irreducible',
      explanationSteps: [
        `Calculamos el máximo común divisor de ${sn * factor} y ${sd * factor}, que es ${factor}.`,
        `Dividimos numerador y denominador por ${factor}: (${sn * factor}:${factor}) / (${sd * factor}:${factor}) = ${ans1}.`,
      ],
      keyRule: 'Divide numerador y denominador por el mismo divisor común hasta que sean primos entre sí.',
      commonMistakeHint: 'No dejes la fracción a medio simplificar; comprueba si aún admiten dividir entre 2, 3 o 5.',
    });

    // 2. Suma distinto denominador
    const f1: [number, number] = pick([
      [1, 3],
      [2, 3],
      [1, 4],
      [3, 4],
    ]);
    const f2: [number, number] = pick([
      [1, 6],
      [1, 2],
      [2, 5],
    ]);
    const sumN = f1[0] * f2[1] + f2[0] * f1[1];
    const sumD = f1[1] * f2[1];
    const ans2 = formatFrac(sumN, sumD);
    const wrongNaive = formatFrac(f1[0] + f2[0], f1[1] + f2[1]);
    items.push({
      id: `fra-1-${Date.now()}-b`,
      topic: 'fracciones',
      level: 1,
      questionLabel: 'Suma y simplifica el resultado:',
      promptDisplay: `${f1[0]}/${f1[1]} + ${f2[0]}/${f2[1]}`,
      promptLatex: `\\dfrac{${f1[0]}}{${f1[1]}} + \\dfrac{${f2[0]}}{${f2[1]}}`,
      choices: uniqueChoices(ans2, [wrongNaive, formatFrac(sumN + 1, sumD), formatFrac(f1[0] * f2[0], f1[1] * f2[1])]),
      answerValue: ans2,
      acceptedAnswers: [ans2],
      inputType: 'choice',
      conceptTag: 'fracciones_mcm_denominadores',
      conceptTitle: 'Suma con distinto denominador',
      explanationSteps: [
        `Buscamos el m.c.m.(${f1[1]}, ${f2[1]}) = ${lcm(f1[1], f2[1])}.`,
        `Convertimos ambas fracciones al denominador común ${lcm(f1[1], f2[1])}.`,
        `Sumamos los numeradores y simplificamos hasta obtener ${ans2}.`,
      ],
      keyRule: 'Nunca sumes los denominadores entre sí. Reduce primero a común denominador.',
      commonMistakeHint: `Error típico: sumar ${f1[0]}+${f2[0]} arriba y ${f1[1]}+${f2[1]} abajo.`,
    });

    // 3. Producto
    const pA: [number, number] = pick([
      [3, 4],
      [2, 5],
      [5, 6],
    ]);
    const pB: [number, number] = pick([
      [2, 9],
      [5, 8],
      [3, 10],
    ]);
    const ans3 = formatFrac(pA[0] * pB[0], pA[1] * pB[1]);
    items.push({
      id: `fra-1-${Date.now()}-c`,
      topic: 'fracciones',
      level: 1,
      questionLabel: 'Multiplica y simplifica:',
      promptDisplay: `(${pA[0]}/${pA[1]}) · (${pB[0]}/${pB[1]})`,
      promptLatex: `\\dfrac{${pA[0]}}{${pA[1]}} \\cdot \\dfrac{${pB[0]}}{${pB[1]}}`,
      choices: uniqueChoices(ans3, [
        formatFrac(pA[0] * pB[1], pA[1] * pB[0]),
        formatFrac(pA[0] + pB[0], pA[1] + pB[1]),
        formatFrac(pA[0] * pB[0] + 1, pA[1] * pB[1]),
      ]),
      answerValue: ans3,
      acceptedAnswers: [ans3],
      inputType: 'choice',
      conceptTag: 'fracciones_producto',
      conceptTitle: 'Producto de fracciones en línea',
      explanationSteps: [
        `Multiplicamos numerador por numerador: ${pA[0]} · ${pB[0]} = ${pA[0] * pB[0]}.`,
        `Multiplicamos denominador por denominador: ${pA[1]} · ${pB[1]} = ${pA[1] * pB[1]}.`,
        `Simplificamos ${pA[0] * pB[0]}/${pA[1] * pB[1]} → ${ans3}.`,
      ],
      keyRule: 'En el producto se multiplica en línea (numerador×numerador, denominador×denominador).',
      commonMistakeHint: 'No multipliques en cruz: la multiplicación en cruz es para la división.',
    });

    // 4. División
    const dA: [number, number] = pick([
      [3, 5],
      [4, 7],
      [5, 8],
    ]);
    const dB: [number, number] = pick([
      [6, 5],
      [2, 7],
      [3, 4],
    ]);
    const ans4 = formatFrac(dA[0] * dB[1], dA[1] * dB[0]);
    items.push({
      id: `fra-1-${Date.now()}-d`,
      topic: 'fracciones',
      level: 1,
      questionLabel: 'Divide y simplifica la fracción resultante:',
      promptDisplay: `(${dA[0]}/${dA[1]}) : (${dB[0]}/${dB[1]})`,
      promptLatex: `\\dfrac{${dA[0]}}{${dA[1]}} : \\dfrac{${dB[0]}}{${dB[1]}}`,
      choices: uniqueChoices(ans4, [
        formatFrac(dA[0] * dB[0], dA[1] * dB[1]),
        formatFrac(dA[1] * dB[0], dA[0] * dB[1]),
        formatFrac(dA[0] * dB[1] + 1, dA[1] * dB[0]),
      ]),
      answerValue: ans4,
      acceptedAnswers: [ans4],
      inputType: 'text',
      conceptTag: 'fracciones_division',
      conceptTitle: 'División de fracciones',
      explanationSteps: [
        `Dividir entre ${dB[0]}/${dB[1]} equivale a multiplicar por su inversa ${dB[1]}/${dB[0]}.`,
        `Calculamos (${dA[0]} · ${dB[1]}) / (${dA[1]} · ${dB[0]}) = ${dA[0] * dB[1]}/${dA[1] * dB[0]}.`,
        `Simplificando obtenemos ${ans4}.`,
      ],
      keyRule: '(a/b) : (c/d) = (a·d) / (b·c).',
      commonMistakeHint: 'Comprueba que multiplicaste por la fracción invertida y simplificaste al final.',
    });

    // 5. Resta con entero
    const intPart = randInt(2, 4);
    const subF: [number, number] = pick([
      [2, 3],
      [3, 4],
      [2, 5],
    ]);
    const ans5 = formatFrac(intPart * subF[1] - subF[0], subF[1]);
    items.push({
      id: `fra-1-${Date.now()}-e`,
      topic: 'fracciones',
      level: 1,
      questionLabel: 'Calcula la diferencia entre entero y fracción:',
      promptDisplay: `${intPart} − ${subF[0]}/${subF[1]}`,
      promptLatex: `${intPart} - \\dfrac{${subF[0]}}{${subF[1]}}`,
      choices: uniqueChoices(ans5, [
        formatFrac(intPart - subF[0], subF[1]),
        formatFrac(intPart * subF[1] + subF[0], subF[1]),
        formatFrac(intPart + subF[0], subF[1]),
      ]),
      answerValue: ans5,
      acceptedAnswers: [ans5],
      inputType: 'choice',
      conceptTag: 'fracciones_entero_fraccion',
      conceptTitle: 'Operar un entero con una fracción',
      explanationSteps: [
        `Escribimos el entero ${intPart} como fracción con denominador ${subF[1]}: ${intPart * subF[1]}/${subF[1]}.`,
        `Restamos los numeradores: (${intPart * subF[1]} − ${subF[0]})/${subF[1]} = ${ans5}.`,
      ],
      keyRule: 'Todo entero n equivale a n/1.',
      commonMistakeHint: `No restes ${intPart} − ${subF[0]} directamente sin igualar el denominador.`,
    });
  } else if (level === 2) {
    // Nivel 2: Combinadas de prioridad y signos
    // 1. a/b + c/d * e/f
    const [n1, d1] = [1, 2];
    const [n2, d2] = pick([
      [3, 4],
      [2, 3],
    ]);
    const [n3, d3] = pick([
      [2, 5],
      [3, 5],
    ]);
    const prodN = n2 * n3;
    const prodD = d2 * d3;
    const totN = n1 * prodD + prodN * d1;
    const totD = d1 * prodD;
    const ans1 = formatFrac(totN, totD);
    const wrongOrderN = (n1 * d2 + n2 * d1) * n3;
    const wrongOrderD = d1 * d2 * d3;
    items.push({
      id: `fra-2-${Date.now()}-a`,
      topic: 'fracciones',
      level: 2,
      questionLabel: 'Aplica la jerarquía de operaciones con fracciones:',
      promptDisplay: `${n1}/${d1} + (${n2}/${d2}) · (${n3}/${d3})`,
      promptLatex: `\\dfrac{${n1}}{${d1}} + \\dfrac{${n2}}{${d2}} \\cdot \\dfrac{${n3}}{${d3}}`,
      choices: uniqueChoices(ans1, [
        formatFrac(wrongOrderN, wrongOrderD),
        formatFrac(totN + 1, totD),
        formatFrac(prodN, prodD),
      ]),
      answerValue: ans1,
      acceptedAnswers: [ans1],
      inputType: 'text',
      conceptTag: 'fracciones_jerarquia',
      conceptTitle: 'Jerarquía en operaciones con fracciones',
      explanationSteps: [
        `Primero multiplicamos: (${n2}/${d2}) · (${n3}/${d3}) = ${formatFrac(prodN, prodD)}.`,
        `Después sumamos ${n1}/${d1} + ${formatFrac(prodN, prodD)} reduciendo a común denominador.`,
        `El resultado simplificado es ${ans1}.`,
      ],
      keyRule: 'Igual que con enteros: productos y divisiones van antes que sumas y restas.',
      commonMistakeHint: 'No sumes las dos primeras fracciones antes de multiplicar.',
    });

    // 2. Resta con fracciones negativas
    const ans2 = formatFrac(-5, 6);
    items.push({
      id: `fra-2-${Date.now()}-b`,
      topic: 'fracciones',
      level: 2,
      questionLabel: 'Calcula con atención a los signos:',
      promptDisplay: `−1/3 − 1/2`,
      promptLatex: `-\\dfrac{1}{3} - \\dfrac{1}{2}`,
      choices: uniqueChoices(ans2, [`1/6`, `−1/6`, `−2/5`]),
      answerValue: ans2,
      acceptedAnswers: [ans2],
      inputType: 'choice',
      conceptTag: 'fracciones_negativas',
      conceptTitle: 'Suma y resta de fracciones negativas',
      explanationSteps: [
        `El m.c.m.(3, 2) es 6.`,
        `Convertimos: −1/3 = −2/6 y −1/2 = −3/6.`,
        `Sumamos los numeradores negativos: (−2 − 3)/6 = −5/6.`,
      ],
      keyRule: 'Los signos negativos se aplican a los numeradores una vez reducido a denominador común positivo.',
      commonMistakeHint: '−2/6 − 3/6 suma las partes negativas (−5/6), no da +1/6.',
    });

    // 3. Fracción de una cantidad
    const total = pick([60, 80, 120]);
    const frac: [number, number] = pick([
      [3, 4],
      [2, 5],
      [3, 5],
    ]);
    const ans3 = `${(total / frac[1]) * frac[0]}`;
    items.push({
      id: `fra-2-${Date.now()}-c`,
      topic: 'fracciones',
      level: 2,
      questionLabel: 'Calcula la fracción de una cantidad:',
      promptDisplay: `Los ${frac[0]}/${frac[1]} de ${total} €`,
      promptLatex: `\\text{Los } \\dfrac{${frac[0]}}{${frac[1]}} \\text{ de } ${total}\\text{ €}`,
      choices: uniqueChoices(ans3, [
        `${(total * frac[1]) / frac[0]}`,
        `${total - (total / frac[1]) * frac[0]}`,
        `${Number(ans3) + 10}`,
      ]),
      answerValue: ans3,
      acceptedAnswers: [ans3, `${ans3}€`, `${ans3} €`],
      inputType: 'text',
      conceptTag: 'fracciones_cantidad',
      conceptTitle: 'Fracción de una cantidad',
      explanationSteps: [
        `Dividimos la cantidad total entre el denominador: ${total} : ${frac[1]} = ${total / frac[1]}.`,
        `Multiplicamos por el numerador: ${total / frac[1]} · ${frac[0]} = ${ans3} €.`,
      ],
      keyRule: 'Para hallar a/b de C, divide C entre b y multiplica por a.',
      commonMistakeHint: 'No dividas entre el numerador; el denominador indica las partes totales.',
    });

    // 4. División combinada
    const ans4 = formatFrac(5, 6);
    items.push({
      id: `fra-2-${Date.now()}-d`,
      topic: 'fracciones',
      level: 2,
      questionLabel: 'Resuelve y simplifica:',
      promptDisplay: `(3/4) : (3/2) + 1/3`,
      promptLatex: `\\dfrac{3}{4} : \\dfrac{3}{2} + \\dfrac{1}{3}`,
      choices: uniqueChoices(ans4, [`13/12`, `7/6`, `1/2`]),
      answerValue: ans4,
      acceptedAnswers: [ans4],
      inputType: 'choice',
      conceptTag: 'fracciones_jerarquia',
      conceptTitle: 'División antes que suma en ℚ',
      explanationSteps: [
        `Dividimos primero: (3/4) : (3/2) = (3·2)/(4·3) = 6/12 = 1/2.`,
        `Sumamos 1/3: 1/2 + 1/3 = 3/6 + 2/6 = 5/6.`,
      ],
      keyRule: 'Simplificar el resultado intermedio (6/12 = 1/2) hace la suma posterior mucho más sencilla.',
      commonMistakeHint: 'Evita sumar 3/2 + 1/3 antes de resolver la división.',
    });

    // 5. Potencia de fracción
    const baseF: [number, number] = pick([
      [-2, 3],
      [-3, 4],
      [2, 5],
    ]);
    const ans5 = formatFrac(baseF[0] * baseF[0], baseF[1] * baseF[1]);
    items.push({
      id: `fra-2-${Date.now()}-e`,
      topic: 'fracciones',
      level: 2,
      questionLabel: 'Calcula el cuadrado de la fracción:',
      promptDisplay: `(${baseF[0]}/${baseF[1]})²`,
      promptLatex: `\\left(\\dfrac{${baseF[0]}}{${baseF[1]}}\\right)^2`,
      choices: uniqueChoices(ans5, [
        formatFrac(-Math.abs(baseF[0] * baseF[0]), baseF[1] * baseF[1]),
        formatFrac(baseF[0] * 2, baseF[1] * 2),
        formatFrac(baseF[0] * baseF[0], baseF[1]),
      ]),
      answerValue: ans5,
      acceptedAnswers: [ans5],
      inputType: 'choice',
      conceptTag: 'fracciones_potencia',
      conceptTitle: 'Potencia de una fracción',
      explanationSteps: [
        `Elevamos tanto el numerador como el denominador al cuadrado.`,
        `(${baseF[0]})² = ${baseF[0] * baseF[0]} y (${baseF[1]})² = ${baseF[1] * baseF[1]}.`,
        `Resultado: ${ans5}.`,
      ],
      keyRule: '(a/b)ⁿ = aⁿ / bⁿ. Un exponente par convierte cualquier base negativa en positiva.',
      commonMistakeHint: 'No eleves solo el numerador ni multipliques por 2 en lugar de elevar al cuadrado.',
    });
  } else {
    // Nivel 3: Paréntesis, castillos, problemas de resto
    // 1. (2/3 - 1/2) : (1/4 + 1/6) -> (1/6) : (5/12) = 12/30 = 2/5
    items.push({
      id: `fra-3-${Date.now()}-a`,
      topic: 'fracciones',
      level: 3,
      questionLabel: 'Resuelve la operación combinada con paréntesis:',
      promptDisplay: `(2/3 − 1/2) : (1/4 + 1/6)`,
      promptLatex: `\\left(\\dfrac{2}{3} - \\dfrac{1}{2}\\right) : \\left(\\dfrac{1}{4} + \\dfrac{1}{6}\\right)`,
      choices: uniqueChoices('2/5', ['5/2', '5/72', '1/10']),
      answerValue: '2/5',
      acceptedAnswers: ['2/5'],
      inputType: 'text',
      conceptTag: 'fracciones_combinadas_parentesis',
      conceptTitle: 'Combinadas con paréntesis y división',
      explanationSteps: [
        `Primer paréntesis: 2/3 − 1/2 = 4/6 − 3/6 = 1/6.`,
        `Segundo paréntesis: 1/4 + 1/6 = 3/12 + 2/12 = 5/12.`,
        `Dividimos: (1/6) : (5/12) = 12/30. Dividiendo entre 6 obtenemos 2/5.`,
      ],
      keyRule: 'Resuelve completamente cada paréntesis antes de realizar la división central.',
      commonMistakeHint: 'Recuerda invertir la segunda fracción (5/12 → 12/5) al dividir.',
    });

    // 2. Castillo de fracciones: (1 - 1/3) / (1 + 1/3) = (2/3)/(4/3) = 1/2
    items.push({
      id: `fra-3-${Date.now()}-b`,
      topic: 'fracciones',
      level: 3,
      questionLabel: 'Simplifica la fracción compuesta:',
      promptDisplay: `(1 − 1/3) / (1 + 1/3)`,
      promptLatex: `\\dfrac{1 - \\dfrac{1}{3}}{1 + \\dfrac{1}{3}}`,
      choices: uniqueChoices('1/2', ['2', '8/9', '1/3']),
      answerValue: '1/2',
      acceptedAnswers: ['1/2'],
      inputType: 'choice',
      conceptTag: 'fracciones_compuestas',
      conceptTitle: 'Fracciones compuestas (castillos)',
      explanationSteps: [
        `Numerador: 1 − 1/3 = 2/3.`,
        `Denominador: 1 + 1/3 = 4/3.`,
        `División: (2/3) : (4/3) = (2·3)/(3·4) = 6/12 = 1/2.`,
      ],
      keyRule: 'Una raya de fracción principal equivale a una división entre el bloque superior y el inferior.',
      commonMistakeHint: 'No taches el 1 con el 1 directamente cuando hay sumas y restas.',
    });

    // 3. Problema de resto: Gasta 1/3 y luego 1/2 del resto. ¿Qué fracción queda?
    items.push({
      id: `fra-3-${Date.now()}-c`,
      topic: 'fracciones',
      level: 3,
      questionLabel: 'Problema de fracciones sobre el resto:',
      promptDisplay: `Gastas 1/3 de tu dinero y luego 1/2 de lo que te quedaba. ¿Qué fracción del total te queda al final?`,
      promptLatex: `Gastas $\\dfrac{1}{3}$ de tu dinero y luego $\\dfrac{1}{2}$ de lo que te quedaba. ¿Qué fracción del total te queda al final?`,
      isProsePrompt: true,
      choices: uniqueChoices('1/3', ['1/6', '2/3', '1/2']),
      answerValue: '1/3',
      acceptedAnswers: ['1/3'],
      inputType: 'choice',
      conceptTag: 'fracciones_problema_resto',
      conceptTitle: 'Fracción del resto',
      explanationSteps: [
        `Si gastas 1/3, te quedan 1 − 1/3 = 2/3 del dinero inicial.`,
        `Después gastas 1/2 de esos 2/3, así que te queda la otra mitad: (1/2) · (2/3) = 2/6 = 1/3.`,
      ],
      keyRule: 'Cuando el segundo gasto es "del resto", multiplica la fracción por lo que quedaba tras el primer paso.',
      commonMistakeHint: 'No hagas 1 − 1/3 − 1/2 directamente: el segundo 1/2 no se aplica al total inicial sino al resto.',
    });

    // 4. Corchetes con signo negativo: 1/2 - [3/4 - (1/2 + 1/4)] = 1/2 - [3/4 - 3/4] = 1/2
    items.push({
      id: `fra-3-${Date.now()}-d`,
      topic: 'fracciones',
      level: 3,
      questionLabel: 'Calcula paso a paso:',
      promptDisplay: `3/2 − [5/4 − (1/2 + 1/4)]`,
      promptLatex: `\\dfrac{3}{2} - \\left[\\dfrac{5}{4} - \\left(\\dfrac{1}{2} + \\dfrac{1}{4}\\right)\\right]`,
      choices: uniqueChoices('1', ['1/2', '3/4', '2']),
      answerValue: '1',
      acceptedAnswers: ['1'],
      inputType: 'text',
      conceptTag: 'fracciones_combinadas_parentesis',
      conceptTitle: 'Corchetes y signo menos en fracciones',
      explanationSteps: [
        `Paréntesis interior: 1/2 + 1/4 = 3/4.`,
        `Corchete: 5/4 − 3/4 = 2/4 = 1/2.`,
        `Resta final: 3/2 − 1/2 = 2/2 = 1.`,
      ],
      keyRule: 'Calcula de dentro hacia fuera y simplifica siempre que obtengas una fracción equivalente sencilla.',
      commonMistakeHint: 'Recuerda cambiar ambos signos si optas por quitar el paréntesis en lugar de calcularlo primero.',
    });

    // 5. Combinada con división y resta negativa: 2/5 - 3/5 : (-3/2) = 2/5 + 2/5 = 4/5
    items.push({
      id: `fra-3-${Date.now()}-e`,
      topic: 'fracciones',
      level: 3,
      questionLabel: 'Resuelve vigilando los signos:',
      promptDisplay: `2/5 − (3/5) : (−3/2)`,
      promptLatex: `\\dfrac{2}{5} - \\dfrac{3}{5} : \\left(-\\dfrac{3}{2}\\right)`,
      choices: uniqueChoices('4/5', ['0', '−4/5', '2/3']),
      answerValue: '4/5',
      acceptedAnswers: ['4/5'],
      inputType: 'choice',
      conceptTag: 'fracciones_negativas',
      conceptTitle: 'Signos en divisiones combinadas',
      explanationSteps: [
        `División prioritaria: (3/5) : (−3/2) = −6/15 = −2/5.`,
        `Sustituimos en la resta: 2/5 − (−2/5) = 2/5 + 2/5 = 4/5.`,
      ],
      keyRule: 'Restar una fracción negativa equivale a sumar esa fracción positiva.',
      commonMistakeHint: 'No restes 2/5 − 3/5 antes de dividir.',
    });
  }

  return shuffle(items).slice(0, 5);
}

function genDecimales(level: DifficultyLevel): Exercise[] {
  const items: Exercise[] = [];

  if (level === 1) {
    // 1. Producto decimal
    const a = pick([0.4, 0.6, 0.8, 1.2]);
    const b = pick([0.5, 0.3, 0.25]);
    const res = Number((a * b).toFixed(4));
    const resStr = res.toString().replace('.', ',');
    items.push({
      id: `dec-1-${Date.now()}-a`,
      topic: 'decimales',
      level: 1,
      questionLabel: 'Calcula el producto de decimales:',
      promptDisplay: `${a.toString().replace('.', ',')} · ${b.toString().replace('.', ',')}`,
      promptLatex: `${a.toString().replace('.', '{,}')} \\cdot ${b.toString().replace('.', '{,}')}`,
      choices: uniqueChoices(resStr, [
        (res * 10).toFixed(2).replace('.', ','),
        (res / 10).toFixed(3).replace('.', ','),
        (a + b).toFixed(2).replace('.', ','),
      ]),
      answerValue: resStr,
      acceptedAnswers: [resStr, res.toString()],
      inputType: 'text',
      conceptTag: 'decimales_producto_exacto',
      conceptTitle: 'Posición de la coma al multiplicar decimales',
      explanationSteps: [
        `Multiplicamos los números sin coma y contamos el total de cifras decimales entre ambos factores.`,
        `Colocamos la coma dejando ese número exacto de decimales desde la derecha: ${resStr}.`,
      ],
      keyRule: 'El producto tiene tantas cifras decimales como la suma de las cifras decimales de los factores.',
      commonMistakeHint: 'No alinees comas en la multiplicación; cuenta el total de cifras decimales al final.',
    });

    // 2. División por decimal
    const q = pick([4, 6, 8, 12]);
    const d = pick([0.2, 0.5, 0.25]);
    const divd = Number((q * d).toFixed(2)).toString().replace('.', ',');
    const dStr = d.toString().replace('.', ',');
    items.push({
      id: `dec-1-${Date.now()}-b`,
      topic: 'decimales',
      level: 1,
      questionLabel: 'Calcula el cociente exacto:',
      promptDisplay: `${divd} : ${dStr}`,
      promptLatex: `${divd.replace(',', '{,}')} : ${dStr.replace(',', '{,}')}`,
      choices: uniqueChoices(`${q}`, [`${q / 10}`, `${q * 10}`, `${q + 2}`]),
      answerValue: `${q}`,
      acceptedAnswers: [`${q}`],
      inputType: 'choice',
      conceptTag: 'decimales_division',
      conceptTitle: 'División con divisor decimal',
      explanationSteps: [
        `Multiplicamos dividendo y divisor por la potencia de 10 necesaria para eliminar decimales del divisor.`,
        `Al dividir un número entre un decimal menor que 1 (como ${dStr}), el resultado aumenta: ${q}.`,
      ],
      keyRule: 'Desplaza la coma en dividendo y divisor el mismo número de posiciones hacia la derecha.',
      commonMistakeHint: 'Dividir entre 0,5 equivale a multiplicar por 2; dividir entre 0,25 equivale a multiplicar por 4.',
    });

    // 3. Redondeo a las centésimas
    const rawDec = pick([
      { txt: '4,376', round: '4,38', trunc: '4,37' },
      { txt: '2,845', round: '2,85', trunc: '2,84' },
      { txt: '7,194', round: '7,19', trunc: '7,18' },
    ]);
    items.push({
      id: `dec-1-${Date.now()}-c`,
      topic: 'decimales',
      level: 1,
      questionLabel: 'Redondea a las centésimas (2 decimales):',
      promptDisplay: `${rawDec.txt}`,
      promptLatex: `${rawDec.txt.replace(',', '{,}')}`,
      choices: uniqueChoices(rawDec.round, [rawDec.trunc, rawDec.txt.slice(0, 3), '4,40']),
      answerValue: rawDec.round,
      acceptedAnswers: [rawDec.round, rawDec.round.replace(',', '.')],
      inputType: 'choice',
      conceptTag: 'decimales_redondeo',
      conceptTitle: 'Redondeo frente a truncamiento',
      explanationSteps: [
        `La cifra de las centésimas es el segundo decimal. Miramos la tercera cifra decimal (milésimas).`,
        `Si las milésimas son ≥ 5 sumamos 1 a las centésimas; si son < 5 las dejamos igual. Resultado: ${rawDec.round}.`,
      ],
      keyRule: 'Redondeo: ≥ 5 sube una unidad; < 5 se mantiene. Truncamiento: siempre corta sin sumar.',
      commonMistakeHint: 'Recuerda que si la cifra siguiente es exactamente 5, también se redondea hacia arriba.',
    });

    // 4. Truncamiento
    items.push({
      id: `dec-1-${Date.now()}-d`,
      topic: 'decimales',
      level: 1,
      questionLabel: 'Trunca a las décimas (1 decimal):',
      promptDisplay: `5,689`,
      promptLatex: `5{,}689`,
      choices: uniqueChoices('5,6', ['5,7', '5,69', '5,68']),
      answerValue: '5,6',
      acceptedAnswers: ['5,6', '5.6'],
      inputType: 'choice',
      conceptTag: 'decimales_truncamiento',
      conceptTitle: 'Truncamiento decimal',
      explanationSteps: [
        `Truncar consiste en eliminar todas las cifras posteriores al orden indicado sin redondear.`,
        `Al truncar 5,689 a las décimas cortamos tras el 6 → 5,6.`,
      ],
      keyRule: 'Al truncar nunca se aumenta la última cifra conservada, aunque la siguiente sea 8 o 9.',
      commonMistakeHint: 'No confundas truncar (cortar) con redondear (aproximar al más cercano).',
    });

    // 5. Multiplicar por 10^-2
    items.push({
      id: `dec-1-${Date.now()}-e`,
      topic: 'decimales',
      level: 1,
      questionLabel: 'Calcula desplazando la coma:',
      promptDisplay: `34,5 : 100`,
      promptLatex: `34{,}5 : 100`,
      choices: uniqueChoices('0,345', ['3,45', '3450', '0,0345']),
      answerValue: '0,345',
      acceptedAnswers: ['0,345', '0.345'],
      inputType: 'text',
      conceptTag: 'decimales_potencias_10',
      conceptTitle: 'División entre potencias de 10',
      explanationSteps: [
        `Dividir entre 100 desplaza la coma decimal 2 lugares hacia la izquierda.`,
        `34,5 → 3,45 → 0,345.`,
      ],
      keyRule: 'Al dividir entre 10ⁿ, la coma avanza n posiciones a la izquierda.',
      commonMistakeHint: 'Añade ceros a la izquierda si se acaban las cifras enteras.',
    });
  } else if (level === 2) {
    // 1. Decimal exacto a fracción irreducible
    const ex = pick([
      { dec: '0,75', frac: '3/4', wrong: '75/10' },
      { dec: '0,35', frac: '7/20', wrong: '35/99' },
      { dec: '1,25', frac: '5/4', wrong: '125/99' },
    ]);
    items.push({
      id: `dec-2-${Date.now()}-a`,
      topic: 'decimales',
      level: 2,
      questionLabel: 'Halla la fracción generatriz irreducible de este decimal exacto:',
      promptDisplay: `${ex.dec}`,
      promptLatex: `${ex.dec.replace(',', '{,}')}`,
      choices: uniqueChoices(ex.frac, [ex.wrong, '1/4', '4/5']),
      answerValue: ex.frac,
      acceptedAnswers: [ex.frac],
      inputType: 'text',
      conceptTag: 'decimales_generatriz_exacto',
      conceptTitle: 'Paso de decimal exacto a fracción',
      explanationSteps: [
        `Como es un decimal exacto con 2 cifras decimales, escribimos el número sin coma partido por 100.`,
        `Simplificamos la fracción dividiendo numerador y denominador por su m.c.d. hasta obtener ${ex.frac}.`,
      ],
      keyRule: 'Decimal exacto: denominador = 1 seguido de tantos ceros como cifras decimales.',
      commonMistakeHint: 'No uses nueves (9 o 99) en el denominador si el decimal no es periódico.',
    });

    // 2. Periódico puro 0,⌢a
    const pp = pick([
      { dec: '0,⌢3 (0,333...)', latex: '0{,}\\widehat{3} = 0{,}333\\ldots', frac: '1/3', wrong: '3/10' },
      { dec: '0,⌢6 (0,666...)', latex: '0{,}\\widehat{6} = 0{,}666\\ldots', frac: '2/3', wrong: '6/10' },
      { dec: '1,⌢2 (1,222...)', latex: '1{,}\\widehat{2} = 1{,}222\\ldots', frac: '11/9', wrong: '12/9' },
    ]);
    items.push({
      id: `dec-2-${Date.now()}-b`,
      topic: 'decimales',
      level: 2,
      questionLabel: 'Calcula la fracción generatriz irreducible:',
      promptDisplay: `${pp.dec}`,
      promptLatex: pp.latex,
      choices: uniqueChoices(pp.frac, [pp.wrong, '1/9', '4/3']),
      answerValue: pp.frac,
      acceptedAnswers: [pp.frac],
      inputType: 'choice',
      conceptTag: 'decimales_generatriz_puro',
      conceptTitle: 'Fracción generatriz de periódico puro',
      explanationSteps: [
        `En un periódico puro, restamos la parte entera al número completo hasta el primer periodo.`,
        `Dividimos entre tantos nueves como cifras tenga el periodo y simplificamos → ${pp.frac}.`,
      ],
      keyRule: 'Numerador = (todo hasta el periodo − parte entera). Denominador = tantos 9 como cifras periódicas.',
      commonMistakeHint: 'En 1,222... no pongas 12/9; recuerda restar la parte entera: (12 − 1)/9 = 11/9.',
    });

    // 3. Error absoluto
    items.push({
      id: `dec-2-${Date.now()}-c`,
      topic: 'decimales',
      level: 2,
      questionLabel: 'Calcula el error absoluto cometido al redondear 2,47 a 2,5:',
      promptDisplay: `Eₐ = |2,47 − 2,5|`,
      promptLatex: `E_a = |2{,}47 - 2{,}5|`,
      choices: uniqueChoices('0,03', ['0,3', '−0,03', '0,07']),
      answerValue: '0,03',
      acceptedAnswers: ['0,03', '0.03'],
      inputType: 'text',
      conceptTag: 'decimales_error_absoluto',
      conceptTitle: 'Error absoluto de una aproximación',
      explanationSteps: [
        `El error absoluto es |valor real − valor aproximado|.`,
        `|2,47 − 2,50| = |−0,03| = 0,03.`,
      ],
      keyRule: 'El error absoluto siempre es positivo (valor absoluto de la diferencia).',
      commonMistakeHint: 'El error absoluto nunca es negativo ni debe confundirse con 0,3.',
    });

    // 4. Tipo de decimal que genera una fracción
    items.push({
      id: `dec-2-${Date.now()}-d`,
      topic: 'decimales',
      level: 2,
      questionLabel: 'Identifica qué tipo de decimal genera la fracción 7/12:',
      promptDisplay: `7/12 = 0,58333...`,
      promptLatex: `\\dfrac{7}{12} = 0{,}58\\widehat{3} = 0{,}58333\\ldots`,
      choices: shuffle(['Periódico mixto', 'Periódico puro', 'Decimal exacto', 'Irracional']),
      answerValue: 'Periódico mixto',
      acceptedAnswers: ['periodico mixto', 'periódico mixto'],
      inputType: 'choice',
      conceptTag: 'decimales_clasificacion',
      conceptTitle: 'Clasificación de decimales en ℚ',
      explanationSteps: [
        `El denominador irreducible es 12 = 2² · 3.`,
        `Como contiene un factor 2 (que produce anteperiodo) y un factor 3 (que produce periodo), es un decimal periódico mixto.`,
      ],
      keyRule: 'Denominador con solo 2 y/o 5 → exacto; sin 2 ni 5 → periódico puro; mezcla → periódico mixto.',
      commonMistakeHint: 'Observa el 58 delante del 3 periódico: al existir anteperiodo, es periódico mixto.',
    });

    // 5. Suma combinada decimal
    items.push({
      id: `dec-2-${Date.now()}-e`,
      topic: 'decimales',
      level: 2,
      questionLabel: 'Resuelve respetando la prioridad:',
      promptDisplay: `2,5 − 0,4 · 1,5`,
      promptLatex: `2{,}5 - 0{,}4 \\cdot 1{,}5`,
      choices: uniqueChoices('1,9', ['3,15', '2,1', '1,5']),
      answerValue: '1,9',
      acceptedAnswers: ['1,9', '1.9'],
      inputType: 'choice',
      conceptTag: 'decimales_producto_exacto',
      conceptTitle: 'Jerarquía con números decimales',
      explanationSteps: [
        `Multiplicamos primero: 0,4 · 1,5 = 0,6.`,
        `Restamos después: 2,5 − 0,6 = 1,9.`,
      ],
      keyRule: 'La prioridad de operaciones es idéntica en enteros, fracciones y decimales.',
      commonMistakeHint: 'Evita calcular (2,5 − 0,4) antes de multiplicar por 1,5.',
    });
  } else {
    // Nivel 3: Periódico mixto + combinadas decimal-fracción
    // 1. 0,1⌢6 = (16-1)/90 = 15/90 = 1/6
    items.push({
      id: `dec-3-${Date.now()}-a`,
      topic: 'decimales',
      level: 3,
      questionLabel: 'Halla la fracción generatriz irreducible del periódico mixto:',
      promptDisplay: `0,1⌢6 (0,1666...)`,
      promptLatex: `0{,}1\\widehat{6} \\quad (0{,}1666\\ldots)`,
      choices: uniqueChoices('1/6', ['16/99', '15/99', '1/5']),
      answerValue: '1/6',
      acceptedAnswers: ['1/6'],
      inputType: 'text',
      conceptTag: 'decimales_generatriz_mixto',
      conceptTitle: 'Fracción generatriz de periódico mixto',
      explanationSteps: [
        `Numerador: número sin coma hasta el primer periodo (16) menos la parte no periódica (1) → 16 − 1 = 15.`,
        `Denominador: un 9 (una cifra periódica: 6) y un 0 (una cifra anteperiódica: 1) → 90.`,
        `Simplificamos 15/90 dividiendo entre 15 → 1/6.`,
      ],
      keyRule: 'Periódico mixto: (todo − no periódico) / (tantos 9 como periodo + tantos 0 como anteperiodo).',
      commonMistakeHint: 'No pongas 99 en el denominador; la cifra 1 no se repite, así que aporta un 0, no un 9.',
    });

    // 2. 1,2⌢3 = (123 - 12)/90 = 111/90 = 37/30
    items.push({
      id: `dec-3-${Date.now()}-b`,
      topic: 'decimales',
      level: 3,
      questionLabel: 'Convierte a fracción irreducible:',
      promptDisplay: `1,2⌢3 (1,2333...)`,
      promptLatex: `1{,}2\\widehat{3} \\quad (1{,}2333\\ldots)`,
      choices: uniqueChoices('37/30', ['122/99', '111/99', '41/33']),
      answerValue: '37/30',
      acceptedAnswers: ['37/30'],
      inputType: 'choice',
      conceptTag: 'decimales_generatriz_mixto',
      conceptTitle: 'Periódico mixto mayor que 1',
      explanationSteps: [
        `Parte hasta el periodo: 123. Parte no periódica (entero + anteperiodo): 12.`,
        `Numerador: 123 − 12 = 111. Denominador: 90.`,
        `Simplificamos entre 3: 111/90 = 37/30.`,
      ],
      keyRule: 'Al restar la parte no periódica debes incluir tanto la parte entera como el anteperiodo.',
      commonMistakeHint: 'Resta 12 (no solo 1) en el numerador.',
    });

    // 3. Combinada mezclando decimal periódico y fracción: 0,⌢3 + 0,5 · 2/3 = 1/3 + 1/3 = 2/3
    items.push({
      id: `dec-3-${Date.now()}-c`,
      topic: 'decimales',
      level: 3,
      questionLabel: 'Opera pasando los decimales a fracción:',
      promptDisplay: `0,⌢3 + 0,5 · (2/3)`,
      promptLatex: `0{,}\\widehat{3} + 0{,}5 \\cdot \\dfrac{2}{3}`,
      choices: uniqueChoices('2/3', ['5/6', '1', '1/2']),
      answerValue: '2/3',
      acceptedAnswers: ['2/3'],
      inputType: 'text',
      conceptTag: 'decimales_combinada_fraccion',
      conceptTitle: 'Operaciones combinadas con decimales periódicos',
      explanationSteps: [
        `Pasamos los decimales a fracción: 0,⌢3 = 1/3 y 0,5 = 1/2.`,
        `Sustituimos: 1/3 + (1/2) · (2/3) = 1/3 + 1/3 = 2/3.`,
      ],
      keyRule: 'Cuando aparezcan decimales periódicos en una operación, conviértelos siempre a fracción antes de operar.',
      commonMistakeHint: 'Si redondeas 0,333... a 0,33 perderás exactitud; usa su fracción generatriz 1/3.',
    });

    // 4. 0,⌢6 : 0,25 = (2/3) : (1/4) = 8/3
    items.push({
      id: `dec-3-${Date.now()}-d`,
      topic: 'decimales',
      level: 3,
      questionLabel: 'Expresa el resultado exacto como fracción:',
      promptDisplay: `0,⌢6 : 0,25`,
      promptLatex: `0{,}\\widehat{6} : 0{,}25`,
      choices: uniqueChoices('8/3', ['1/6', '2/3', '12/5']),
      answerValue: '8/3',
      acceptedAnswers: ['8/3'],
      inputType: 'choice',
      conceptTag: 'decimales_combinada_fraccion',
      conceptTitle: 'División de periódico puro entre exacto',
      explanationSteps: [
        `0,⌢6 = 6/9 = 2/3 y 0,25 = 1/4.`,
        `Dividimos las fracciones: (2/3) : (1/4) = 8/3.`,
      ],
      keyRule: 'Expresar todos los términos como fracciones permite operar de forma exacta sin errores de redondeo.',
      commonMistakeHint: 'No multipliques 2/3 por 1/4; al dividir se invierte 1/4 → 4/1.',
    });

    // 5. Error relativo básico / precisión
    items.push({
      id: `dec-3-${Date.now()}-e`,
      topic: 'decimales',
      level: 3,
      questionLabel: '¿Cuál es el error relativo al aproximar 2,00 por 1,96?',
      promptDisplay: `Eᵣ = |2,00 − 1,96| / 2,00`,
      promptLatex: `E_r = \\dfrac{|2{,}00 - 1{,}96|}{2{,}00}`,
      choices: uniqueChoices('0,02', ['0,04', '0,2', '0,01']),
      answerValue: '0,02',
      acceptedAnswers: ['0,02', '0.02', '2%'],
      inputType: 'choice',
      conceptTag: 'decimales_error_absoluto',
      conceptTitle: 'Error relativo como medida de precisión',
      explanationSteps: [
        `Calculamos primero el error absoluto: |2,00 − 1,96| = 0,04.`,
        `Dividimos entre el valor exacto: 0,04 / 2,00 = 0,02 (equivale a un 2 %).`,
      ],
      keyRule: 'Error relativo = Error absoluto / |Valor exacto|.',
      commonMistakeHint: 'No te detengas en el error absoluto (0,04); divídelo por el valor real (2,00).',
    });
  }

  return shuffle(items).slice(0, 5);
}

function genPotencias(level: DifficultyLevel): Exercise[] {
  const items: Exercise[] = [];

  if (level === 1) {
    // 1. Producto igual base
    const b = pick([2, 3, 5]);
    const e1 = randInt(2, 5);
    const e2 = randInt(2, 4);
    items.push({
      id: `pot-1-${Date.now()}-a`,
      topic: 'potencias',
      level: 1,
      questionLabel: 'Reduce a una única potencia:',
      promptDisplay: `${b}^${e1} · ${b}^${e2}`,
      promptLatex: `${b}^{${e1}} \\cdot ${b}^{${e2}}`,
      choices: uniqueChoices(`${b}^${e1 + e2}`, [`${b}^${e1 * e2}`, `${b * b}^${e1 + e2}`, `${b}^${Math.abs(e1 - e2)}`]),
      answerValue: `${b}^${e1 + e2}`,
      acceptedAnswers: [`${b}^${e1 + e2}`],
      inputType: 'choice',
      conceptTag: 'potencias_producto_igual_base',
      conceptTitle: 'Producto de potencias de igual base',
      explanationSteps: [
        `Como la base (${b}) es la misma, dejamos la base igual y sumamos los exponentes.`,
        `${b}^${e1} · ${b}^${e2} = ${b}^(${e1}+${e2}) = ${b}^${e1 + e2}.`,
      ],
      keyRule: 'aᵐ · aⁿ = aᵐ⁺ⁿ (la base NO se multiplica consigo misma).',
      commonMistakeHint: 'No multipliques los exponentes ni multipliques las bases (2·2=4).',
    });

    // 2. Cociente igual base
    const base2 = pick([3, 5, 7]);
    const hi = randInt(6, 9);
    const lo = randInt(2, 4);
    items.push({
      id: `pot-1-${Date.now()}-b`,
      topic: 'potencias',
      level: 1,
      questionLabel: 'Simplifica a una única potencia:',
      promptDisplay: `${base2}^${hi} : ${base2}^${lo}`,
      promptLatex: `${base2}^{${hi}} : ${base2}^{${lo}}`,
      choices: uniqueChoices(`${base2}^${hi - lo}`, [`${base2}^${hi + lo}`, `${base2}^${Math.floor(hi / lo)}`, `1^${hi - lo}`]),
      answerValue: `${base2}^${hi - lo}`,
      acceptedAnswers: [`${base2}^${hi - lo}`],
      inputType: 'choice',
      conceptTag: 'potencias_cociente_igual_base',
      conceptTitle: 'Cociente de potencias de igual base',
      explanationSteps: [
        `Al dividir potencias de igual base (${base2}), se conserva la base y se restan los exponentes.`,
        `${base2}^${hi} : ${base2}^${lo} = ${base2}^(${hi}−${lo}) = ${base2}^${hi - lo}.`,
      ],
      keyRule: 'aᵐ : aⁿ = aᵐ⁻ⁿ.',
      commonMistakeHint: 'Resta los exponentes; no dividas los exponentes entre sí.',
    });

    // 3. Potencia de potencia
    const b3 = pick([2, 3]);
    const p1 = randInt(2, 4);
    const p2 = randInt(2, 3);
    items.push({
      id: `pot-1-${Date.now()}-c`,
      topic: 'potencias',
      level: 1,
      questionLabel: 'Expresa como una sola potencia:',
      promptDisplay: `(${b3}^${p1})^${p2}`,
      promptLatex: `\\left(${b3}^{${p1}}\\right)^{${p2}}`,
      choices: uniqueChoices(`${b3}^${p1 * p2}`, [`${b3}^${p1 + p2}`, `${b3 * p2}^${p1}`, `${b3}^${Math.pow(p1, p2)}`]),
      answerValue: `${b3}^${p1 * p2}`,
      acceptedAnswers: [`${b3}^${p1 * p2}`],
      inputType: 'choice',
      conceptTag: 'potencias_de_potencia',
      conceptTitle: 'Potencia de otra potencia',
      explanationSteps: [
        `Para elevar una potencia a otro exponente, se deja la misma base y se multiplican los exponentes.`,
        `(${b3}^${p1})^${p2} = ${b3}^(${p1}·${p2}) = ${b3}^${p1 * p2}.`,
      ],
      keyRule: '(aᵐ)ⁿ = aᵐ·ⁿ.',
      commonMistakeHint: 'Aquí los exponentes se multiplican, no se suman.',
    });

    // 4. Exponente cero
    const b4 = pick([-7, -5, 9, 12]);
    items.push({
      id: `pot-1-${Date.now()}-d`,
      topic: 'potencias',
      level: 1,
      questionLabel: 'Calcula el valor numérico:',
      promptDisplay: `(${b4})⁰ + 2³`,
      promptLatex: `(${b4})^{0} + 2^{3}`,
      choices: uniqueChoices('9', ['8', '7', `${b4 + 8}`]),
      answerValue: '9',
      acceptedAnswers: ['9'],
      inputType: 'text',
      conceptTag: 'potencias_exponente_cero',
      conceptTitle: 'Potencia de exponente cero',
      explanationSteps: [
        `Cualquier número distinto de cero elevado a 0 vale 1: (${b4})⁰ = 1.`,
        `2³ = 8, por tanto 1 + 8 = 9.`,
      ],
      keyRule: 'a⁰ = 1 siempre que a ≠ 0.',
      commonMistakeHint: 'Un número elevado a 0 nunca da 0; siempre da 1.',
    });

    // 5. Producto con exponente 1 implícito
    const b5 = pick([2, 3, 5]);
    const e5 = randInt(3, 6);
    items.push({
      id: `pot-1-${Date.now()}-e`,
      topic: 'potencias',
      level: 1,
      questionLabel: 'Reduce a una única potencia:',
      promptDisplay: `${b5}^${e5} · ${b5} · ${b5}^2`,
      promptLatex: `${b5}^{${e5}} \\cdot ${b5} \\cdot ${b5}^{2}`,
      choices: uniqueChoices(`${b5}^${e5 + 3}`, [`${b5}^${e5 + 2}`, `${b5}^${e5 * 2}`, `${b5}^${e5 + 1}`]),
      answerValue: `${b5}^${e5 + 3}`,
      acceptedAnswers: [`${b5}^${e5 + 3}`],
      inputType: 'choice',
      conceptTag: 'potencias_producto_igual_base',
      conceptTitle: 'Exponente 1 implícito',
      explanationSteps: [
        `El factor central ${b5} tiene exponente 1 implícito (${b5} = ${b5}¹).`,
        `Sumamos todos los exponentes: ${e5} + 1 + 2 = ${e5 + 3} → ${b5}^${e5 + 3}.`,
      ],
      keyRule: 'Cuando un factor no muestra exponente, su exponente es 1 (no 0).',
      commonMistakeHint: 'No olvides contar el exponente 1 del término central.',
    });
  } else if (level === 2) {
    // 1. Exponente negativo entero: 2^-3 = 1/8
    const negPair = pick([
      { expr: '2⁻³', latex: '2^{-3}', ans: '1/8', wrong: '−8' },
      { expr: '3⁻²', latex: '3^{-2}', ans: '1/9', wrong: '−9' },
      { expr: '5⁻²', latex: '5^{-2}', ans: '1/25', wrong: '−10' },
    ]);
    items.push({
      id: `pot-2-${Date.now()}-a`,
      topic: 'potencias',
      level: 2,
      questionLabel: 'Expresa como fracción:',
      promptDisplay: `${negPair.expr}`,
      promptLatex: negPair.latex,
      choices: uniqueChoices(negPair.ans, [negPair.wrong, `−${negPair.ans}`, '0']),
      answerValue: negPair.ans,
      acceptedAnswers: [negPair.ans],
      inputType: 'text',
      conceptTag: 'potencias_exponente_negativo',
      conceptTitle: 'Significado del exponente negativo',
      explanationSteps: [
        `Un exponente negativo indica el inverso de la potencia con exponente positivo: a⁻ⁿ = 1 / aⁿ.`,
        `Calculamos la potencia en el denominador y obtenemos ${negPair.ans}.`,
      ],
      keyRule: 'a⁻ⁿ = 1 / aⁿ. El signo negativo del exponente invierte la base, NO vuelve negativo el resultado.',
      commonMistakeHint: `Error frecuente: pensar que ${negPair.expr} equivale a un número negativo (${negPair.wrong}).`,
    });

    // 2. Fracción con exponente negativo: (2/3)^-2 = 9/4
    const fNeg = pick([
      { expr: '(2/3)⁻²', latex: '\\left(\\dfrac{2}{3}\\right)^{-2}', ans: '9/4', wrong: '−4/9' },
      { expr: '(3/5)⁻²', latex: '\\left(\\dfrac{3}{5}\\right)^{-2}', ans: '25/9', wrong: '9/25' },
      { expr: '(1/4)⁻²', latex: '\\left(\\dfrac{1}{4}\\right)^{-2}', ans: '16', wrong: '1/16' },
    ]);
    items.push({
      id: `pot-2-${Date.now()}-b`,
      topic: 'potencias',
      level: 2,
      questionLabel: 'Calcula el valor exacto:',
      promptDisplay: `${fNeg.expr}`,
      promptLatex: fNeg.latex,
      choices: uniqueChoices(fNeg.ans, [fNeg.wrong, '−9/4', '4/9']),
      answerValue: fNeg.ans,
      acceptedAnswers: [fNeg.ans],
      inputType: 'choice',
      conceptTag: 'potencias_fraccion_exponente_negativo',
      conceptTitle: 'Fracción elevada a exponente negativo',
      explanationSteps: [
        `Invertimos la fracción para volver positivo el exponente: (a/b)⁻ⁿ = (b/a)ⁿ.`,
        `Elevamos numerador y denominador al cuadrado: ${fNeg.ans}.`,
      ],
      keyRule: '(a/b)⁻ⁿ = (b/a)ⁿ.',
      commonMistakeHint: 'Primero da la vuelta a la fracción y luego eleva al exponente positivo.',
    });

    // 3. Cociente con exponentes negativos: 2^3 : 2^-2 = 2^5
    items.push({
      id: `pot-2-${Date.now()}-c`,
      topic: 'potencias',
      level: 2,
      questionLabel: 'Reduce a una única potencia de exponente positivo:',
      promptDisplay: `2³ : 2⁻²`,
      promptLatex: `2^{3} : 2^{-2}`,
      choices: uniqueChoices('2^5', ['2^1', '2^-1', '2^-6']),
      answerValue: '2^5',
      acceptedAnswers: ['2^5'],
      inputType: 'choice',
      conceptTag: 'potencias_cociente_negativos',
      conceptTitle: 'Resta de exponentes negativos al dividir',
      explanationSteps: [
        `Al dividir potencias de igual base se restan los exponentes: 3 − (−2).`,
        `3 − (−2) = 3 + 2 = 5, por tanto el resultado es 2⁵.`,
      ],
      keyRule: 'aᵐ : a⁻ⁿ = aᵐ⁻⁽⁻ⁿ⁾ = aᵐ⁺ⁿ.',
      commonMistakeHint: 'No hagas 3 − 2 = 1; al restar −2 los dos signos menos suman.',
    });

    // 4. Signo de base negativa vs sin paréntesis
    items.push({
      id: `pot-2-${Date.now()}-d`,
      topic: 'potencias',
      level: 2,
      questionLabel: 'Calcula el valor numérico:',
      promptDisplay: `(−4)² − 4²`,
      promptLatex: `(-4)^{2} - 4^{2}`,
      choices: uniqueChoices('0', ['32', '−32', '16']),
      answerValue: '0',
      acceptedAnswers: ['0'],
      inputType: 'text',
      conceptTag: 'potencias_signo_base',
      conceptTitle: 'Diferencia entre (−a)² y −a²',
      explanationSteps: [
        `(−4)² = (−4)·(−4) = +16.`,
        `4² = 16, y con el signo menos delante es −16.`,
        `16 − 16 = 0.`,
      ],
      keyRule: '(−a)² es positivo; −a² es negativo.',
      commonMistakeHint: 'Comprueba siempre si el signo menos queda protegido por el paréntesis.',
    });

    // 5. Potencia de producto
    items.push({
      id: `pot-2-${Date.now()}-e`,
      topic: 'potencias',
      level: 2,
      questionLabel: 'Simplifica usando potencias de igual exponente:',
      promptDisplay: `6³ : 2³`,
      promptLatex: `6^{3} : 2^{3}`,
      choices: uniqueChoices('3^3', ['3^0', '4^3', '12^3']),
      answerValue: '3^3',
      acceptedAnswers: ['3^3'],
      inputType: 'choice',
      conceptTag: 'potencias_mismo_exponente',
      conceptTitle: 'Cociente de potencias con el mismo exponente',
      explanationSteps: [
        `Cuando dos potencias tienen el mismo exponente, dividimos las bases y conservamos el exponente.`,
        `6³ : 2³ = (6 : 2)³ = 3³.`,
      ],
      keyRule: 'aⁿ : bⁿ = (a : b)ⁿ.',
      commonMistakeHint: 'No restes los exponentes porque las bases (6 y 2) son distintas.',
    });
  } else {
    // Nivel 3: Factorización de bases + notación científica
    // 1. (2^3 · 4^-1) : 2^-2 = (2^3 · 2^-2) : 2^-2 = 2^1 : 2^-2 = 2^3 = 8
    items.push({
      id: `pot-3-${Date.now()}-a`,
      topic: 'potencias',
      level: 3,
      questionLabel: 'Factoriza las bases y calcula el valor exacto:',
      promptDisplay: `(2³ · 4⁻¹) : 2⁻²`,
      promptLatex: `\\left(2^{3} \\cdot 4^{-1}\\right) : 2^{-2}`,
      choices: uniqueChoices('8', ['2', '4', '1/8']),
      answerValue: '8',
      acceptedAnswers: ['8'],
      inputType: 'text',
      conceptTag: 'potencias_factorizar_bases',
      conceptTitle: 'Descomposición en base prima común',
      explanationSteps: [
        `Expresamos 4 como potencia de 2: 4⁻¹ = (2²)⁻¹ = 2⁻².`,
        `Numerador: 2³ · 2⁻² = 2¹.`,
        `División final: 2¹ : 2⁻² = 2¹⁻⁽⁻²⁾ = 2³ = 8.`,
      ],
      keyRule: 'Si las bases son compuestas (4, 8, 9, 27...), descomponlas primero en factores primos.',
      commonMistakeHint: 'No operes 2³ · 4⁻¹ multiplicando bases antes de convertir 4 en 2².',
    });

    // 2. (3^4 · 9^-2) / 3^-1 = (3^4 · 3^-4) / 3^-1 = 1 / 3^-1 = 3
    items.push({
      id: `pot-3-${Date.now()}-b`,
      topic: 'potencias',
      level: 3,
      questionLabel: 'Simplifica descomponiendo en base 3:',
      promptDisplay: `(3⁴ · 9⁻²) : 3⁻¹`,
      promptLatex: `\\left(3^{4} \\cdot 9^{-2}\\right) : 3^{-1}`,
      choices: uniqueChoices('3', ['1/3', '9', '1']),
      answerValue: '3',
      acceptedAnswers: ['3'],
      inputType: 'choice',
      conceptTag: 'potencias_factorizar_bases',
      conceptTitle: 'Reducción a base prima 3',
      explanationSteps: [
        `9⁻² = (3²)⁻² = 3⁻⁴.`,
        `Multiplicamos en el numerador: 3⁴ · 3⁻⁴ = 3⁰ = 1.`,
        `Dividimos: 3⁰ : 3⁻¹ = 3⁰⁻⁽⁻¹⁾ = 3¹ = 3.`,
      ],
      keyRule: 'Todo número elevado a 0 vale 1, y 1 : a⁻¹ = a.',
      commonMistakeHint: 'Atento al cambio de signo al dividir entre 3⁻¹.',
    });

    // 3. Notación científica: escritura
    items.push({
      id: `pot-3-${Date.now()}-c`,
      topic: 'potencias',
      level: 3,
      questionLabel: 'Escribe en notación científica correcta:',
      promptDisplay: `0,00045`,
      promptLatex: `0{,}00045`,
      choices: uniqueChoices('4,5 · 10⁻⁴', ['45 · 10⁻⁵', '4,5 · 10⁴', '0,45 · 10⁻³']),
      answerValue: '4,5 · 10⁻⁴',
      acceptedAnswers: ['4,5 · 10⁻⁴', '4.5*10^-4'],
      inputType: 'choice',
      conceptTag: 'potencias_notacion_cientifica',
      conceptTitle: 'Notación científica estándar',
      explanationSteps: [
        `La mantisa debe cumplir 1 ≤ k < 10, por lo que colocamos la coma tras el 4: 4,5.`,
        `Desde 0,00045 hasta 4,5 la coma se ha movido 4 lugares hacia la derecha; como el número original es menor que 1, el exponente es negativo: 10⁻⁴.`,
      ],
      keyRule: 'Notación científica: a · 10ⁿ con 1 ≤ |a| < 10. Números < 1 llevan exponente negativo.',
      commonMistakeHint: '45 · 10⁻⁵ tiene el mismo valor pero NO está en notación científica porque 45 ≥ 10.',
    });

    // 4. Producto en notación científica
    items.push({
      id: `pot-3-${Date.now()}-d`,
      topic: 'potencias',
      level: 3,
      questionLabel: 'Multiplica y ajusta a notación científica:',
      promptDisplay: `(4 · 10⁵) · (3 · 10⁻²)`,
      promptLatex: `\\left(4 \\cdot 10^{5}\\right) \\cdot \\left(3 \\cdot 10^{-2}\\right)`,
      choices: uniqueChoices('1,2 · 10⁴', ['12 · 10³', '1,2 · 10²', '1,2 · 10⁻⁷']),
      answerValue: '1,2 · 10⁴',
      acceptedAnswers: ['1,2 · 10⁴'],
      inputType: 'choice',
      conceptTag: 'potencias_operaciones_cientifica',
      conceptTitle: 'Operaciones en notación científica',
      explanationSteps: [
        `Multiplicamos las mantisas: 4 · 3 = 12.`,
        `Sumamos exponentes de 10: 10⁵ · 10⁻² = 10³ → 12 · 10³.`,
        `Ajustamos 12 = 1,2 · 10¹ → 1,2 · 10¹ · 10³ = 1,2 · 10⁴.`,
      ],
      keyRule: 'Si la mantisa resultante es ≥ 10, desplaza la coma a la izquierda y suma 1 al exponente.',
      commonMistakeHint: 'No dejes 12 · 10³ sin ajustar ni restes 1 al exponente en lugar de sumar 1.',
    });

    // 5. Fracción combinada con potencias
    items.push({
      id: `pot-3-${Date.now()}-e`,
      topic: 'potencias',
      level: 3,
      questionLabel: 'Calcula el valor simplificado:',
      promptDisplay: `(2⁻² + 2⁻¹)`,
      promptLatex: `2^{-2} + 2^{-1}`,
      choices: uniqueChoices('3/4', ['2^-3', '1/6', '−3/4']),
      answerValue: '3/4',
      acceptedAnswers: ['3/4', '0,75', '0.75'],
      inputType: 'text',
      conceptTag: 'potencias_suma_negativos',
      conceptTitle: 'Suma de potencias de exponente negativo',
      explanationSteps: [
        `No existe regla de sumar exponentes cuando hay una suma (+) entre potencias.`,
        `Convertimos cada potencia a fracción: 2⁻² = 1/4 y 2⁻¹ = 1/2.`,
        `Sumamos: 1/4 + 1/2 = 1/4 + 2/4 = 3/4.`,
      ],
      keyRule: 'Las leyes de exponentes solo aplican a productos y cocientes, NUNCA a sumas o restas.',
      commonMistakeHint: 'Error clásico: sumar exponentes (−2 + −1 = −3) cuando las potencias se están sumando.',
    });
  }

  return shuffle(items).slice(0, 5);
}

function genRaices(level: DifficultyLevel): Exercise[] {
  const items: Exercise[] = [];

  if (level === 1) {
    // 1. Raíz cuadrada exacta
    const sq = pick([11, 12, 13, 14, 15]);
    items.push({
      id: `rai-1-${Date.now()}-a`,
      topic: 'raices',
      level: 1,
      questionLabel: 'Calcula la raíz cuadrada principal (positiva):',
      promptDisplay: `√${sq * sq}`,
      promptLatex: `\\sqrt{${sq * sq}}`,
      choices: uniqueChoices(`${sq}`, [`${sq - 1}`, `${sq + 2}`, `${Math.floor(sq * sq / 2)}`]),
      answerValue: `${sq}`,
      acceptedAnswers: [`${sq}`],
      inputType: 'text',
      conceptTag: 'raices_cuadradas_exactas',
      conceptTitle: 'Cuadrados perfectos habituales',
      explanationSteps: [
        `Buscamos un número positivo cuyo cuadrado sea ${sq * sq}.`,
        `Como ${sq} · ${sq} = ${sq * sq}, entonces √${sq * sq} = ${sq}.`,
      ],
      keyRule: '√a = b significa que b² = a (con b ≥ 0).',
      commonMistakeHint: 'La raíz cuadrada no consiste en dividir el número entre 2.',
    });

    // 2. Raíz cúbica negativa
    const cb = pick([-4, -3, -2]);
    items.push({
      id: `rai-1-${Date.now()}-b`,
      topic: 'raices',
      level: 1,
      questionLabel: 'Calcula la raíz cúbica:',
      promptDisplay: `∛(${cb * cb * cb})`,
      promptLatex: `\\sqrt[3]{${cb * cb * cb}}`,
      choices: uniqueChoices(`${cb}`, [`${Math.abs(cb)}`, 'No existe en ℝ', `${cb * 3}`]),
      answerValue: `${cb}`,
      acceptedAnswers: [`${cb}`],
      inputType: 'choice',
      conceptTag: 'raices_indice_impar',
      conceptTitle: 'Raíces de índice impar y radicando negativo',
      explanationSteps: [
        `Las raíces de índice impar (como 3) SÍ existen para números negativos.`,
        `Comprobamos: (${cb})³ = (${cb})·(${cb})·(${cb}) = ${cb * cb * cb}.`,
      ],
      keyRule: 'Índice par de negativo = no existe en ℝ. Índice impar de negativo = resultado negativo.',
      commonMistakeHint: 'No digas "no existe"; la restricción de radicando negativo solo afecta a índices pares (√).',
    });

    // 3. Relación potencia-raíz
    const b3 = pick([2, 3, 5]);
    items.push({
      id: `rai-1-${Date.now()}-c`,
      topic: 'raices',
      level: 1,
      questionLabel: 'Simplifica el radical:',
      promptDisplay: `√(${b3}⁴)`,
      promptLatex: `\\sqrt{${b3}^{4}}`,
      choices: uniqueChoices(`${b3 * b3}`, [`${b3}`, `${b3 * 4}`, `${Math.pow(b3, 4)}`]),
      answerValue: `${b3 * b3}`,
      acceptedAnswers: [`${b3 * b3}`],
      inputType: 'text',
      conceptTag: 'raices_exponente_fraccionario',
      conceptTitle: 'División de exponente entre el índice',
      explanationSteps: [
        `Pasamos a exponente fraccionario: √(${b3}⁴) = ${b3}^(4/2) = ${b3}².`,
        `Calculamos ${b3}² = ${b3 * b3}.`,
      ],
      keyRule: 'ⁿ√(aᵐ) = a^(m/n). En una raíz cuadrada el índice es 2.',
      commonMistakeHint: 'Divide el exponente 4 entre el índice 2, no restes 4 − 2.',
    });

    // 4. Raíz de fracción
    const rf: [number, number] = pick([
      [9, 16],
      [25, 49],
      [4, 81],
    ]);
    const ans4 = `${Math.sqrt(rf[0])}/${Math.sqrt(rf[1])}`;
    items.push({
      id: `rai-1-${Date.now()}-d`,
      topic: 'raices',
      level: 1,
      questionLabel: 'Calcula la raíz exacta de la fracción:',
      promptDisplay: `√(${rf[0]}/${rf[1]})`,
      promptLatex: `\\sqrt{\\dfrac{${rf[0]}}{${rf[1]}}}`,
      choices: uniqueChoices(ans4, [`${rf[0]}/${Math.sqrt(rf[1])}`, `${Math.sqrt(rf[0])}/${rf[1]}`, '1/2']),
      answerValue: ans4,
      acceptedAnswers: [ans4],
      inputType: 'choice',
      conceptTag: 'raices_fracciones',
      conceptTitle: 'Raíz de un cociente',
      explanationSteps: [
        `La raíz de una fracción es la raíz del numerador dividida entre la raíz del denominador.`,
        `√${rf[0]} = ${Math.sqrt(rf[0])} y √${rf[1]} = ${Math.sqrt(rf[1])} → ${ans4}.`,
      ],
      keyRule: '√(a/b) = √a / √b.',
      commonMistakeHint: 'Calcula la raíz arriba Y abajo, no solo en uno de los dos términos.',
    });

    // 5. Comparación de raíces y enteros
    items.push({
      id: `rai-1-${Date.now()}-e`,
      topic: 'raices',
      level: 1,
      questionLabel: '¿Entre qué dos enteros consecutivos está √30?',
      promptDisplay: `√30`,
      promptLatex: `\\sqrt{30}`,
      choices: shuffle(['Entre 5 y 6', 'Entre 4 y 5', 'Entre 6 y 7', 'Entre 14 y 16']),
      answerValue: 'Entre 5 y 6',
      acceptedAnswers: ['entre 5 y 6'],
      inputType: 'choice',
      conceptTag: 'raices_acotacion',
      conceptTitle: 'Acotación de raíces no exactas',
      explanationSteps: [
        `Buscamos los cuadrados perfectos más cercanos a 30: 5² = 25 y 6² = 36.`,
        `Como 25 < 30 < 36, se cumple que 5 < √30 < 6.`,
      ],
      keyRule: 'Para acotar √n, busca los dos cuadrados perfectos inmediatamente menor y mayor que n.',
      commonMistakeHint: 'Compara 30 con cuadrados (25 y 36), no con mitades.',
    });
  } else if (level === 2) {
    // 1. Extracción de factores
    const ext = pick([
      { rad: 12, ans: '2√3', out: 2, inside: 3, wrong: '3√2' },
      { rad: 50, ans: '5√2', out: 5, inside: 2, wrong: '2√5' },
      { rad: 72, ans: '6√2', out: 6, inside: 2, wrong: '2√6' },
      { rad: 45, ans: '3√5', out: 3, inside: 5, wrong: '5√3' },
    ]);
    items.push({
      id: `rai-2-${Date.now()}-a`,
      topic: 'raices',
      level: 2,
      questionLabel: 'Extrae todos los factores posibles del radical:',
      promptDisplay: `√${ext.rad}`,
      promptLatex: `\\sqrt{${ext.rad}}`,
      choices: uniqueChoices(ext.ans, [ext.wrong, `${ext.out * ext.out}√${ext.inside}`, `√${ext.inside}`]),
      answerValue: ext.ans,
      acceptedAnswers: [ext.ans, `${ext.out}sqrt(${ext.inside})`, `${ext.out}*sqrt(${ext.inside})`],
      inputType: 'choice',
      conceptTag: 'raices_extraccion_factores',
      conceptTitle: 'Extracción de factores fuera del radical',
      explanationSteps: [
        `Descomponemos ${ext.rad} buscando el mayor cuadrado perfecto que lo divida: ${ext.rad} = ${ext.out * ext.out} · ${ext.inside}.`,
        `Aplicamos √(a²·b) = a√b: √(${ext.out}² · ${ext.inside}) = ${ext.ans}.`,
      ],
      keyRule: '√(a² · b) = a√b. El factor que sale pierde el exponente 2.',
      commonMistakeHint: `Ten cuidado de no intercambiar el número que sale (${ext.out}) con el que queda dentro (${ext.inside}).`,
    });

    // 2. Suma y resta de radicales semejantes
    const c1 = randInt(3, 6);
    const c2 = randInt(2, 5);
    const baseR = pick([2, 3, 5]);
    const coeff = c1 + c2 - 1;
    items.push({
      id: `rai-2-${Date.now()}-b`,
      topic: 'raices',
      level: 2,
      questionLabel: 'Opera los radicales semejantes:',
      promptDisplay: `${c1}√${baseR} + ${c2}√${baseR} − √${baseR}`,
      promptLatex: `${c1}\\sqrt{${baseR}} + ${c2}\\sqrt{${baseR}} - \\sqrt{${baseR}}`,
      choices: uniqueChoices(`${coeff}√${baseR}`, [
        `${c1 + c2}√${baseR}`,
        `${coeff}√${baseR * 3}`,
        `${coeff}`,
      ]),
      answerValue: `${coeff}√${baseR}`,
      acceptedAnswers: [`${coeff}√${baseR}`, `${coeff}sqrt(${baseR})`],
      inputType: 'choice',
      conceptTag: 'raices_suma_semejantes',
      conceptTitle: 'Suma y resta de radicales semejantes',
      explanationSteps: [
        `Todos los términos contienen √${baseR}. El último término −√${baseR} equivale a −1√${baseR}.`,
        `Operamos los coeficientes: (${c1} + ${c2} − 1)√${baseR} = ${coeff}√${baseR}.`,
      ],
      keyRule: 'Al sumar radicales semejantes se operan los coeficientes y la raíz queda exactamente igual.',
      commonMistakeHint: 'No olvides el coeficiente implícito 1 en −√a ni sumes los radicandos entre sí.',
    });

    // 3. Introducir un factor dentro del radical
    const intro = pick([
      { expr: '3√2', latex: '3\\sqrt{2}', ans: '√18', wrong: '√6' },
      { expr: '2√5', latex: '2\\sqrt{5}', ans: '√20', wrong: '√10' },
      { expr: '4√3', latex: '4\\sqrt{3}', ans: '√48', wrong: '√12' },
    ]);
    items.push({
      id: `rai-2-${Date.now()}-c`,
      topic: 'raices',
      level: 2,
      questionLabel: 'Introduce el factor exterior dentro de la raíz:',
      promptDisplay: `${intro.expr}`,
      promptLatex: intro.latex,
      choices: uniqueChoices(intro.ans, [intro.wrong, '√24', '√36']),
      answerValue: intro.ans,
      acceptedAnswers: [intro.ans],
      inputType: 'choice',
      conceptTag: 'raices_introducir_factores',
      conceptTitle: 'Introducción de factores en un radical',
      explanationSteps: [
        `Para meter un número dentro de una raíz cuadrada hay que elevarlo al cuadrado.`,
        `Multiplicamos ese cuadrado por el radicando interior → ${intro.ans}.`,
      ],
      keyRule: 'a√b = √(a² · b).',
      commonMistakeHint: `No multipliques directamente sin elevar al cuadrado (por eso no da ${intro.wrong}).`,
    });

    // 4. Trampa clásica √(a+b) vs √a + √b
    items.push({
      id: `rai-2-${Date.now()}-d`,
      topic: 'raices',
      level: 2,
      questionLabel: 'Calcula el valor exacto (sin caer en falsas propiedades):',
      promptDisplay: `√(9 + 16)`,
      promptLatex: `\\sqrt{9 + 16}`,
      choices: uniqueChoices('5', ['7', '25', '12']),
      answerValue: '5',
      acceptedAnswers: ['5'],
      inputType: 'text',
      conceptTag: 'raices_no_distributiva_suma',
      conceptTitle: 'La raíz NO se reparte en la suma',
      explanationSteps: [
        `Primero debemos sumar lo que hay dentro de la raíz: 9 + 16 = 25.`,
        `Después calculamos √25 = 5.`,
        `Observa que √9 + √16 = 3 + 4 = 7 ≠ 5.`,
      ],
      keyRule: '√(a + b) ≠ √a + √b. Opera el radicando antes de calcular la raíz.',
      commonMistakeHint: 'Nunca separes la raíz de una suma en suma de raíces.',
    });

    // 5. Producto sencillo de raíces iguales
    const pVal = pick([3, 5, 7]);
    items.push({
      id: `rai-2-${Date.now()}-e`,
      topic: 'raices',
      level: 2,
      questionLabel: 'Simplifica el producto:',
      promptDisplay: `(2√${pVal}) · (3√${pVal})`,
      promptLatex: `\\left(2\\sqrt{${pVal}}\\right) \\cdot \\left(3\\sqrt{${pVal}}\\right)`,
      choices: uniqueChoices(`${6 * pVal}`, [`6√${pVal}`, `5√${pVal}`, `${5 * pVal}`]),
      answerValue: `${6 * pVal}`,
      acceptedAnswers: [`${6 * pVal}`],
      inputType: 'text',
      conceptTag: 'raices_producto',
      conceptTitle: 'Producto con raíces cuadradas',
      explanationSteps: [
        `Multiplicamos los coeficientes: 2 · 3 = 6.`,
        `Multiplicamos las raíces: √${pVal} · √${pVal} = (√${pVal})² = ${pVal}.`,
        `Resultado final: 6 · ${pVal} = ${6 * pVal}.`,
      ],
      keyRule: '(√a)² = a para cualquier a ≥ 0.',
      commonMistakeHint: 'Al multiplicar √a por √a la raíz desaparece.',
    });
  } else {
    // Nivel 3: Suma simplificando + producto + racionalización
    // 1. √12 + √27 = 2√3 + 3√3 = 5√3
    const sumSimp = pick([
      { expr: '√12 + √27', latex: '\\sqrt{12} + \\sqrt{27}', ans: '5√3', wrong: '√39', steps: ['√12 = √(4·3) = 2√3', '√27 = √(9·3) = 3√3', '2√3 + 3√3 = 5√3'] },
      { expr: '√18 − √8', latex: '\\sqrt{18} - \\sqrt{8}', ans: '√2', wrong: '√10', steps: ['√18 = √(9·2) = 3√2', '√8 = √(4·2) = 2√2', '3√2 − 2√2 = 1√2 = √2'] },
      { expr: '√20 + √45', latex: '\\sqrt{20} + \\sqrt{45}', ans: '5√5', wrong: '√65', steps: ['√20 = √(4·5) = 2√5', '√45 = √(9·5) = 3√5', '2√5 + 3√5 = 5√5'] },
    ]);
    items.push({
      id: `rai-3-${Date.now()}-a`,
      topic: 'raices',
      level: 3,
      questionLabel: 'Simplifica extrayendo factores antes de operar:',
      promptDisplay: `${sumSimp.expr}`,
      promptLatex: sumSimp.latex,
      choices: uniqueChoices(sumSimp.ans, [sumSimp.wrong, '6√3', '2√2']),
      answerValue: sumSimp.ans,
      acceptedAnswers: [sumSimp.ans],
      inputType: 'choice',
      conceptTag: 'raices_extraccion_suma',
      conceptTitle: 'Suma de radicales tras extraer factores',
      explanationSteps: sumSimp.steps,
      keyRule: 'Aunque parezcan radicandos distintos, extrae factores primero para descubrir radicales semejantes.',
      commonMistakeHint: `No sumes ni restes los radicandos directamente (${sumSimp.wrong} es falso).`,
    });

    // 2. Producto y extracción: √6 · √15 = √90 = 3√10
    items.push({
      id: `rai-3-${Date.now()}-b`,
      topic: 'raices',
      level: 3,
      questionLabel: 'Multiplica y extrae factores del resultado:',
      promptDisplay: `√6 · √15`,
      promptLatex: `\\sqrt{6} \\cdot \\sqrt{15}`,
      choices: uniqueChoices('3√10', ['√21', '10√3', '9√10']),
      answerValue: '3√10',
      acceptedAnswers: ['3√10'],
      inputType: 'choice',
      conceptTag: 'raices_producto',
      conceptTitle: 'Producto de radicales del mismo índice',
      explanationSteps: [
        `Como ambos son raíces cuadradas, multiplicamos radicandos: √(6 · 15) = √90.`,
        `Descomponemos 90 = 9 · 10 = 3² · 10.`,
        `Extraemos el 3: √90 = 3√10.`,
      ],
      keyRule: '√a · √b = √(a · b) y después simplifica extrayendo cuadrados.',
      commonMistakeHint: 'No dejes √90 sin simplificar cuando 90 es divisible por el cuadrado perfecto 9.',
    });

    // 3. Racionalización básica: 6 / √3 = 2√3
    const rac = pick([
      { expr: '6 / √3', latex: '\\dfrac{6}{\\sqrt{3}}', ans: '2√3', wrong: '6√3', num: 6, den: 3 },
      { expr: '10 / √5', latex: '\\dfrac{10}{\\sqrt{5}}', ans: '2√5', wrong: '10√5', num: 10, den: 5 },
      { expr: '8 / √2', latex: '\\dfrac{8}{\\sqrt{2}}', ans: '4√2', wrong: '8√2', num: 8, den: 2 },
    ]);
    items.push({
      id: `rai-3-${Date.now()}-c`,
      topic: 'raices',
      level: 3,
      questionLabel: 'Racionaliza y simplifica la fracción:',
      promptDisplay: `${rac.expr}`,
      promptLatex: rac.latex,
      choices: uniqueChoices(rac.ans, [rac.wrong, `${rac.num / rac.den}`, `√${rac.den}`]),
      answerValue: rac.ans,
      acceptedAnswers: [rac.ans],
      inputType: 'choice',
      conceptTag: 'raices_racionalizacion',
      conceptTitle: 'Racionalización de denominadores con √a',
      explanationSteps: [
        `Multiplicamos numerador y denominador por √${rac.den} para quitar la raíz del denominador.`,
        `Queda (${rac.num}√${rac.den}) / (√${rac.den}·√${rac.den}) = (${rac.num}√${rac.den}) / ${rac.den}.`,
        `Simplificamos ${rac.num} : ${rac.den} = ${rac.num / rac.den} → ${rac.ans}.`,
      ],
      keyRule: 'k / √a = (k√a) / a.',
      commonMistakeHint: `No olvides dividir el numerador entre ${rac.den} tras racionalizar.`,
    });

    // 4. Cociente de radicales: √48 / √3 = √16 = 4
    items.push({
      id: `rai-3-${Date.now()}-d`,
      topic: 'raices',
      level: 3,
      questionLabel: 'Calcula simplificando el cociente de radicales:',
      promptDisplay: `√48 : √3`,
      promptLatex: `\\sqrt{48} : \\sqrt{3}`,
      choices: uniqueChoices('4', ['16', '√45', '2√3']),
      answerValue: '4',
      acceptedAnswers: ['4'],
      inputType: 'text',
      conceptTag: 'raices_cociente',
      conceptTitle: 'Cociente de radicales del mismo índice',
      explanationSteps: [
        `Agrupamos bajo una única raíz cuadrada: √(48 : 3) = √16.`,
        `Calculamos √16 = 4.`,
      ],
      keyRule: '√a : √b = √(a : b).',
      commonMistakeHint: '48 : 3 = 16 queda todavía dentro de la raíz hasta calcular √16 = 4.',
    });

    // 5. Combinada completa con raíz cúbica y extracción: 2√8 - √32 = 4√2 - 4√2 = 0
    items.push({
      id: `rai-3-${Date.now()}-e`,
      topic: 'raices',
      level: 3,
      questionLabel: 'Simplifica y calcula:',
      promptDisplay: `3√8 − √32`,
      promptLatex: `3\\sqrt{8} - \\sqrt{32}`,
      choices: uniqueChoices('2√2', ['4√2', '−2√2', '√24']),
      answerValue: '2√2',
      acceptedAnswers: ['2√2'],
      inputType: 'choice',
      conceptTag: 'raices_extraccion_suma',
      conceptTitle: 'Coeficiente exterior al extraer factores',
      explanationSteps: [
        `√8 = 2√2 → 3√8 = 3 · 2√2 = 6√2.`,
        `√32 = √(16·2) = 4√2.`,
        `Restamos: 6√2 − 4√2 = 2√2.`,
      ],
      keyRule: 'El factor que sale de la raíz multiplica al coeficiente que ya estuviera delante.',
      commonMistakeHint: 'Al extraer el 2 de √8, multiplica 3 · 2 = 6 (no los sumes).',
    });
  }

  return shuffle(items).slice(0, 5);
}

export function generateRound(topic: TopicId, level: DifficultyLevel): Exercise[] {
  switch (topic) {
    case 'enteros':
      return genEnteros(level);
    case 'fracciones':
      return genFracciones(level);
    case 'decimales':
      return genDecimales(level);
    case 'potencias':
      return genPotencias(level);
    case 'raices':
      return genRaices(level);
  }
}
