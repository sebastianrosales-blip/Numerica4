import { Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { AppView, TopicId } from '../types/math';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  isAuthenticated: boolean;
  authLoading: boolean;
  showRankingLink: boolean;
  userDisplayName?: string | null;
  userEmail?: string | null;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  soundMuted: boolean;
  onToggleSound: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

const TOPIC_VIEWS: TopicId[] = ['enteros', 'fracciones', 'decimales', 'potencias', 'raices'];

export function Header({
  currentView,
  onNavigate,
  isAuthenticated,
  authLoading,
  showRankingLink,
  userDisplayName,
  userEmail,
  isDarkMode,
  onToggleDarkMode,
  soundMuted,
  onToggleSound,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const isTopicActive =
    currentView === 'temario' || TOPIC_VIEWS.includes(currentView as TopicId);

  const linkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
      active
        ? 'text-indigo-700 dark:text-indigo-400 border-indigo-700 dark:border-indigo-400'
        : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded"
          >
            Numérica 4º
          </button>

          {isAuthenticated && (
            <div
              title={userEmail || userDisplayName || 'Conectado'}
              className="hidden sm:flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 rounded-full px-3 py-1 text-xs text-indigo-900 dark:text-indigo-200 font-medium max-w-[260px]"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="truncate">
                {userDisplayName || userEmail || 'Conectado'}
              </span>
              {userEmail && userDisplayName && userEmail !== userDisplayName && (
                <span className="hidden lg:inline text-[11px] text-indigo-700/80 dark:text-indigo-300/80 truncate">
                  · {userEmail}
                </span>
              )}
            </div>
          )}
        </div>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6"
        >
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className={linkClass(currentView === 'inicio')}
          >
            Inicio
          </button>
          <button
            type="button"
            onClick={() => onNavigate('temario')}
            className={linkClass(isTopicActive)}
          >
            Ejercicios
          </button>
          {showRankingLink && (
            <button
              type="button"
              onClick={() => onNavigate('clasificacion')}
              className={linkClass(currentView === 'clasificacion')}
            >
              Clasificación
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('perfil')}
            className={linkClass(currentView === 'perfil')}
          >
            Mi Perfil
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className={linkClass(currentView === 'admin')}
          >
            Admin
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            title={soundMuted ? 'Activar sonido' : 'Silenciar sonido'}
          >
            {soundMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            title={isDarkMode ? 'Modo claro' : 'Modo oscuro'}
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <span className="sm:hidden text-xs font-medium text-indigo-700 dark:text-indigo-300 truncate max-w-[100px]">
                {userDisplayName || userEmail}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                disabled={authLoading}
                className="px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Salir
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authLoading}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {authLoading ? 'Conectando...' : 'Iniciar sesión'}
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden border-t border-slate-100 dark:border-slate-800 px-4 py-2 flex items-center justify-between gap-3 overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className={linkClass(currentView === 'inicio')}
        >
          Inicio
        </button>
        <button
          type="button"
          onClick={() => onNavigate('temario')}
          className={linkClass(isTopicActive)}
        >
          Ejercicios
        </button>
        {showRankingLink && (
          <button
            type="button"
            onClick={() => onNavigate('clasificacion')}
            className={linkClass(currentView === 'clasificacion')}
          >
            Clasificación
          </button>
        )}
        <button
          type="button"
          onClick={() => onNavigate('perfil')}
          className={linkClass(currentView === 'perfil')}
        >
          Mi Perfil
        </button>
        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className={linkClass(currentView === 'admin')}
        >
          Admin
        </button>
      </nav>
    </header>
  );
}
