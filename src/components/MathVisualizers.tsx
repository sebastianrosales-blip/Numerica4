import { useState } from 'react';
import { TopicId } from '../types/math';

function EnterosVisualizer() {
  const [start, setStart] = useState(-3);
  const [delta, setDelta] = useState(5);
  const end = start + delta;

  const min = -10;
  const max = 10;
  const toX = (val: number) => 30 + ((val - min) / (max - min)) * 540;

  const clampedStart = Math.max(min, Math.min(max, start));
  const clampedEnd = Math.max(min, Math.min(max, end));
  const x1 = toX(clampedStart);
  const x2 = toX(clampedEnd);
  const midX = (x1 + x2) / 2;
  const arcY = Math.max(18, 86 - Math.abs(x2 - x1) * 0.25);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h4 className="text-base font-semibold text-slate-900">
            Recta numérica interactiva en ℤ
          </h4>
          <p className="text-sm text-slate-600">
            Desplaza los controles para observar cómo actúan los signos positivo y negativo sobre la recta.
          </p>
        </div>
        <div className="font-mono text-lg font-semibold text-indigo-700 tabular-nums">
          ({start}) {delta >= 0 ? `+ ${delta}` : `− ${Math.abs(delta)}`} = {end}
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 overflow-x-auto">
        <svg viewBox="0 0 600 135" className="w-full min-w-[460px] h-auto" role="img" aria-label="Recta numérica de enteros">
          <line x1="20" y1="95" x2="580" y2="95" stroke="#94A3B8" strokeWidth="2" />
          {Array.from({ length: 21 }, (_, idx) => {
            const v = min + idx;
            const x = toX(v);
            const isZero = v === 0;
            return (
              <g key={v}>
                <line
                  x1={x}
                  y1={isZero ? 84 : 89}
                  x2={x}
                  y2={isZero ? 106 : 101}
                  stroke={isZero ? '#0F172A' : '#64748B'}
                  strokeWidth={isZero ? 2.5 : 1.5}
                />
                <text
                  x={x}
                  y="122"
                  textAnchor="middle"
                  className={`text-[11px] font-mono ${isZero ? 'fill-slate-900 font-semibold' : 'fill-slate-500'}`}
                >
                  {v}
                </text>
              </g>
            );
          })}

          {delta !== 0 && (
            <path
              d={`M ${x1} 92 Q ${midX} ${arcY} ${x2} 92`}
              fill="none"
              stroke={delta > 0 ? '#059669' : '#DC2626'}
              strokeWidth="2.5"
              strokeDasharray="4 3"
            />
          )}

          <circle cx={x1} cy="95" r="6" fill="#4338CA" />
          <text x={x1} y="75" textAnchor="middle" className="text-[11px] font-mono fill-indigo-700 font-semibold">
            Inicio: {start}
          </text>

          <circle cx={x2} cy="95" r="7" fill={delta >= 0 ? '#059669' : '#DC2626'} />
          <text
            x={x2}
            y="24"
            textAnchor="middle"
            className={`text-[11px] font-mono font-semibold ${delta >= 0 ? 'fill-emerald-700' : 'fill-red-700'}`}
          >
            Resultado: {end}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Valor inicial (a)</span>
            <span className="font-mono tabular-nums">{start}</span>
          </div>
          <input
            type="range"
            min={-6}
            max={6}
            value={start}
            onChange={(e) => setStart(Number(e.target.value))}
            className="w-full accent-indigo-700"
          />
        </label>
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Desplazamiento (b)</span>
            <span className="font-mono tabular-nums">{delta >= 0 ? `+${delta}` : delta}</span>
          </div>
          <input
            type="range"
            min={-4}
            max={4}
            value={delta}
            onChange={(e) => setDelta(Number(e.target.value))}
            className="w-full accent-indigo-700"
          />
        </label>
      </div>
    </div>
  );
}

