import { ArrowRight, Award, Lock, Trophy } from 'lucide-react';
import { getLevelInfo, TOPIC_ORDER, TOPICS_META } from '../data/curriculum';
import { AppView, TopicId, UserProfile } from '../types/math';

interface LandingAndTemarioProps {
  mode: 'inicio' | 'temario';
  profile: UserProfile | null;
  isAuthenticated: boolean;
  onOpenTopic: (topic: TopicId) => void;
  onNavigate: (view: AppView) => void;
  onSignIn: () => void;
}

export function LandingAndTemario({
  mode,
  profile,
  isAuthenticated,
  onOpenTopic,
  onNavigate,
  onSignIn,
}: LandingAndTemarioProps) {
  const levelInfo = profile ? getLevelInfo(profile.xp) : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      {mode === 'inicio' && (
        <section className="border-b border-slate-200 dark:border-slate-800 pb-10 space-y-6">
          <div className="space-y-2.5 max-w-3xl">
            <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight leading-[1.1] [text-wrap:balance]">
              REPASO DE OPERACIONES 4ºESO A
            </h1>
            <p className="text-base sm:text-xl font-medium text-indigo-700 dark:text-indigo-400">
              IESO Val de Xálima (Valverde del Fresno)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => onOpenTopic('enteros')}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                >
                  Empezar a practicar
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('clasificacion')}
                  className="px-4 py-2.5 text-sm font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                >
                  <Trophy className="w-4 h-4" />
                  Ver clasificación global
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('perfil')}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                >
                  <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  Explorar perfil y medallas
                </button>

                {levelInfo && (
                  <span className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums px-2">
                    Nivel {levelInfo.level} · {profile?.xp ?? 0} XP
                  </span>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
              >
                Iniciar sesión para comenzar
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* 5 Apartados Numéricos (solo tras iniciar sesión) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              NUMÉRICA: Un viaje por los números
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {isAuthenticated
                ? 'Elige un apartado para acceder a su laboratorio visual y sus tres niveles de práctica.'
                : 'Inicia sesión para desbloquear los cinco apartados y registrar tu puntuación.'}
            </p>
          </div>
          {isAuthenticated && profile && (
            <div className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
              XP acumulado: <strong className="text-indigo-700 dark:text-indigo-400">{profile.xp} XP</strong> · Nivel {profile.level}
            </div>
          )}
        </div>

        {!isAuthenticated ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-10 text-center space-y-5">
            <Lock className="w-10 h-10 text-indigo-700 dark:text-indigo-400 mx-auto" />
            <div className="space-y-2 max-w-xl mx-auto">
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                Inicia sesión antes de empezar los ejercicios
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Para que todos tus aciertos, fallos, notas y puntos de experiencia queden guardados en tu perfil, debes identificarte primero solo con tu correo electrónico o solo con el código asignado por tu profesor.
              </p>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              className="px-6 py-3 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            >
              Iniciar sesión
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {TOPIC_ORDER.map((id) => {
              const meta = TOPICS_META[id];
              const stats = profile?.topicProgress[id];
              const accuracy =
                stats && stats.attempts > 0
                  ? Math.round((stats.correct / stats.attempts) * 100)
                  : null;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onOpenTopic(id)}
                  className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-600 dark:hover:border-indigo-500 rounded-2xl p-6 transition-colors flex flex-col justify-between gap-6 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-semibold text-indigo-700 dark:text-indigo-400">
                        Apartado {meta.code}
                      </span>
                      <span className="font-mono text-xl font-bold text-slate-400 dark:text-slate-500 group-hover:text-indigo-700 dark:group-hover:text-indigo-400 transition-colors">
                        {meta.symbol}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {meta.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {meta.shortDesc}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex items-center justify-between text-xs">
                    {stats ? (
                      <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                        Nivel {stats.unlockedLevel}/3 · {stats.xp} XP
                        {accuracy !== null ? ` · ${accuracy} %` : ''}
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">3 niveles disponibles</span>
                    )}
                    <span className="font-medium text-indigo-700 dark:text-indigo-400 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Abrir
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
