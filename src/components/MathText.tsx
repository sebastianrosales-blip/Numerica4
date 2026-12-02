import { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export function MathFormula({
  latex,
  displayMode = false,
  className = '',
}: MathFormulaProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    katex.render(latex, el, {
      displayMode,
      throwOnError: false,
      strict: false,
      output: 'htmlAndMathml',
    });
  }, [latex, displayMode]);

  return (
    <span
      ref={containerRef}
      className={`${displayMode ? 'block overflow-x-auto py-1' : 'inline-block align-middle'} ${className}`}
    />
  );
}

interface RichMathTextProps {
  text: string;
  className?: string;
}

/**
 * Renderiza texto en español con segmentos LaTeX delimitados por $...$ o $$...$$.
 */
export function RichMathText({ text, className = '' }: RichMathTextProps) {
  const parts = text.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('$$') && part.endsWith('$$')) {
          return (
            <MathFormula
              key={idx}
              latex={part.slice(2, -2)}
              displayMode
              className="my-2"
            />
          );
        }
        if (part.startsWith('$') && part.endsWith('$')) {
          return <MathFormula key={idx} latex={part.slice(1, -1)} />;
        }
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
}

/**
 * Convierte respuestas matemáticas simples (fracciones, potencias, raíces, notación científica)
 * en expresiones LaTeX limpias para mostrarlas en las opciones de respuesta.
 */
export function formatMathTokenToLatex(raw: string): string | null {
  const trimmed = raw.trim();
  // Si contiene palabras largas en prosa (p.ej. "Entre 5 y 6", "Periódico mixto"), no convertir todo a math mode
  if (/[a-zA-ZáéíóúñÁÉÍÓÚÑ]{3,}/.test(trimmed) && !trimmed.includes('sqrt')) {
    return null;
  }

  let s = trimmed
    .replace(/−/g, '-')
    .replace(/,/g, '{,}')
    .replace(/·/g, ' \\cdot ');

  // Superíndices Unicode a ^n
  s = s
    .replace(/⁻⁴/g, '^{-4}')
    .replace(/⁻³/g, '^{-3}')
    .replace(/⁻²/g, '^{-2}')
    .replace(/⁻¹/g, '^{-1}')
    .replace(/⁰/g, '^{0}')
    .replace(/¹/g, '^{1}')
    .replace(/²/g, '^{2}')
    .replace(/³/g, '^{3}')
    .replace(/⁴/g, '^{4}')
    .replace(/⁵/g, '^{5}');

  // Exponentes tipo 2^-3 o 2^5
  s = s.replace(/\^(-?\d+)/g, '^{$1}');

  // Raíces cuadradas y cúbicas (ej. 2√3, √18, 2sqrt(3), ∛(-8))
  s = s.replace(/∛\((-?\d+)\)/g, '\\sqrt[3]{$1}');
  s = s.replace(/\*?sqrt\((-?\d+)\)/gi, '\\sqrt{$1}');
  s = s.replace(/√(\d+)/g, '\\sqrt{$1}');

  // Fracciones a/b -> \frac{a}{b} (incluyendo signo negativo delante)
  const fracMatch = s.match(/^(-?)(\d+)\/(\d+)$/);
  if (fracMatch) {
    const [, sign, num, den] = fracMatch;
    return `${sign}\\dfrac{${num}}{${den}}`;
  }

  return s;
}
