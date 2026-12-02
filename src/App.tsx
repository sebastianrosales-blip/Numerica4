import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AccessKeyGate } from './components/AccessKeyGate';
import { AdminPage } from './components/AdminPage';
import { AuthModal, AuthModalTab } from './components/AuthModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { LandingAndTemario } from './components/LandingAndTemario';
import { LeaderboardPage } from './components/LeaderboardPage';
import { ProfilePage } from './components/ProfilePage';
import { TopicWorkspace } from './components/TopicWorkspace';
import { auth } from './lib/firebase';
import { getSoundEnabled, setSoundEnabled } from './services/soundEffects';
import {
  DEFAULT_APP_CONFIG,
  getEffectiveStudentAuthMode,
  resolveActiveSession,
  signOutSession,
  subscribeAppConfig,
  subscribeAttempts,
  subscribeLeaderboard,
  subscribeUserProfile,
  subscribeWeakConcepts,
} from './services/academicSync';
import {
  AppConfig,
  AppView,
  AttemptRecord,
  LeaderboardEntry,
  StudentSession,
  TopicId,
  UserProfile,
  WeakConceptStat,
} from './types/math';

const VALID_VIEWS: AppView[] = [
  'inicio',
  'temario',
  'enteros',
  'fracciones',
  'decimales',
  'potencias',
  'raices',
  'clasificacion',
  'perfil',
  'admin',
];

function getInitialViewFromHash(): AppView {
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as AppView;
  return VALID_VIEWS.includes(hash) ? hash : 'inicio';
}