function FraccionesVisualizer() {
  const [n1, setN1] = useState(1);
  const [d1, setD1] = useState(3);
  const [n2, setN2] = useState(1);
  const [d2, setD2] = useState(4);

  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const mcm = (d1 * d2) / gcd(d1, d2);
  const eq1 = n1 * (mcm / d1);
  const eq2 = n2 * (mcm / d2);
  const sumNum = eq1 + eq2;
  const g = gcd(sumNum, mcm);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h4 className="text-base font-semibold text-slate-900">
            Comparador de común denominador (m.c.m.)
          </h4>
          <p className="text-sm text-slate-600">
            Observa cómo ambas barras se subdividen en {mcm} partes iguales para poder sumar los numeradores.
          </p>
        </div>
        <div className="font-mono text-lg font-semibold text-indigo-700 tabular-nums">
          {n1}/{d1} + {n2}/{d2} = {eq1}/{mcm} + {eq2}/{mcm} = {mcm / g === 1 ? `${sumNum / g}` : `${sumNum / g}/${mcm / g}`}
        </div>
      </div>

      <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-slate-600 font-mono">
            <span>Primera fracción: {n1}/{d1} = {eq1}/{mcm}</span>
            <span>{Math.round((n1 / d1) * 100)} %</span>
          </div>
          <div className="grid gap-1 h-7" style={{ gridTemplateColumns: `repeat(${mcm}, minmax(0, 1fr))` }}>
            {Array.from({ length: mcm }, (_, i) => (
              <div
                key={i}
                className={`rounded-sm border ${
                  i < eq1 ? 'bg-indigo-600 border-indigo-700' : 'bg-white border-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs text-slate-600 font-mono">
            <span>Segunda fracción: {n2}/{d2} = {eq2}/{mcm}</span>
            <span>{Math.round((n2 / d2) * 100)} %</span>
          </div>
          <div className="grid gap-1 h-7" style={{ gridTemplateColumns: `repeat(${mcm}, minmax(0, 1fr))` }}>
            {Array.from({ length: mcm }, (_, i) => (
              <div
                key={i}
                className={`rounded-sm border ${
                  i < eq2 ? 'bg-emerald-600 border-emerald-700' : 'bg-white border-slate-200'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-700 flex justify-between">
            <span>Num. 1</span>
            <span className="font-mono tabular-nums">{n1}</span>
          </span>
          <input type="range" min={1} max={d1} value={Math.min(n1, d1)} onChange={(e) => setN1(Number(e.target.value))} className="w-full accent-indigo-700" />
        </label>
        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-700 flex justify-between">
            <span>Den. 1</span>
            <span className="font-mono tabular-nums">{d1}</span>
          </span>
          <input
            type="range"
            min={2}
            max={6}
            value={d1}
            onChange={(e) => {
              const nd = Number(e.target.value);
              setD1(nd);
              if (n1 > nd) setN1(nd);
            }}
            className="w-full accent-indigo-700"
          />
        </label>
        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-700 flex justify-between">
            <span>Num. 2</span>
            <span className="font-mono tabular-nums">{n2}</span>
          </span>
          <input type="range" min={1} max={d2} value={Math.min(n2, d2)} onChange={(e) => setN2(Number(e.target.value))} className="w-full accent-emerald-700" />
        </label>
        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-700 flex justify-between">
            <span>Den. 2</span>
            <span className="font-mono tabular-nums">{d2}</span>
          </span>
          <input
            type="range"
            min={2}
            max={6}
            value={d2}
            onChange={(e) => {
              const nd = Number(e.target.value);
              setD2(nd);
              if (n2 > nd) setN2(nd);
            }}
            className="w-full accent-emerald-700"
          />
        </label>
      </div>
    </div>
  );
}

function DecimalesVisualizer() {
  const [rawVal, setRawVal] = useState(3476); // represents 3.476
  const exact = rawVal / 1000;
  const truncCentesimas = Math.floor(rawVal / 10) / 100;
  const roundCentesimas = Math.round(rawVal / 10) / 100;
  const errTrunc = Math.abs(exact - truncCentesimas);
  const errRound = Math.abs(exact - roundCentesimas);

  const fmt = (n: number, digits = 3) => n.toFixed(digits).replace('.', ',');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h4 className="text-base font-semibold text-slate-900">
            Laboratorio de redondeo, truncamiento y error absoluto
          </h4>
          <p className="text-sm text-slate-600">
            Compara la precisión al aproximar a las centésimas según la tercera cifra decimal.
          </p>
        </div>
        <div className="font-mono text-lg font-semibold text-indigo-700 tabular-nums">
          Exacto: {fmt(exact, 3)}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs font-medium text-slate-500">Truncamiento a centésimas</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {fmt(truncCentesimas, 2)}
          </p>
          <p className="text-xs text-slate-600 font-mono tabular-nums">
            Error absoluto: {fmt(errTrunc, 3)}
          </p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs font-medium text-slate-500">Redondeo a centésimas</p>
          <p className="font-mono text-2xl font-semibold text-indigo-700 tabular-nums">
            {fmt(roundCentesimas, 2)}
          </p>
          <p className="text-xs text-emerald-700 font-mono tabular-nums">
            Error absoluto: {fmt(errRound, 3)}
          </p>
        </div>
      </div>

      <label className="block space-y-1.5">
        <div className="flex justify-between text-xs font-medium text-slate-700">
          <span>Ajustar milésimas (3,400 → 3,500)</span>
          <span className="font-mono tabular-nums">{fmt(exact, 3)}</span>
        </div>
        <input
          type="range"
          min={3400}
          max={3500}
          value={rawVal}
          onChange={(e) => setRawVal(Number(e.target.value))}
          className="w-full accent-indigo-700"
        />
      </label>
    </div>
  );
}

function PotenciasVisualizer() {
  const [base, setBase] = useState(2);
  const [exp, setExp] = useState(-2);

  const valueText =
    exp >= 0 ? `${Math.pow(base, exp)}` : `1 / ${Math.pow(base, Math.abs(exp))}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h4 className="text-base font-semibold text-slate-900">
            Explorador de exponentes positivos, cero y negativos
          </h4>
          <p className="text-sm text-slate-600">
            Observa la simetría: cada paso hacia la izquierda divide entre la base {base}.
          </p>
        </div>
        <div className="font-mono text-lg font-semibold text-indigo-700 tabular-nums">
          {base}^({exp}) = {valueText}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3 overflow-x-auto">
        {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
          const active = k === exp;
          const label = k >= 0 ? `${Math.pow(base, k)}` : `1/${Math.pow(base, -k)}`;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setExp(k)}
              className={`p-2.5 rounded-lg text-center border transition-colors ${
                active
                  ? 'bg-indigo-700 text-white border-indigo-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="text-xs font-mono opacity-80">
                {base}^{k}
              </div>
              <div className="text-sm font-mono font-semibold mt-1 tabular-nums">{label}</div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-medium text-slate-700">Elige la base:</span>
        {[2, 3, 5].map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setBase(b)}
            className={`px-3 py-1.5 text-xs font-mono font-medium rounded-lg border transition-colors ${
              base === b
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Base {b}
          </button>
        ))}
      </div>
    </div>
  );
}

function RaicesVisualizer() {
  const examples = [
    { rad: 12, out: 2, inside: 3 },
    { rad: 18, out: 3, inside: 2 },
    { rad: 20, out: 2, inside: 5 },
    { rad: 45, out: 3, inside: 5 },
    { rad: 50, out: 5, inside: 2 },
    { rad: 72, out: 6, inside: 2 },
  ];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = examples[selectedIdx];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h4 className="text-base font-semibold text-slate-900">
            Descomposición para extraer factores de √a
          </h4>
          <p className="text-sm text-slate-600">
            Todo radicando se separa en su mayor cuadrado perfecto ({current.out}² = {current.out * current.out}) por el factor restante.
          </p>
        </div>
        <div className="font-mono text-lg font-semibold text-indigo-700 tabular-nums">
          √{current.rad} = {current.out}√{current.inside}
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="font-mono text-sm text-slate-700 space-y-1">
          <p>1. Factoriza: {current.rad} = {current.out * current.out} · {current.inside} = {current.out}² · {current.inside}</p>
          <p>2. Separa la raíz: √({current.out}²) · √{current.inside}</p>
          <p className="text-indigo-700 font-semibold">3. Extrae el cuadrado: {current.out}√{current.inside}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="border-2 border-indigo-600 bg-indigo-50 rounded-lg flex items-center justify-center font-mono text-xs font-semibold text-indigo-800"
            style={{ width: 64, height: 64 }}
          >
            {current.out}×{current.out}
          </div>
          <span className="font-mono text-slate-400">·</span>
          <div className="w-12 h-12 border border-slate-300 bg-white rounded-lg flex items-center justify-center font-mono text-xs font-semibold text-slate-700">
            √{current.inside}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {examples.map((ex, idx) => (
          <button
            key={ex.rad}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={`px-3 py-1.5 text-xs font-mono font-medium rounded-lg border transition-colors ${
              idx === selectedIdx
                ? 'bg-indigo-700 text-white border-indigo-700'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            √{ex.rad}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TopicVisualizer({ topic }: { topic: TopicId }) {
  switch (topic) {
    case 'enteros':
      return <EnterosVisualizer />;
    case 'fracciones':
      return <FraccionesVisualizer />;
    case 'decimales':
      return <DecimalesVisualizer />;
    case 'potencias':
      return <PotenciasVisualizer />;
    case 'raices':
      return <RaicesVisualizer />;
  }
}
