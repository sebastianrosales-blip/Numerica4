import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { AdminMistakesTab } from './AdminMistakesTab';
import { getEffectiveStudentAuthMode } from '../services/academicSync';
import {
  assignStudentAccessKey,
  changeAdminPassword,
  deleteStudentAccount,
  importStudentsRoster,
  lockAdminSession,
  resetAllScoreboards,
  resetStudentScoreboard,
  setStudentRankingVisibility,
  signInAsAdminWithPassword,
  subscribeAllLeaderboardAdmin,
  subscribeAllRoster,
  subscribeAllUsers,
  syncRosterIndexes,
  updateAppConfig,
} from '../services/adminService';
import {
  AppConfig,
  LeaderboardEntry,
  StudentAuthMode,
  StudentRosterEntry,
  UserProfile,
} from '../types/math';

interface AdminPageProps {
  authUid: string | null;
  appConfig: AppConfig;
  adminUnlocked: boolean;
  onAdminUnlocked: () => void;
  onAdminLocked: () => void;
}

type AdminTab = 'participants' | 'mistakes' | 'import' | 'settings';

interface MergedParticipant {
  key: string;
  email: string;
  displayName: string;
  uid?: string;
  rosterId?: string;
  accessKey: string;
  rankingVisible: boolean;
  xp: number;
  level: number;
  totalAttempts: number;
  totalCorrect: number;
  hasAccount: boolean;
}

function parseBulkLines(rawText: string): {
  valid: { email: string; displayName: string; accessKey?: string }[];
  invalidLines: number[];
} {
  const lines = rawText.split(/\r?\n/);
  const valid: { email: string; displayName: string; accessKey?: string }[] = [];
  const invalidLines: number[] = [];

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) return;

    const sep = line.includes(';') ? ';' : ',';
    const parts = line.split(sep);
    if (parts.length < 2) {
      invalidLines.push(idx + 1);
      return;
    }

    const email = parts[0].trim().toLowerCase();
    const displayName = parts[1].trim().replace(/^["']|["']$/g, '');
    const customKey = parts[2]?.trim().replace(/^["']|["']$/g, '');

    if (
      idx === 0 &&
      (email === 'correo' || email === 'email') &&
      (displayName.toLowerCase() === 'nombre' || displayName.toLowerCase() === 'name')
    ) {
      return;
    }

    const emailValid = email === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValid || !displayName) {
      invalidLines.push(idx + 1);
      return;
    }

    valid.push({
      email,
      displayName: displayName.slice(0, 60),
      accessKey: customKey ? customKey.slice(0, 32).toUpperCase() : undefined,
    });
  });

  return { valid, invalidLines };
}

