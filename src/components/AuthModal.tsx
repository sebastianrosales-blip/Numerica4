import { FormEvent, useEffect, useState } from 'react';
import { KeyRound, Lock, Mail, ShieldCheck, X, XCircle } from 'lucide-react';
import {
  signInStudentWithEmail,
  signInStudentWithKey,
} from '../services/academicSync';
import { signInAsAdminWithPassword } from '../services/adminService';
import { StudentAuthMode, StudentSession } from '../types/math';

export type AuthModalTab = 'email' | 'key' | 'admin';

interface AuthModalProps {
  isOpen: boolean;
  initialTab?: AuthModalTab;
  studentAuthMode: StudentAuthMode;
  onClose: () => void;
  onStudentAuthenticated: (session: StudentSession) => void;
  onAdminAuthenticated: () => void;
}

export function AuthModal({
  isOpen,
  initialTab = 'email',
  studentAuthMode,
  onClose,
  onStudentAuthenticated,
  onAdminAuthenticated,
}: AuthModalProps) {
  const emailAllowed = studentAuthMode === 'both' || studentAuthMode === 'email_only';
  const keyAllowed = studentAuthMode === 'both' || studentAuthMode === 'key_only';

  const getDefaultTab = (): AuthModalTab => {
    if (initialTab === 'admin') return 'admin';
    if (initialTab === 'key' && keyAllowed) return 'key';
    if (initialTab === 'email' && emailAllowed) return 'email';
    if (emailAllowed) return 'email';
    if (keyAllowed) return 'key';
    return 'admin';
  };

  const [tab, setTab] = useState<AuthModalTab>(getDefaultTab);
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [adminPwd, setAdminPwd] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTab(getDefaultTab());
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialTab, studentAuthMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, busy, onClose]);

  if (!isOpen) return null;

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await signInStudentWithEmail({
        email: emailInput,
        displayName: nameInput,
      });
      if (!res.ok || !res.session) {
        setError(res.error || 'No se pudo iniciar sesión con este correo.');
        return;
      }
      setEmailInput('');
      setNameInput('');
      onStudentAuthenticated(res.session);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión.');
    } finally {
      setBusy(false);
    }
  };

  const handleKeySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await signInStudentWithKey({ accessKey: keyInput });
      if (!res.ok || !res.session) {
        setError(res.error || 'No se pudo validar la clave de acceso.');
        return;
      }
      setKeyInput('');
      onStudentAuthenticated(res.session);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al validar la clave.');
    } finally {
      setBusy(false);
    }
  };

  const handleAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminPwd || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await signInAsAdminWithPassword(adminPwd);
      if (!res.ok) {
        setError(res.error || 'Contraseña de administrador incorrecta.');
        return;
      }
      setAdminPwd('');
      onAdminAuthenticated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar como administrador.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 id="auth-modal-title" className="text-xl font-bold text-slate-900">
              Acceso a Numérica 4º
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Elige cómo deseas entrar al aula virtual.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Cerrar ventana de acceso"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Selector tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
            {emailAllowed && (
              <button
                type="button"
                onClick={() => {
                  setTab('email');
                  setError(null);
                }}
                className={`px-2.5 py-2 text-xs font-medium rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 ${
                  tab === 'email'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>Con correo</span>
              </button>
            )}
            {keyAllowed && (
              <button
                type="button"
                onClick={() => {
                  setTab('key');
                  setError(null);
                }}
                className={`px-2.5 py-2 text-xs font-medium rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 ${
                  tab === 'key'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5 shrink-0" />
                <span>Con clave</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setTab('admin');
                setError(null);
              }}
              className={`px-2.5 py-2 text-xs font-medium rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 ${
                tab === 'admin'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Profesor</span>
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 text-xs text-red-800 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {tab === 'email' && (
            <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Entra directamente indicando tu correo electrónico, sin necesidad de contraseña.
              </p>

              <div className="space-y-3">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 mb-1">
                    Correo electrónico del alumno
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="alumno@instituto.es"
                    autoComplete="email"
                    required
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <label htmlFor="login-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Nombre y apellidos (opcional si ya estás registrado)
                  </label>
                  <input
                    id="login-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Tu nombre en clase"
                    maxLength={60}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy || !emailInput.trim()}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-lg transition-colors"
              >
                {busy ? 'Conectando...' : 'Entrar con mi correo'}
              </button>
            </form>
          )}

          {tab === 'key' && (
            <form onSubmit={(e) => void handleKeySubmit(e)} className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Introduce la clave individual asignada por tu profesor desde el panel de control.
              </p>

              <div>
                <label htmlFor="login-key" className="block text-xs font-medium text-slate-700 mb-1">
                  Clave de acceso del alumno
                </label>
                <input
                  id="login-key"
                  type="text"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="Ej. 4E-XXXXXX"
                  autoComplete="off"
                  maxLength={32}
                  required
                  className="w-full px-3.5 py-2.5 font-mono text-sm uppercase border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <button
                type="submit"
                disabled={busy || !keyInput.trim()}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-lg transition-colors"
              >
                {busy ? 'Validando clave...' : 'Entrar con clave'}
              </button>
            </form>
          )}

          {tab === 'admin' && (
            <form onSubmit={(e) => void handleAdminSubmit(e)} className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Introduce la contraseña de profesor/administrador para gestionar alumnos, claves y ranking.
              </p>

              <div>
                <label htmlFor="login-admin-pwd" className="block text-xs font-medium text-slate-700 mb-1">
                  Contraseña de administrador
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-admin-pwd"
                    type="password"
                    value={adminPwd}
                    onChange={(e) => setAdminPwd(e.target.value)}
                    autoComplete="off"
                    required
                    className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy || !adminPwd}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-lg transition-colors"
              >
                {busy ? 'Verificando...' : 'Entrar al panel de administración'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