function AppContent() {
  const [currentView, setCurrentView] = useState<AppView>(getInitialViewFromHash);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [sessionResolved, setSessionResolved] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const [studentSession, setStudentSession] = useState<StudentSession | null>(null);
  const [adminUnlocked, setAdminUnlocked] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<AuthModalTab>('email');

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [weakConcepts, setWeakConcepts] = useState<WeakConceptStat[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [appConfig, setAppConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      return localStorage.getItem('numerica_dark_mode') === 'true';
    } catch {
      return false;
    }
  });

  const [soundMuted, setSoundMuted] = useState(() => !getSoundEnabled());

  useEffect(() => {
    try {
      localStorage.setItem('numerica_dark_mode', isDarkMode ? 'true' : 'false');
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch {
      // ignore
    }
  }, [isDarkMode]);

  const toggleSound = () => {
    const next = !soundMuted;
    setSoundMuted(next);
    setSoundEnabled(!next);
  };

  const effectiveStudentAuthMode = getEffectiveStudentAuthMode(appConfig);
  const isAuthenticated = Boolean(user && (studentSession || adminUnlocked));
  const showRanking = adminUnlocked || appConfig.showRankingToStudents;

  useEffect(() => {
    const onHashChange = () => {
      setCurrentView(getInitialViewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (view: AppView) => {
    setCurrentView(view);
    window.location.hash = `#/${view}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAuthModal = (preferredTab: AuthModalTab = 'email') => {
    setAuthModalTab(preferredTab);
    setAuthModalOpen(true);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setSessionResolved(false);
        const resolved = await resolveActiveSession(firebaseUser.uid);
        setAdminUnlocked((prev) => prev || resolved.adminActive);
        setStudentSession((prev) => resolved.studentSession ?? prev);
        setSessionResolved(true);
      } else {
        setProfile(null);
        setAttempts([]);
        setWeakConcepts([]);
        setLeaderboard([]);
        setAppConfig(DEFAULT_APP_CONFIG);
        setStudentSession(null);
        setAdminUnlocked(false);
        setSessionResolved(true);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    const unsubConfig = subscribeAppConfig(setAppConfig);
    return () => unsubConfig();
  }, [authReady, user]);

  useEffect(() => {
    if (!authReady || !sessionResolved || !user || !studentSession) {
      setProfile(null);
      setAttempts([]);
      setWeakConcepts([]);
      return;
    }

    const sid = studentSession.studentId;
    const unsubProfile = subscribeUserProfile(sid, setProfile);
    const unsubAttempts = subscribeAttempts(sid, setAttempts);
    const unsubWeak = subscribeWeakConcepts(sid, setWeakConcepts);

    return () => {
      unsubProfile();
      unsubAttempts();
      unsubWeak();
    };
  }, [authReady, sessionResolved, user, studentSession]);

  useEffect(() => {
    if (!authReady || !isAuthenticated || !showRanking) {
      setLeaderboard([]);
      return;
    }
    const unsubLeaderboard = subscribeLeaderboard(setLeaderboard);
    return () => unsubLeaderboard();
  }, [authReady, isAuthenticated, showRanking]);

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      const uid = user?.uid;
      setAdminUnlocked(false);
      setStudentSession(null);
      await signOutSession(uid);
      if (currentView === 'perfil' || currentView === 'admin') {
        navigate('inicio');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const isTopicView = (v: AppView): v is TopicId =>
    v === 'enteros' ||
    v === 'fracciones' ||
    v === 'decimales' ||
    v === 'potencias' ||
    v === 'raices';

  const showAccessKeyGate =
    Boolean(user) &&
    Boolean(studentSession) &&
    !adminUnlocked &&
    effectiveStudentAuthMode === 'key_only' &&
    studentSession?.authMethod === 'email' &&
    currentView !== 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        currentView={currentView}
        onNavigate={navigate}
        isAuthenticated={isAuthenticated}
        authLoading={!authReady || authBusy}
        showRankingLink={showRanking}
        userDisplayName={profile?.displayName || (adminUnlocked ? 'Profesor / Admin' : user?.email) || null}
        userEmail={profile?.email || user?.email || null}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
        soundMuted={soundMuted}
        onToggleSound={toggleSound}
        onSignIn={() => openAuthModal('email')}
        onSignOut={() => void handleSignOut()}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialTab={authModalTab}
        studentAuthMode={effectiveStudentAuthMode}
        onClose={() => setAuthModalOpen(false)}
        onStudentAuthenticated={(session) => {
          setStudentSession(session);
          setSessionResolved(true);
        }}
        onAdminAuthenticated={() => {
          setAdminUnlocked(true);
          setSessionResolved(true);
          navigate('admin');
        }}
      />

      <main className="flex-1">
        {currentView === 'admin' ? (
          <AdminPage
            authUid={user?.uid ?? null}
            appConfig={appConfig}
            adminUnlocked={adminUnlocked}
            onAdminUnlocked={() => {
              setAdminUnlocked(true);
              setSessionResolved(true);
            }}
            onAdminLocked={() => setAdminUnlocked(false)}
          />
        ) : showAccessKeyGate && user && studentSession ? (
          <AccessKeyGate
            authUid={user.uid}
            studentId={studentSession.studentId}
            displayName={profile?.displayName || 'Estudiante'}
            onVerified={() =>
              setStudentSession((prev) =>
                prev ? { ...prev, authMethod: 'key' } : prev
              )
            }
            onSignOut={() => void handleSignOut()}
          />
        ) : (
          <>
            {(currentView === 'inicio' || currentView === 'temario') && (
              <LandingAndTemario
                mode={currentView}
                profile={profile}
                isAuthenticated={isAuthenticated}
                onOpenTopic={(topic) => navigate(topic)}
                onNavigate={navigate}
                onSignIn={() => openAuthModal('email')}
              />
            )}

            {isTopicView(currentView) &&
              (isAuthenticated ? (
                <TopicWorkspace
                  topic={currentView}
                  onSelectTopic={(t) => navigate(t)}
                  onNavigateProfile={() => navigate('perfil')}
                  profile={profile}
                  weakConcepts={weakConcepts}
                  isAuthenticated={Boolean(studentSession)}
                  onSignIn={() => openAuthModal('email')}
                />
              ) : (
                <div className="max-w-lg mx-auto px-4 sm:px-6 py-16">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      Inicia sesión para practicar
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Debes identificarte primero con tu correo o código para entrar en los ejercicios y guardar tu progreso.
                    </p>
                    <button
                      type="button"
                      onClick={() => openAuthModal('email')}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors"
                    >
                      Iniciar sesión
                    </button>
                  </div>
                </div>
              ))}

            {currentView === 'clasificacion' && (
              <LeaderboardPage
                entries={leaderboard}
                currentUserId={studentSession?.studentId ?? null}
                isAuthenticated={isAuthenticated}
                rankingHiddenByAdmin={!appConfig.showRankingToStudents}
                isAdmin={adminUnlocked}
                onSignIn={() => openAuthModal('email')}
              />
            )}

            {currentView === 'perfil' && (
              <ProfilePage
                profile={profile}
                attempts={attempts}
                weakConcepts={weakConcepts}
                isAuthenticated={Boolean(studentSession)}
                onSignIn={() => openAuthModal('email')}
                onOpenTopic={(topic) => navigate(topic)}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-16 transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>Numérica 4º ESO · Repaso de operaciones con números (Opción A)</p>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => navigate('inicio')} className="hover:text-slate-900 dark:hover:text-white">
              Inicio
            </button>
            <button type="button" onClick={() => navigate('temario')} className="hover:text-slate-900 dark:hover:text-white">
              Ejercicios
            </button>
            {showRanking && (
              <button type="button" onClick={() => navigate('clasificacion')} className="hover:text-slate-900 dark:hover:text-white">
                Clasificación
              </button>
            )}
            <button type="button" onClick={() => navigate('perfil')} className="hover:text-slate-900 dark:hover:text-white">
              Mi Perfil
            </button>
            <button type="button" onClick={() => navigate('admin')} className="hover:text-slate-900 dark:hover:text-white">
              Admin
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