export function AdminPage({
  authUid,
  appConfig,
  adminUnlocked,
  onAdminUnlocked,
  onAdminLocked,
}: AdminPageProps) {
  const [passwordInput, setPasswordInput] = useState('');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlockBusy, setUnlockBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('participants');
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [rosterList, setRosterList] = useState<StudentRosterEntry[]>([]);
  const [lbList, setLbList] = useState<LeaderboardEntry[]>([]);
  const syncedIndexSignatureRef = useRef<string>('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusNotice, setStatusNotice] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [confirmResetKey, setConfirmResetKey] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [busyRowKey, setBusyRowKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [editingKeyTarget, setEditingKeyTarget] = useState<string | null>(null);
  const [editingKeyValue, setEditingKeyValue] = useState('');

  // Individual import
  const [singleEmail, setSingleEmail] = useState('');
  const [singleName, setSingleName] = useState('');
  const [singleKeyMode, setSingleKeyMode] = useState<'auto' | 'manual'>('auto');
  const [singleManualKey, setSingleManualKey] = useState('');
  const [singleResult, setSingleResult] = useState<StudentRosterEntry | null>(null);
  const [importingSingle, setImportingSingle] = useState(false);

  // Bulk import
  const [bulkText, setBulkText] = useState('');
  const [bulkResult, setBulkResult] = useState<StudentRosterEntry[]>([]);
  const [importingBulk, setImportingBulk] = useState(false);
  const [copiedBulkCsv, setCopiedBulkCsv] = useState(false);

  // Admin password change
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdFeedback, setPwdFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [savingPwd, setSavingPwd] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);

  const effectiveAuthMode = getEffectiveStudentAuthMode(appConfig);

  useEffect(() => {
    if (!adminUnlocked || !authUid) {
      setUsersList([]);
      setRosterList([]);
      setLbList([]);
      return;
    }

    const unsubUsers = subscribeAllUsers(setUsersList);
    const unsubRoster = subscribeAllRoster(setRosterList);
    const unsubLb = subscribeAllLeaderboardAdmin(setLbList);

    return () => {
      unsubUsers();
      unsubRoster();
      unsubLb();
    };
  }, [adminUnlocked, authUid]);

  useEffect(() => {
    if (!adminUnlocked || (rosterList.length === 0 && usersList.length === 0)) return;
    const signature = [
      ...rosterList.map((r) => `${r.rosterId}:${r.email}:${r.accessKey}:${r.rankingVisible}`),
      ...usersList.map((u) => `${u.uid}:${u.email}:${u.rankingVisible}`),
    ].join('|');
    if (syncedIndexSignatureRef.current === signature) return;
    syncedIndexSignatureRef.current = signature;
    void syncRosterIndexes(rosterList, usersList);
  }, [adminUnlocked, rosterList, usersList]);

  const participants = useMemo<MergedParticipant[]>(() => {
    const map = new Map<string, MergedParticipant>();
    const lbByUid = new Map<string, LeaderboardEntry>();
    for (const lb of lbList) {
      lbByUid.set(lb.uid, lb);
    }

    const userByEmail = new Map<string, UserProfile>();
    const userByUid = new Map<string, UserProfile>();
    for (const u of usersList) {
      userByUid.set(u.uid, u);
      if (u.email.trim()) {
        userByEmail.set(u.email.trim().toLowerCase(), u);
      }
    }

    for (const r of rosterList) {
      const email = r.email.trim().toLowerCase();
      const matchedUser =
        userByUid.get(r.rosterId) ||
        (r.linkedUid ? userByUid.get(r.linkedUid) : undefined) ||
        (email ? userByEmail.get(email) : undefined);
      const lb = matchedUser ? lbByUid.get(matchedUser.uid) : undefined;
      const visible = lb?.isPublic ?? r.rankingVisible ?? matchedUser?.rankingVisible ?? true;

      map.set(r.rosterId, {
        key: r.rosterId,
        email,
        displayName: matchedUser?.displayName || r.displayName,
        uid: matchedUser?.uid,
        rosterId: r.rosterId,
        accessKey: r.accessKey || '',
        rankingVisible: visible,
        xp: matchedUser?.xp ?? 0,
        level: matchedUser?.level ?? 1,
        totalAttempts: matchedUser?.totalAttempts ?? 0,
        totalCorrect: matchedUser?.totalCorrect ?? 0,
        hasAccount: Boolean(matchedUser),
      });
    }

    for (const u of usersList) {
      if (map.has(u.uid)) continue;
      const email = u.email.trim().toLowerCase();
      const lb = lbByUid.get(u.uid);
      map.set(u.uid, {
        key: u.uid,
        email,
        displayName: u.displayName,
        uid: u.uid,
        accessKey: u.verifiedAccessKey || '',
        rankingVisible: lb?.isPublic ?? u.rankingVisible ?? true,
        xp: u.xp,
        level: u.level,
        totalAttempts: u.totalAttempts,
        totalCorrect: u.totalCorrect,
        hasAccount: true,
      });
    }

    const all = Array.from(map.values());
    all.sort((a, b) => b.xp - a.xp || a.displayName.localeCompare(b.displayName, 'es'));
    return all;
  }, [usersList, rosterList, lbList]);

  const filteredParticipants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return participants;
    return participants.filter(
      (p) =>
        p.displayName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.accessKey.toLowerCase().includes(q)
    );
  }, [participants, searchQuery]);

  const bulkParsed = useMemo(() => parseBulkLines(bulkText), [bulkText]);

  const handleUnlockSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!passwordInput) return;
    setUnlockBusy(true);
    setUnlockError(null);
    try {
      const res = await signInAsAdminWithPassword(passwordInput);
      if (!res.ok) {
        setUnlockError(res.error || 'Contraseña de administrador incorrecta.');
      } else {
        setPasswordInput('');
        onAdminUnlocked();
      }
    } catch (err) {
      console.error(err);
      setUnlockError('No se pudo verificar la contraseña en Firebase.');
    } finally {
      setUnlockBusy(false);
    }
  };

  const handleLockPanel = async () => {
    if (authUid) {
      await lockAdminSession(authUid);
    }
    onAdminLocked();
  };

  const handleCopyText = async (keyId: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(keyId);
      setTimeout(() => setCopiedKey((prev) => (prev === keyId ? null : prev)), 1800);
    } catch {
      setStatusNotice({ type: 'err', text: 'No se pudo copiar al portapapeles.' });
    }
  };

  const handleAssignKey = async (p: MergedParticipant, customKey?: string) => {
    setBusyRowKey(p.key);
    setStatusNotice(null);
    try {
      const assigned = await assignStudentAccessKey({
        rosterId: p.rosterId || p.uid,
        email: p.email,
        displayName: p.displayName,
        customKey,
        existingRoster: rosterList,
        linkedUid: p.uid,
      });
      setEditingKeyTarget(null);
      setEditingKeyValue('');
      setStatusNotice({
        type: 'ok',
        text: `Clave actualizada para ${p.displayName}: ${assigned}`,
      });
    } catch (err) {
      console.error(err);
      setStatusNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al asignar la clave de acceso.',
      });
    } finally {
      setBusyRowKey(null);
    }
  };

  const handleToggleStudentRanking = async (p: MergedParticipant) => {
    setBusyRowKey(p.key);
    setStatusNotice(null);
    try {
      await setStudentRankingVisibility({
        uid: p.uid,
        rosterId: p.rosterId,
        accessKey: p.accessKey,
        email: p.email,
        displayName: p.displayName,
        visible: !p.rankingVisible,
      });
      setStatusNotice({
        type: 'ok',
        text: `${p.displayName} ahora está ${!p.rankingVisible ? 'visible en' : 'oculto del'} el ranking.`,
      });
    } catch (err) {
      console.error(err);
      setStatusNotice({ type: 'err', text: 'No se pudo cambiar la visibilidad en el ranking.' });
    } finally {
      setBusyRowKey(null);
    }
  };

  const handleResetOne = async (p: MergedParticipant) => {
    if (!p.uid) return;
    setBusyRowKey(p.key);
    setStatusNotice(null);
    try {
      await resetStudentScoreboard(p.uid);
      setConfirmResetKey(null);
      setStatusNotice({
        type: 'ok',
        text: `Marcador de ${p.displayName} reiniciado a 0 XP.`,
      });
    } catch (err) {
      console.error(err);
      setStatusNotice({ type: 'err', text: 'No se pudo reiniciar el marcador.' });
    } finally {
      setBusyRowKey(null);
    }
  };

  const handleResetAll = async () => {
    const uids = participants.filter((p) => p.uid).map((p) => p.uid as string);
    setBusyRowKey('__ALL__');
    setStatusNotice(null);
    try {
      await resetAllScoreboards(uids);
      setConfirmResetAll(false);
      setStatusNotice({
        type: 'ok',
        text: `Se han reiniciado los marcadores de ${uids.length} cuentas.`,
      });
    } catch (err) {
      console.error(err);
      setStatusNotice({ type: 'err', text: 'Error al reiniciar todos los marcadores.' });
    } finally {
      setBusyRowKey(null);
    }
  };

  const handleDeleteAccount = async (p: MergedParticipant) => {
    setBusyRowKey(p.key);
    setStatusNotice(null);
    try {
      await deleteStudentAccount({
        uid: p.uid,
        rosterId: p.rosterId,
        accessKey: p.accessKey,
        email: p.email,
      });
      setConfirmDeleteKey(null);
      setStatusNotice({
        type: 'ok',
        text: `Cuenta de ${p.displayName} eliminada correctamente.`,
      });
    } catch (err) {
      console.error(err);
      setStatusNotice({ type: 'err', text: 'Error al eliminar la cuenta del participante.' });
    } finally {
      setBusyRowKey(null);
    }
  };

  const handleSingleImport = async (e: FormEvent) => {
    e.preventDefault();
    const email = singleEmail.trim().toLowerCase();
    const displayName = singleName.trim();
    const manualKey = singleKeyMode === 'manual' ? singleManualKey.trim().toUpperCase() : undefined;

    if (!displayName) {
      setStatusNotice({ type: 'err', text: 'Introduce el nombre del alumno.' });
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatusNotice({ type: 'err', text: 'El formato del correo electrónico no es válido.' });
      return;
    }
    if (singleKeyMode === 'manual' && (!manualKey || manualKey.length < 2)) {
      setStatusNotice({
        type: 'err',
        text: 'Introduce una clave manual de al menos 2 caracteres.',
      });
      return;
    }

    setImportingSingle(true);
    setStatusNotice(null);
    try {
      const imported = await importStudentsRoster({
        rows: [{ email, displayName, accessKey: manualKey }],
        existingRoster: rosterList,
        existingUsers: usersList,
      });
      setSingleResult(imported[0] ?? null);
      setSingleEmail('');
      setSingleName('');
      setSingleManualKey('');
      setStatusNotice({
        type: 'ok',
        text: `Alumno ${displayName} guardado con clave ${imported[0]?.accessKey || ''}.`,
      });
    } catch (err) {
      console.error(err);
      setStatusNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'No se pudo dar de alta al alumno.',
      });
    } finally {
      setImportingSingle(false);
    }
  };

  const handleBulkImport = async () => {
    if (bulkParsed.valid.length === 0) return;
    setImportingBulk(true);
    setStatusNotice(null);
    try {
      const imported = await importStudentsRoster({
        rows: bulkParsed.valid,
        existingRoster: rosterList,
        existingUsers: usersList,
      });
      setBulkResult(imported);
      setBulkText('');
      setStatusNotice({
        type: 'ok',
        text: `Se han importado ${imported.length} alumnos con sus claves asignadas.`,
      });
    } catch (err) {
      console.error(err);
      setStatusNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error durante la importación masiva.',
      });
    } finally {
      setImportingBulk(false);
    }
  };

  const handleCsvUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBulkText(reader.result);
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const csvCell = (val: string) => {
    const clean = val.replace(/"/g, '""');
    return /[,"\n\r]/.test(clean) ? `"${clean}"` : clean;
  };

  const buildCsvContent = (rows: StudentRosterEntry[]) => {
    const header = 'correo,nombre,clave_acceso';
    const body = rows.map(
      (r) => `${csvCell(r.email)},${csvCell(r.displayName)},${csvCell(r.accessKey)}`
    );
    return [header, ...body].join('\n');
  };

  const handleDownloadCsv = (rows: StudentRosterEntry[]) => {
    const blob = new Blob([buildCsvContent(rows)], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alumnos_claves_numerica_4eso.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpdateConfig = async (next: {
    studentAuthMode?: StudentAuthMode;
    showRankingToStudents?: boolean;
  }) => {
    if (!authUid) return;
    setSavingConfig(true);
    setStatusNotice(null);
    try {
      await updateAppConfig({
        studentAuthMode: next.studentAuthMode ?? effectiveAuthMode,
        showRankingToStudents:
          next.showRankingToStudents ?? appConfig.showRankingToStudents,
        adminUid: authUid,
      });
      setStatusNotice({ type: 'ok', text: 'Configuración guardada en tiempo real.' });
    } catch (err) {
      console.error(err);
      setStatusNotice({ type: 'err', text: 'Error al guardar la configuración.' });
    } finally {
      setSavingConfig(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!authUid) return;
    setPwdFeedback(null);
    if (newPwd !== confirmPwd) {
      setPwdFeedback({ type: 'err', text: 'Las contraseñas nuevas no coinciden.' });
      return;
    }
    setSavingPwd(true);
    try {
      const res = await changeAdminPassword({
        currentPassword: currentPwd,
        newPassword: newPwd,
        adminUid: authUid,
      });
      if (!res.ok) {
        setPwdFeedback({ type: 'err', text: res.error || 'No se pudo cambiar la contraseña.' });
      } else {
        setCurrentPwd('');
        setNewPwd('');
        setConfirmPwd('');
        setPwdFeedback({
          type: 'ok',
          text: 'Contraseña de administrador actualizada correctamente.',
        });
      }
    } catch (err) {
      console.error(err);
      setPwdFeedback({ type: 'err', text: 'Error al actualizar la contraseña.' });
    } finally {
      setSavingPwd(false);
    }
  };

  if (!adminUnlocked) {
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 py-16">
        <form
          onSubmit={(e) => void handleUnlockSubmit(e)}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-5"
        >
          <div className="space-y-1.5 text-center">
            <Lock className="w-9 h-9 text-indigo-700 dark:text-indigo-400 mx-auto" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Acceso de profesor / admin</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Introduce la contraseña de administración para gestionar el aula.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-unlock-pwd" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              Contraseña de administrador
            </label>
            <input
              id="admin-unlock-pwd"
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              autoComplete="off"
              required
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
            />
          </div>

          {unlockError && (
            <div className="flex items-center gap-2 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>{unlockError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={unlockBusy || !passwordInput}
            className="w-full py-2.5 px-4 text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-lg transition-colors"
          >
            {unlockBusy ? 'Verificando...' : 'Desbloquear panel'}
          </button>
        </form>
      </div>
    );
  }

  const totalKeysAssigned = participants.filter((p) => p.accessKey.length > 0).length;
  const totalRankingVisible = participants.filter((p) => p.rankingVisible).length;
  const totalClassXp = participants.reduce((acc, p) => acc + p.xp, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
            Administración docente · Sesión verificada
          </p>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Panel de control del aula
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Gestiona cuentas de alumnos, claves manuales o automáticas, importación de listados, marcadores y visibilidad del ranking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleLockPanel()}
          className="self-start md:self-auto px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors inline-flex items-center gap-2 shrink-0"
        >
          <Lock className="w-4 h-4" />
          Bloquear panel
        </button>
      </div>

      {/* Summary KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-500">Participantes</p>
          <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {participants.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-500">Claves asignadas</p>
          <p className="font-mono text-2xl font-bold text-indigo-700 tabular-nums">
            {totalKeysAssigned}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-500">En clasificación</p>
          <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {appConfig.showRankingToStudents ? totalRankingVisible : 'Oculta'}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-500">XP acumulado total</p>
          <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {totalClassXp}
          </p>
        </div>
      </div>

      {/* Status notice */}
      {statusNotice && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-4 ${
            statusNotice.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusNotice.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-red-700 shrink-0" />
            )}
            <span>{statusNotice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-xs font-medium underline shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Navigation tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('participants')}
          className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-2 ${
            activeTab === 'participants'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          Participantes y marcadores
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('mistakes')}
          className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-2 ${
            activeTab === 'mistakes'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Fallos y notas
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('import')}
          className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-2 ${
            activeTab === 'import'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          Alta y claves
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-2 ${
            activeTab === 'settings'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Shield className="w-4 h-4" />
          Acceso, ranking y seguridad
        </button>
      </div>

      {/* TAB: FALLOS Y NOTAS */}
      {activeTab === 'mistakes' && (
        <AdminMistakesTab usersList={usersList} rosterList={rosterList} />
      )}

      {/* TAB 1: PARTICIPANTS */}
      {activeTab === 'participants' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, correo o clave..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {participants.some((p) => p.rosterId && p.accessKey) && (
                <button
                  type="button"
                  onClick={() => handleDownloadCsv(rosterList.filter((r) => r.accessKey))}
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors inline-flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  Exportar claves CSV
                </button>
              )}

              {!confirmResetAll ? (
                <button
                  type="button"
                  disabled={busyRowKey === '__ALL__' || usersList.length === 0}
                  onClick={() => setConfirmResetAll(true)}
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 disabled:opacity-50 rounded-lg transition-colors inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reiniciar todos los marcadores
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-amber-50 border border-amber-300 rounded-lg px-3 py-1.5 text-xs">
                  <span className="font-medium text-amber-900">¿Reiniciar todos a 0 XP?</span>
                  <button
                    type="button"
                    onClick={() => void handleResetAll()}
                    disabled={busyRowKey === '__ALL__'}
                    className="px-2.5 py-1 bg-amber-700 text-white rounded font-medium hover:bg-amber-800"
                  >
                    {busyRowKey === '__ALL__' ? 'Reiniciando...' : 'Confirmar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetAll(false)}
                    className="px-2 py-1 text-slate-600 hover:text-slate-900"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            {filteredParticipants.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-600">
                No hay participantes que coincidan con el filtro actual.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3.5 px-4">Participante</th>
                      <th className="py-3.5 px-4">Clave de acceso</th>
                      <th className="py-3.5 px-4">Marcador</th>
                      <th className="py-3.5 px-4">Ranking</th>
                      <th className="py-3.5 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredParticipants.map((p) => {
                      const isBusy = busyRowKey === p.key;
                      const isEditing = editingKeyTarget === p.key;
                      const isConfirmReset = confirmResetKey === p.key;
                      const isConfirmDelete = confirmDeleteKey === p.key;

                      return (
                        <tr key={p.key} className="hover:bg-slate-50/70 align-middle">
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-slate-900">{p.displayName}</div>
                            <div className="text-xs text-slate-500">
                              {p.email || 'Solo acceso por clave'}
                              <span aria-hidden="true"> · </span>
                              <span>
                                {p.hasAccount ? 'Cuenta activa' : 'Pendiente de primer acceso'}
                              </span>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            {isEditing ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  void handleAssignKey(p, editingKeyValue);
                                }}
                                className="flex items-center gap-1.5"
                              >
                                <input
                                  type="text"
                                  value={editingKeyValue}
                                  onChange={(e) => setEditingKeyValue(e.target.value)}
                                  maxLength={32}
                                  placeholder="Nueva clave"
                                  className="w-28 px-2 py-1 text-xs font-mono uppercase border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-600"
                                />
                                <button
                                  type="submit"
                                  disabled={isBusy || editingKeyValue.trim().length < 2}
                                  className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded"
                                  title="Guardar clave"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingKeyTarget(null)}
                                  className="p-1.5 text-slate-500 hover:bg-slate-100 rounded"
                                  title="Cancelar"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </form>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-xs sm:text-sm text-slate-800">
                                  {p.accessKey || 'Sin clave'}
                                </span>
                                {p.accessKey && (
                                  <button
                                    type="button"
                                    onClick={() => void handleCopyText(p.key, p.accessKey)}
                                    className="p-1 text-slate-500 hover:text-indigo-700 rounded"
                                    title="Copiar clave"
                                  >
                                    {copiedKey === p.key ? (
                                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleAssignKey(p)}
                                  className="p-1 text-slate-500 hover:text-indigo-700 rounded"
                                  title="Generar clave automática"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setEditingKeyTarget(p.key);
                                    setEditingKeyValue(p.accessKey);
                                  }}
                                  className="p-1 text-slate-500 hover:text-indigo-700 rounded"
                                  title="Asignar clave manualmente"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>

                          <td className="py-3.5 px-4 font-mono text-xs text-slate-700 tabular-nums">
                            {p.hasAccount ? (
                              <span>
                                Niv. {p.level} · {p.xp} XP · {p.totalCorrect}/{p.totalAttempts}
                              </span>
                            ) : (
                              <span className="text-slate-400">Sin actividad</span>
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleToggleStudentRanking(p)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                                p.rankingVisible
                                  ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                  : 'bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-800'
                              }`}
                            >
                              {p.rankingVisible ? (
                                <>
                                  <Eye className="w-3.5 h-3.5 text-emerald-600" />
                                  Visible
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                                  Oculto
                                </>
                              )}
                            </button>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              {p.uid &&
                                (isConfirmReset ? (
                                  <span className="inline-flex items-center gap-1 text-xs bg-amber-50 border border-amber-200 rounded-lg px-2 py-1">
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => void handleResetOne(p)}
                                      className="font-semibold text-amber-800 hover:underline"
                                    >
                                      Confirmar 0 XP
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmResetKey(null)}
                                      className="text-slate-500 hover:text-slate-800 ml-1"
                                    >
                                      No
                                    </button>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => {
                                      setConfirmDeleteKey(null);
                                      setConfirmResetKey(p.key);
                                    }}
                                    className="px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition-colors inline-flex items-center gap-1"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    Reiniciar
                                  </button>
                                ))}

                              {isConfirmDelete ? (
                                <span className="inline-flex items-center gap-1 text-xs bg-red-50 border border-red-200 rounded-lg px-2 py-1">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleDeleteAccount(p)}
                                    className="font-semibold text-red-700 hover:underline"
                                  >
                                    Eliminar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteKey(null)}
                                    className="text-slate-500 hover:text-slate-800 ml-1"
                                  >
                                    No
                                  </button>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setConfirmResetKey(null);
                                    setConfirmDeleteKey(p.key);
                                  }}
                                  className="px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors inline-flex items-center gap-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  Eliminar
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: IMPORT STUDENTS & ASSIGN KEYS */}
      {activeTab === 'import' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Individual */}
          <form
            onSubmit={(e) => void handleSingleImport(e)}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-slate-900">Alta individual de alumno</h2>
              <p className="text-sm text-slate-600">
                Adjudica una clave de forma automática o manual. El correo es opcional si el alumno solo usará su clave.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="single-name" className="block text-xs font-medium text-slate-700 mb-1">
                  Nombre completo
                </label>
                <input
                  id="single-name"
                  type="text"
                  value={singleName}
                  onChange={(e) => setSingleName(e.target.value)}
                  placeholder="Lucía Fernández"
                  maxLength={60}
                  required
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label htmlFor="single-email" className="block text-xs font-medium text-slate-700 mb-1">
                  Correo electrónico (opcional)
                </label>
                <input
                  id="single-email"
                  type="email"
                  value={singleEmail}
                  onChange={(e) => setSingleEmail(e.target.value)}
                  placeholder="alumno@instituto.es"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="space-y-2 pt-1">
                <span className="block text-xs font-medium text-slate-700">
                  Asignación de clave de acceso
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSingleKeyMode('auto')}
                    className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors ${
                      singleKeyMode === 'auto'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Automática
                  </button>
                  <button
                    type="button"
                    onClick={() => setSingleKeyMode('manual')}
                    className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors ${
                      singleKeyMode === 'manual'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Manual
                  </button>
                </div>

                {singleKeyMode === 'manual' && (
                  <input
                    type="text"
                    value={singleManualKey}
                    onChange={(e) => setSingleManualKey(e.target.value)}
                    placeholder="Escribe la clave (ej. CLAVE4A)"
                    maxLength={32}
                    required
                    className="w-full px-3.5 py-2 font-mono text-sm uppercase border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={importingSingle}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-lg transition-colors inline-flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              {importingSingle ? 'Guardando...' : 'Dar de alta y asignar clave'}
            </button>

            {singleResult && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-sm">
                <p className="font-medium text-slate-900">{singleResult.displayName}</p>
                <p className="text-xs text-slate-600">
                  {singleResult.email || 'Solo acceso por clave'}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono font-semibold text-indigo-700">
                    Clave: {singleResult.accessKey}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyText('single-res', singleResult.accessKey)}
                    className="text-xs font-medium text-indigo-700 hover:underline inline-flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedKey === 'single-res' ? 'Copiada' : 'Copiar clave'}
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Bulk import */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-slate-900">
                  Importación masiva (correo,nombre[,clave])
                </h2>
                <p className="text-sm text-slate-600">
                  Pega una línea por alumno o sube un CSV/TXT. Si omites la tercera columna se genera una clave automática (también puedes dejar vacío el correo usando <code className="font-mono">,Nombre,Clave</code>).
                </p>
              </div>
              <label className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer inline-flex items-center gap-1.5 shrink-0 self-start">
                <Upload className="w-3.5 h-3.5" />
                Cargar archivo
                <input
                  type="file"
                  accept=".csv,.txt,text/csv,text/plain"
                  onChange={handleCsvUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="space-y-2">
              <textarea
                rows={7}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={'ana.lopez@instituto.es,Ana López\ncarlos.perez@instituto.es,Carlos Pérez,CARLOS4E\n,Marta Sánchez,MARTA4A'}
                className="w-full px-3.5 py-2.5 font-mono text-xs sm:text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
                <span>
                  {bulkParsed.valid.length} registros válidos detectados
                  {bulkParsed.invalidLines.length > 0 &&
                    ` · ${bulkParsed.invalidLines.length} líneas con formato incorrecto (líneas ${bulkParsed.invalidLines.slice(0, 5).join(', ')})`}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={importingBulk || bulkParsed.valid.length === 0}
              onClick={() => void handleBulkImport()}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 rounded-lg transition-colors"
            >
              {importingBulk
                ? 'Importando alumnos...'
                : `Importar ${bulkParsed.valid.length} alumnos y asignar claves`}
            </button>

            {bulkResult.length > 0 && (
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Claves adjudicadas ({bulkResult.length})
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void (async () => {
                          try {
                            await navigator.clipboard.writeText(buildCsvContent(bulkResult));
                            setCopiedBulkCsv(true);
                            setTimeout(() => setCopiedBulkCsv(false), 1800);
                          } catch {
                            setStatusNotice({
                              type: 'err',
                              text: 'No se pudo copiar la tabla al portapapeles.',
                            });
                          }
                        })();
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedBulkCsv ? 'Copiado' : 'Copiar tabla'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadCsv(bulkResult)}
                      className="px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Descargar CSV
                    </button>
                  </div>
                </div>
                <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-200 text-xs">
                  {bulkResult.map((r) => (
                    <div key={r.rosterId} className="px-3 py-2 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-medium text-slate-900">{r.displayName}</span>
                        <span className="text-slate-500 ml-2">
                          {r.email || 'Solo acceso por clave'}
                        </span>
                      </div>
                      <span className="font-mono font-semibold text-indigo-700 shrink-0">
                        {r.accessKey}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ACCESS MODE, RANKING & ADMIN PASSWORD */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* Login mode */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-slate-900">
                  Formas de entrada de los alumnos
                </h2>
                <p className="text-sm text-slate-600">
                  Por defecto están activas ambas vías: acceso solo con correo electrónico (sin contraseña) o solo con el código adjudicado.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  disabled={savingConfig}
                  onClick={() => void handleUpdateConfig({ studentAuthMode: 'both' })}
                  className={`p-4 text-left rounded-xl border transition-colors space-y-1 ${
                    effectiveAuthMode === 'both'
                      ? 'border-indigo-600 ring-1 ring-indigo-600 bg-indigo-50/40'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="text-sm font-semibold text-slate-900">Correo o código</div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    El alumno elige si entra solo con su correo o solo con su código.
                  </p>
                </button>

                <button
                  type="button"
                  disabled={savingConfig}
                  onClick={() => void handleUpdateConfig({ studentAuthMode: 'email_only' })}
                  className={`p-4 text-left rounded-xl border transition-colors space-y-1 ${
                    effectiveAuthMode === 'email_only'
                      ? 'border-indigo-600 ring-1 ring-indigo-600 bg-indigo-50/40'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="text-sm font-semibold text-slate-900">Solo correo</div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Únicamente permite entrar escribiendo el correo electrónico.
                  </p>
                </button>

                <button
                  type="button"
                  disabled={savingConfig}
                  onClick={() => void handleUpdateConfig({ studentAuthMode: 'key_only' })}
                  className={`p-4 text-left rounded-xl border transition-colors space-y-1 ${
                    effectiveAuthMode === 'key_only'
                      ? 'border-indigo-600 ring-1 ring-indigo-600 bg-indigo-50/40'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="text-sm font-semibold text-slate-900">Solo código</div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Exige entrar con el código individual adjudicado en este panel.
                  </p>
                </button>
              </div>
            </div>

            {/* Global ranking visibility */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-slate-900">
                  Visibilidad global del ranking
                </h2>
                <p className="text-sm text-slate-600">
                  Muestra u oculta por completo la tabla de clasificación global a todos los alumnos.
                </p>
              </div>

              <button
                type="button"
                disabled={savingConfig}
                onClick={() =>
                  void handleUpdateConfig({
                    showRankingToStudents: !appConfig.showRankingToStudents,
                  })
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2 shrink-0 ${
                  appConfig.showRankingToStudents
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                    : 'bg-slate-200 hover:bg-slate-300 text-slate-900'
                }`}
              >
                {appConfig.showRankingToStudents ? (
                  <>
                    <Eye className="w-4 h-4" />
                    Ranking visible para alumnos
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4" />
                    Ranking oculto para alumnos
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Admin password change */}
          <form
            onSubmit={(e) => void handleChangePassword(e)}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-slate-900">
                Cambiar contraseña de administrador
              </h2>
              <p className="text-sm text-slate-600">
                Actualiza la contraseña necesaria para entrar como profesor o administrador.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="pwd-current" className="block text-xs font-medium text-slate-700 mb-1">
                  Contraseña actual
                </label>
                <input
                  id="pwd-current"
                  type="password"
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  autoComplete="off"
                  required
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label htmlFor="pwd-new" className="block text-xs font-medium text-slate-700 mb-1">
                  Nueva contraseña
                </label>
                <input
                  id="pwd-new"
                  type="password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  autoComplete="new-password"
                  minLength={3}
                  maxLength={64}
                  required
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label htmlFor="pwd-confirm" className="block text-xs font-medium text-slate-700 mb-1">
                  Confirmar nueva contraseña
                </label>
                <input
                  id="pwd-confirm"
                  type="password"
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  autoComplete="new-password"
                  minLength={3}
                  maxLength={64}
                  required
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            {pwdFeedback && (
              <div
                className={`flex items-center gap-2 text-xs rounded-lg border px-3 py-2 ${
                  pwdFeedback.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {pwdFeedback.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{pwdFeedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={savingPwd || !currentPwd || !newPwd || !confirmPwd}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 rounded-lg transition-colors"
            >
              {savingPwd ? 'Guardando...' : 'Actualizar contraseña'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
