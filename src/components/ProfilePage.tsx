import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Edit3,
  Flame,
  Lock,
  Save,
  Sparkles,
  TrendingUp,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  BADGES,
  getLevelInfo,
  TOPIC_ORDER,
  TOPICS_META,
} from '../data/curriculum';
import {
  computeUnlockedBadges,
  updateStudentDisplayName,
} from '../services/academicSync';
import {
  AttemptRecord,
  TopicId,
  UserProfile,
  WeakConceptStat,
} from '../types/math';

interface ProfilePageProps {
  profile: UserProfile | null;
  attempts: AttemptRecord[];
  weakConcepts: WeakConceptStat[];
  isAuthenticated: boolean;
  onSignIn: () => void;
  onOpenTopic: (topic: TopicId) => void;
}

export function ProfilePage({
  profile,
  attempts,
  weakConcepts,
  isAuthenticated,
  onSignIn,
  onOpenTopic,
}: ProfilePageProps) {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'correct' | 'wrong'>('all');
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  if (!isAuthenticated || !profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4">
          <Award className="w-10 h-10 text-indigo-700 dark:text-indigo-400 mx-auto" />
          <div className="space-y-1 max-w-md mx-auto">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Tu perfil académico personalizado
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Inicia sesión con tu correo electrónico o con tu código de alumno para registrar tu nivel, desbloquear insignias y consultar tus áreas de mejora.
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
      </div>
    );
  }

  const levelInfo = getLevelInfo(profile.xp);
  const accuracy =
    profile.totalAttempts > 0
      ? Math.round((profile.totalCorrect / profile.totalAttempts) * 100)
      : 0;

  const effectiveBadgeIds = computeUnlockedBadges(profile.unlockedBadges, {
    xp: profile.xp,
    bestStreak: profile.bestStreak,
    totalAttempts: profile.totalAttempts,
    totalCorrect: profile.totalCorrect,
    topicProgress: profile.topicProgress,
  });

  const unlockedSet = new Set(effectiveBadgeIds);
  const unlockedBadgesList = BADGES.filter((b) => unlockedSet.has(b.id));
  const filteredBadges = BADGES.filter((b) => {
    const isUnlocked = unlockedSet.has(b.id);
    if (badgeFilter === 'unlocked') return isUnlocked;
    if (badgeFilter === 'locked') return !isUnlocked;
    return true;
  });

  const filteredAttempts = attempts.filter((att) => {
    if (historyFilter === 'correct') return att.isCorrect;
    if (historyFilter === 'wrong') return !att.isCorrect;
    return true;
  });

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    setSavingName(true);
    try {
      await updateStudentDisplayName(profile, nameDraft);
      setEditingName(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingName(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Student Header + KPI Strip */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {profile.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 text-2xl font-bold flex items-center justify-center shrink-0">
                {profile.displayName.slice(0, 1).toUpperCase()}
              </div>
            )}

            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Rango académico · Nivel {levelInfo.level} · {levelInfo.title}
              </div>

              {editingName ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    maxLength={60}
                    className="px-3 py-1.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <button
                    type="submit"
                    disabled={savingName}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-indigo-700 rounded-lg hover:bg-indigo-800"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingName(false)}
                    className="px-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  >
                    Cancelar
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {profile.displayName}
                  </h1>
                  <button
                    type="button"
                    aria-label="Editar nombre público"
                    onClick={() => {
                      setNameDraft(profile.displayName);
                      setEditingName(true);
                    }}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              )}

              {profile.email && (
                <p className="text-xs text-slate-500 dark:text-slate-400">{profile.email}</p>
              )}
            </div>
          </div>

          <div className="w-full md:w-72 space-y-2">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
              <span>Progreso al Nivel {levelInfo.level + 1}</span>
              <span className="font-mono">
                {levelInfo.currentXpInLevel} / {levelInfo.xpForNextLevel} XP
              </span>
            </div>
            <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-700 dark:bg-indigo-500 transition-all duration-300"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-200 dark:border-slate-800 pt-6">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Experiencia total</p>
            <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              {profile.xp} XP
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Tasa de acierto</p>
            <p className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
              {accuracy} %
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Mejor racha seguida</p>
            <p className="font-mono text-2xl font-bold text-amber-700 dark:text-amber-400 mt-1 tabular-nums inline-flex items-center gap-1.5">
              <Flame className="w-5 h-5" />
              {profile.bestStreak}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Ejercicios resueltos</p>
            <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              {profile.totalCorrect} / {profile.totalAttempts}
            </p>
          </div>
        </div>
      </section>

      {/* Insignias y Medallas Académicas */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Insignias y medallas académicas
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Alcanza hitos como 10 ejercicios seguidos sin fallos o dominar cada bloque para coleccionar todas las insignias.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-3 py-1.5 rounded-lg tabular-nums">
              {unlockedBadgesList.length} de {BADGES.length} conseguidas
            </span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(
                [
                  ['all', 'Todas'],
                  ['unlocked', 'Conseguidas'],
                  ['locked', 'Por lograr'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setBadgeFilter(val)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    badgeFilter === val
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Highlight strip of unlocked badges */}
        {unlockedBadgesList.length > 0 && (
          <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/70 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Tu vitrina de insignias desbloqueadas</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {unlockedBadgesList.map((badge) => (
                <div
                  key={badge.id}
                  className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white shadow-2xs"
                >
                  <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{badge.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {filteredBadges.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
            {badgeFilter === 'unlocked'
              ? 'Todavía no has desbloqueado insignias. ¡Completa ejercicios para ganar la primera!'
              : '¡Enhorabuena! Has conseguido todas las insignias disponibles.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredBadges.map((badge) => {
              const unlocked = unlockedSet.has(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-4 space-y-2 transition-colors ${
                    unlocked
                      ? 'bg-amber-50/50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {unlocked ? (
                      <Award className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-400" />
                    )}
                    <span
                      className={`text-[11px] font-semibold ${
                        unlocked
                          ? 'text-amber-800 dark:text-amber-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {unlocked ? 'Desbloqueada' : 'Bloqueada'}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {badge.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {unlocked ? badge.description : badge.criteriaText}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Progress by Topic + Weak Concepts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Progress by topic */}
        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-700 dark:text-indigo-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Progreso por apartado numérico
            </h2>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {TOPIC_ORDER.map((id) => {
              const meta = TOPICS_META[id];
              const st = profile.topicProgress[id];
              const acc = st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : 0;
              return (
                <div key={id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {meta.code} {meta.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        Nivel desbloqueado: {st.unlockedLevel}/3 · {st.xp} XP · {acc} % acierto
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenTopic(id)}
                      className="text-xs font-medium text-indigo-700 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 inline-flex items-center gap-1 shrink-0"
                    >
                      Practicar
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                    <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5">
                      N1: {st.bestScoreL1}/5
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5">
                      N2: {st.bestScoreL2}/5
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5">
                      N3: {st.bestScoreL3}/5
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Areas of Improvement */}
        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-700 dark:text-red-400 shrink-0" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Áreas de mejora detectadas
            </h2>
          </div>

          {weakConcepts.length === 0 ? (
            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-6 text-center space-y-1">
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Sin conceptos pendientes por reforzar
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Cuando cometas algún fallo durante tu práctica, registraremos aquí el concepto exacto y su regla clave para que puedas repasarlo.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {weakConcepts.map((wc) => (
                <div key={wc.conceptId} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {wc.conceptTitle}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {TOPICS_META[wc.topic]?.title} · {wc.mistakeCount}{' '}
                        {wc.mistakeCount === 1 ? 'fallo' : 'fallos'} · {wc.resolvedCount}{' '}
                        {wc.resolvedCount === 1 ? 'superado' : 'superados'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenTopic(wc.topic)}
                      className="px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 rounded-lg shrink-0 transition-colors"
                    >
                      Repasar
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-3 leading-relaxed">
                    <strong>Regla clave:</strong> {wc.lastTip}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Detailed Attempt History */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Historial reciente de ejercicios
          </h2>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start">
            {(
              [
                ['all', 'Todos'],
                ['correct', 'Aciertos'],
                ['wrong', 'Errores'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setHistoryFilter(val)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  historyFilter === val
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredAttempts.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
            No hay ejercicios registrados en esta categoría todavía.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Estado</th>
                  <th className="py-2.5 pr-4">Apartado</th>
                  <th className="py-2.5 pr-4">Operación</th>
                  <th className="py-2.5 pr-4">Tu respuesta</th>
                  <th className="py-2.5 pr-4">Solución</th>
                  <th className="py-2.5 text-right">XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredAttempts.slice(0, 25).map((att) => (
                  <tr key={att.id}>
                    <td className="py-3 pr-4">
                      {att.isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          Acierto
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-400">
                          <XCircle className="w-4 h-4" />
                          Fallo
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {TOPICS_META[att.topic]?.code} N{att.level}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-900 dark:text-slate-100 max-w-[260px] truncate">
                      {att.exercisePrompt}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {att.userAnswer}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      {att.correctAnswer}
                    </td>
                    <td className="py-3 font-mono text-xs text-slate-700 dark:text-slate-300 text-right tabular-nums">
                      +{att.xpEarned}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
