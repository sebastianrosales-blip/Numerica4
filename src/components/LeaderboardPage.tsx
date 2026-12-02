import { useMemo, useState } from 'react';
import { Award, EyeOff, Flame, Medal, Trophy } from 'lucide-react';
import { TOPIC_ORDER, TOPICS_META } from '../data/curriculum';
import { LeaderboardEntry, TopicId } from '../types/math';

interface LeaderboardPageProps {
  entries: LeaderboardEntry[];
  currentUserId: string | null;
  isAuthenticated: boolean;
  rankingHiddenByAdmin?: boolean;
  isAdmin?: boolean;
  onSignIn: () => void;
}

type LeaderboardFilter = 'general' | TopicId | 'streak';

export function LeaderboardPage({
  entries,
  currentUserId,
  isAuthenticated,
  rankingHiddenByAdmin = false,
  isAdmin = false,
  onSignIn,
}: LeaderboardPageProps) {
  const [filter, setFilter] = useState<LeaderboardFilter>('general');

  const sortedEntries = useMemo(() => {
    const list = [...entries];
    list.sort((a, b) => {
      if (filter === 'general') return b.xp - a.xp;
      if (filter === 'streak') return b.bestStreak - a.bestStreak || b.xp - a.xp;
      const key = `${filter}Xp` as keyof LeaderboardEntry;
      return (Number(b[key]) || 0) - (Number(a[key]) || 0) || b.xp - a.xp;
    });
    return list;
  }, [entries, filter]);

  const getMetricValue = (entry: LeaderboardEntry): number => {
    if (filter === 'general') return entry.xp;
    if (filter === 'streak') return entry.bestStreak;
    const key = `${filter}Xp` as keyof LeaderboardEntry;
    return Number(entry[key]) || 0;
  };

  const metricLabel =
    filter === 'streak' ? 'Mejor racha' : filter === 'general' ? 'XP Total' : `XP ${TOPICS_META[filter].title.replace('Operaciones con ', '')}`;

  const currentUserRank = currentUserId
    ? sortedEntries.findIndex((e) => e.uid === currentUserId) + 1
    : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            4º ESO Opción A · Sincronización en tiempo real
          </p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Clasificación global de estudiantes
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            Compite de forma sana con tus compañeros acumulando experiencia, manteniendo rachas de aciertos y completando los cinco bloques numéricos.
          </p>
        </div>
        {currentUserRank > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm shrink-0">
            <span className="text-slate-600 dark:text-slate-400">Tu posición actual: </span>
            <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400 tabular-nums">
              #{currentUserRank}
            </span>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 rounded-xl overflow-x-auto">
        <button
          type="button"
          onClick={() => setFilter('general')}
          className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
            filter === 'general'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          General
        </button>
        {TOPIC_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              filter === id
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {TOPICS_META[id].title.replace('Operaciones con ', '')}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setFilter('streak')}
          className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
            filter === 'streak'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Rachas
        </button>
      </div>

      {rankingHiddenByAdmin && isAdmin && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl px-4 py-3 text-sm text-amber-900 dark:text-amber-200 flex items-center gap-2">
          <EyeOff className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
          <span>
            Vista de administrador: la clasificación global está oculta actualmente para los alumnos.
          </span>
        </div>
      )}

      {rankingHiddenByAdmin && !isAdmin ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <EyeOff className="w-10 h-10 text-slate-400 mx-auto" />
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Clasificación temporalmente oculta
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              El administrador ha desactivado la visualización del ranking para los alumnos en este momento.
            </p>
          </div>
        </div>
      ) : !isAuthenticated ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4">
          <Trophy className="w-10 h-10 text-indigo-700 dark:text-indigo-400 mx-auto" />
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Inicia sesión para consultar la clasificación en vivo
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Por privacidad académica, los resultados globales se muestran únicamente a estudiantes autenticados.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors"
          >
            Iniciar sesión
          </button>
        </div>
      ) : sortedEntries.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-2">
          <p className="text-base font-medium text-slate-900 dark:text-white">
            Todavía no hay clasificaciones registradas.
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Completa tus primeros ejercicios en el temario para estrenar la tabla global.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top 3 Highlight Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sortedEntries.slice(0, 3).map((entry, idx) => {
              const rank = idx + 1;
              const isMe = entry.uid === currentUserId;
              const accuracy =
                entry.totalAttempts > 0
                  ? Math.round((entry.totalCorrect / entry.totalAttempts) * 100)
                  : 0;
              return (
                <div
                  key={entry.uid}
                  className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 space-y-3 ${
                    isMe ? 'border-indigo-600 ring-1 ring-indigo-600' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-amber-700 dark:text-amber-400">
                      <Medal className="w-4 h-4" />
                      Puesto #{rank}
                    </span>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      Nivel {entry.level}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {entry.photoURL ? (
                      <img
                        src={entry.photoURL}
                        alt={entry.displayName}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 font-semibold flex items-center justify-center shrink-0">
                        {entry.displayName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">
                        {entry.displayName} {isMe ? '(Tú)' : ''}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {entry.badgesCount} medallas · {accuracy} % acierto
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-baseline justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400">{metricLabel}</span>
                    <span className="font-mono text-xl font-bold text-indigo-700 dark:text-indigo-400 tabular-nums">
                      {getMetricValue(entry)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Full Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    <th className="py-3.5 px-4 w-16">#</th>
                    <th className="py-3.5 px-4">Estudiante</th>
                    <th className="py-3.5 px-4">Nivel</th>
                    <th className="py-3.5 px-4">Medallas</th>
                    <th className="py-3.5 px-4">Racha máx.</th>
                    <th className="py-3.5 px-4">Precisión</th>
                    <th className="py-3.5 px-4 text-right">{metricLabel}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {sortedEntries.map((entry, idx) => {
                    const isMe = entry.uid === currentUserId;
                    const accuracy =
                      entry.totalAttempts > 0
                        ? Math.round((entry.totalCorrect / entry.totalAttempts) * 100)
                        : 0;
                    return (
                      <tr
                        key={entry.uid}
                        className={isMe ? 'bg-indigo-50/50 dark:bg-indigo-950/30 font-medium' : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'}
                      >
                        <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-3.5 px-4 text-slate-900 dark:text-white">
                          <div className="flex items-center gap-2.5">
                            <span className="truncate max-w-[200px]">
                              {entry.displayName}
                            </span>
                            {isMe && (
                              <span className="text-xs font-mono text-indigo-700 dark:text-indigo-400">(Tú)</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          Niv. {entry.level}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            {entry.badgesCount}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            {entry.bestStreak}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {accuracy} %
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-indigo-700 dark:text-indigo-400 text-right tabular-nums">
                          {getMetricValue(entry)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
