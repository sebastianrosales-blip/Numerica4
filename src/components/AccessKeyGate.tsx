import { FormEvent, useState } from 'react';
import { KeyRound, XCircle } from 'lucide-react';
import { verifyStudentAccessKey } from '../services/academicSync';

interface AccessKeyGateProps {
  authUid: string;
  studentId: string;
  displayName: string;
  onVerified: () => void;
  onSignOut: () => void;
}

export function AccessKeyGate({
  authUid,
  studentId,
  displayName,
  onVerified,
  onSignOut,
}: AccessKeyGateProps) {
  const [keyInput, setKeyInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await verifyStudentAccessKey({
        authUid,
        studentId,
        enteredKey: keyInput,
      });
      if (!res.ok) {
        setError(res.error || 'No se pudo validar la clave de acceso.');
      } else {
        onVerified();
      }
    } catch (err) {
      console.error(err);
      setError('No se pudo comprobar la clave de acceso en este momento.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-16">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-5">
        <div className="text-center space-y-2">
          <KeyRound className="w-10 h-10 text-indigo-700 dark:text-indigo-400 mx-auto" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Código de acceso requerido</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            El profesor ha configurado el acceso exclusivamente mediante código individual.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
          Alumno conectado: <strong className="text-slate-900 dark:text-white">{displayName}</strong>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor="student-access-key" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Código de acceso asignado
            </label>
            <input
              id="student-access-key"
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Introduce tu código asignado"
              autoComplete="off"
              required
              className="w-full px-3.5 py-2.5 font-mono text-sm uppercase bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-red-800 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={busy || !keyInput.trim()}
              className="flex-1 py-2.5 px-4 text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-lg transition-colors"
            >
              {busy ? 'Validando...' : 'Entrar al aula'}
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="py-2.5 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              Cerrar sesión
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
