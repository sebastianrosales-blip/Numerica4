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
      <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-5">
        <div className="text-center space-y-2">
          <KeyRound className="w-10 h-10 text-indigo-700 mx-auto" />
          <h1 className="text-2xl font-bold text-slate-900">Clave de acceso requerida</h1>
          <p className="text-sm text-slate-600">
            El profesor ha configurado el acceso exclusivamente mediante clave individual.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-700">
          Alumno conectado: <strong className="text-slate-900">{displayName}</strong>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor="student-access-key" className="block text-xs font-medium text-slate-700 mb-1">
              Clave de acceso asignada
            </label>
            <input
              id="student-access-key"
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Introduce tu clave asignada"
              autoComplete="off"
              required
              className="w-full px-3.5 py-2.5 font-mono text-sm uppercase border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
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
              className="py-2.5 px-4 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cerrar sesión
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
