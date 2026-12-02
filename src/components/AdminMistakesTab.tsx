import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Download,
  RefreshCw,
  Search,
  XCircle,
} from 'lucide-react';
import { TOPIC_ORDER, TOPICS_META } from '../data/curriculum';
import { AdminMistakeEntry, fetchAllStudentsMistakes } from '../services/adminService';
import { DifficultyLevel, StudentRosterEntry, TopicId, UserProfile } from '../types/math';

interface AdminMistakesTabProps {
  usersList: UserProfile[];
  rosterList: StudentRosterEntry[];
}

type SortMode = 'avgDesc' | 'avgAsc' | 'mistakesDesc' | 'nameAsc';
type GroupMode = 'concept' | 'prompt';

interface TopicGradeStats {
  attempts: number;
  correct: number;
  mistakes: number;
  grade: number | null;
}

interface StudentAnalyticsRow {
  key: string;
  uid?: string;
  displayName: string;
  email: string;
  totalAttempts: number;
  totalCorrect: number;
  totalMistakes: number;
  accuracyPct: number | null;
  topicGrades: Record<TopicId, TopicGradeStats>;
  overallAverageGrade: number | null;
  practicedTopicsCount: number;
  recordedMistakesCount: number;
}

interface TopMistakeGroup {
  groupKey: string;
  topic: TopicId;
  level: DifficultyLevel;
  conceptTitle: string;
  samplePrompt: string;
  totalMistakes: number;
  distinctStudents: number;
  entries: AdminMistakeEntry[];
}

const TOPIC_SHORT_LABELS: Record<TopicId, string> = {
  enteros: 'Enteros',
  fracciones: 'Fracciones',
  decimales: 'Decimales',
  potencias: 'Potencias',
  raices: 'Raíces',
};

function formatGrade(grade: number | null): string {
  if (grade === null) return '—';
  return grade.toFixed(1).replace('.', ',');
}

function gradeBadgeClass(grade: number | null): string {
  if (grade === null) return 'text-slate-400';
  if (grade >= 7) return 'text-emerald-700 font-semibold';
  if (grade >= 5) return 'text-amber-700 font-semibold';
  return 'text-red-700 font-semibold';
}

function formatDateTime(ms: number): string {
  if (!ms) return '—';
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return '—';
  }
}

function csvCell(val: string | number): string {
  const clean = String(val).replace(/"/g, '""');
  return /[,"\n\r;]/.test(clean) ? `"${clean}"` : clean;
}

export function AdminMistakesTab({ usersList, rosterList }: AdminMistakesTabProps) {
  const [mistakes, setMistakes] = useState<AdminMistakeEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Top 5 / Top 10 controls
  const [topCount, setTopCount] = useState<5 | 10>(10);
  const [groupMode, setGroupMode] = useState<GroupMode>('concept');
  const [topTopicFilter, setTopTopicFilter] = useState<TopicId | 'all'>('all');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  // Student grades table controls
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('mistakesDesc');

  // Detailed student mistakes section
  const [selectedStudentId, setSelectedStudentId] = useState<string>('all');
  const [detailTopicFilter, setDetailTopicFilter] = useState<TopicId | 'all'>('all');
  const detailSectionRef = useRef<HTMLDivElement | null>(null);

  const loadMistakes = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchAllStudentsMistakes(usersList, rosterList);
      setMistakes(data);
    } catch (err) {
      console.error(err);
      setLoadError('No se pudieron cargar los fallos detallados desde Firebase.');
    } finally {
      setLoading(false);
    }
  }, [usersList, rosterList]);

  useEffect(() => {
    void loadMistakes();
  }, [loadMistakes]);

  // Count loaded mistake records per studentId
  const mistakeCountByStudentId = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of mistakes) {
      counts.set(m.studentId, (counts.get(m.studentId) ?? 0) + 1);
    }
    return counts;
  }, [mistakes]);

  // Compute per-student stats + 0-10 grades per topic + overall average
  const studentRows = useMemo<StudentAnalyticsRow[]>(() => {
    const map = new Map<string, StudentAnalyticsRow>();
    const userByUid = new Map<string, UserProfile>();
    const userByEmail = new Map<string, UserProfile>();

    for (const u of usersList) {
      userByUid.set(u.uid, u);
      if (u.email.trim()) {
        userByEmail.set(u.email.trim().toLowerCase(), u);
      }
    }

    const buildRow = (
      key: string,
      displayName: string,
      email: string,
      user?: UserProfile
    ): StudentAnalyticsRow => {
      const totalAttempts = user?.totalAttempts ?? 0;
      const totalCorrect = user?.totalCorrect ?? 0;
      const totalMistakes = Math.max(0, totalAttempts - totalCorrect);
      const accuracyPct =
        totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

      const topicGrades = {} as Record<TopicId, TopicGradeStats>;
      let sumGrades = 0;
      let practicedTopicsCount = 0;

      for (const topicId of TOPIC_ORDER) {
        const stats = user?.topicProgress?.[topicId];
        const attempts = stats?.attempts ?? 0;
        const correct = stats?.correct ?? 0;
        const topicMistakes = Math.max(0, attempts - correct);
        const grade = attempts > 0 ? (correct / attempts) * 10 : null;

        if (grade !== null) {
          sumGrades += grade;
          practicedTopicsCount += 1;
        }

        topicGrades[topicId] = {
          attempts,
          correct,
          mistakes: topicMistakes,
          grade,
        };
      }

      const overallAverageGrade =
        practicedTopicsCount > 0 ? sumGrades / practicedTopicsCount : null;

      return {
        key,
        uid: user?.uid,
        displayName,
        email,
        totalAttempts,
        totalCorrect,
        totalMistakes,
        accuracyPct,
        topicGrades,
        overallAverageGrade,
        practicedTopicsCount,
        recordedMistakesCount: user ? mistakeCountByStudentId.get(user.uid) ?? 0 : 0,
      };
    };

    for (const r of rosterList) {
      const email = r.email.trim().toLowerCase();
      const matchedUser =
        userByUid.get(r.rosterId) ||
        (r.linkedUid ? userByUid.get(r.linkedUid) : undefined) ||
        (email ? userByEmail.get(email) : undefined);

      map.set(
        r.rosterId,
        buildRow(
          r.rosterId,
          matchedUser?.displayName || r.displayName,
          email,
          matchedUser
        )
      );
    }

    for (const u of usersList) {
      if (map.has(u.uid)) continue;
      const alreadyMatched = Array.from(map.values()).some((row) => row.uid === u.uid);
      if (alreadyMatched) continue;
      map.set(
        u.uid,
        buildRow(u.uid, u.displayName, u.email.trim().toLowerCase(), u)
      );
    }

    return Array.from(map.values());
  }, [usersList, rosterList, mistakeCountByStudentId]);

  const filteredStudentRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? studentRows.filter(
          (s) =>
            s.displayName.toLowerCase().includes(q) ||
            s.email.toLowerCase().includes(q)
        )
      : [...studentRows];

    list.sort((a, b) => {
      if (sortMode === 'avgDesc') {
        const ga = a.overallAverageGrade ?? -1;
        const gb = b.overallAverageGrade ?? -1;
        return gb - ga || b.totalCorrect - a.totalCorrect || a.displayName.localeCompare(b.displayName, 'es');
      }
      if (sortMode === 'avgAsc') {
        const ga = a.overallAverageGrade ?? 99;
        const gb = b.overallAverageGrade ?? 99;
        return ga - gb || b.totalMistakes - a.totalMistakes || a.displayName.localeCompare(b.displayName, 'es');
      }
      if (sortMode === 'mistakesDesc') {
        return b.totalMistakes - a.totalMistakes || b.totalAttempts - a.totalAttempts || a.displayName.localeCompare(b.displayName, 'es');
      }
      return a.displayName.localeCompare(b.displayName, 'es');
    });

    return list;
  }, [studentRows, searchQuery, sortMode]);

  // Aggregate Top 5 / Top 10 most frequent mistakes across all students
  const topMistakeGroups = useMemo<TopMistakeGroup[]>(() => {
    const source =
      topTopicFilter === 'all'
        ? mistakes
        : mistakes.filter((m) => m.topic === topTopicFilter);

    const groups = new Map<
      string,
      {
        topic: TopicId;
        level: DifficultyLevel;
        conceptTitle: string;
        samplePrompt: string;
        studentIds: Set<string>;
        entries: AdminMistakeEntry[];
      }
    >();

    for (const m of source) {
      const key =
        groupMode === 'concept'
          ? `${m.topic}::L${m.level}::${m.conceptTag || m.conceptTitle}`
          : `${m.topic}::L${m.level}::${m.exercisePrompt}`;

      let existing = groups.get(key);
      if (!existing) {
        existing = {
          topic: m.topic,
          level: m.level,
          conceptTitle: m.conceptTitle || TOPICS_META[m.topic]?.title || m.topic,
          samplePrompt: m.exercisePrompt,
          studentIds: new Set<string>(),
          entries: [],
        };
        groups.set(key, existing);
      }
      existing.studentIds.add(m.studentId);
      existing.entries.push(m);
    }

    const sorted: TopMistakeGroup[] = Array.from(groups.entries()).map(
      ([groupKey, g]) => ({
        groupKey,
        topic: g.topic,
        level: g.level,
        conceptTitle: g.conceptTitle,
        samplePrompt: g.samplePrompt,
        totalMistakes: g.entries.length,
        distinctStudents: g.studentIds.size,
        entries: g.entries,
      })
    );

    sorted.sort(
      (a, b) =>
        b.totalMistakes - a.totalMistakes ||
        b.distinctStudents - a.distinctStudents
    );

    return sorted.slice(0, topCount);
  }, [mistakes, topTopicFilter, groupMode, topCount]);

  // Expand the top 3 groups automatically when the list changes
  useEffect(() => {
    const initial: Record<string, boolean> = {};
    topMistakeGroups.slice(0, 3).forEach((g) => {
      initial[g.groupKey] = true;
    });
    setExpandedGroups(initial);
  }, [topMistakeGroups]);

  const activeStudentsForSelect = useMemo(
    () =>
      studentRows
        .filter((s) => Boolean(s.uid))
        .sort((a, b) => a.displayName.localeCompare(b.displayName, 'es')),
    [studentRows]
  );

  const selectedStudentRow = useMemo(
    () =>
      selectedStudentId === 'all'
        ? null
        : studentRows.find((s) => s.uid === selectedStudentId) ?? null,
    [studentRows, selectedStudentId]
  );

  const filteredDetailMistakes = useMemo(() => {
    return mistakes.filter((m) => {
      if (selectedStudentId !== 'all' && m.studentId !== selectedStudentId) {
        return false;
      }
      if (detailTopicFilter !== 'all' && m.topic !== detailTopicFilter) {
        return false;
      }
      return true;
    });
  }, [mistakes, selectedStudentId, detailTopicFilter]);

  const classSummary = useMemo(() => {
    let totalAttempts = 0;
    let totalCorrect = 0;
    let sumAvg = 0;
    let countWithGrades = 0;

    for (const s of studentRows) {
      totalAttempts += s.totalAttempts;
      totalCorrect += s.totalCorrect;
      if (s.overallAverageGrade !== null) {
        sumAvg += s.overallAverageGrade;
        countWithGrades += 1;
      }
    }

    return {
      totalAttempts,
      totalCorrect,
      totalMistakes: Math.max(0, totalAttempts - totalCorrect),
      classAvgGrade: countWithGrades > 0 ? sumAvg / countWithGrades : null,
      countWithGrades,
    };
  }, [studentRows]);

  const handleSelectStudentForMistakes = (uid?: string) => {
    if (!uid) return;
    setSelectedStudentId(uid);
    detailSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleExportGradesCsv = () => {
    const header = [
      'Alumno',
      'Correo',
      'Intentos',
      'Aciertos',
      'Fallos',
      'Porcentaje_Acierto',
      'Nota_Enteros',
      'Nota_Fracciones',
      'Nota_Decimales',
      'Nota_Potencias',
      'Nota_Raices',
      'Nota_Media_Global',
    ].join(',');

    const lines = filteredStudentRows.map((s) =>
      [
        csvCell(s.displayName),
        csvCell(s.email || 'Solo clave'),
        s.totalAttempts,
        s.totalCorrect,
        s.totalMistakes,
        s.accuracyPct !== null ? `${s.accuracyPct}%` : '-',
        ...TOPIC_ORDER.map((t) =>
          s.topicGrades[t].grade !== null ? s.topicGrades[t].grade.toFixed(2) : '-'
        ),
        s.overallAverageGrade !== null ? s.overallAverageGrade.toFixed(2) : '-',
      ].join(',')
    );

    const blob = new Blob([[header, ...lines].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'notas_y_estadisticas_numerica_4eso.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setAllGroupsExpanded = (expanded: boolean) => {
    const next: Record<string, boolean> = {};
    topMistakeGroups.forEach((g) => {
      next[g.groupKey] = expanded;
    });
    setExpandedGroups(next);
  };

  return (
    <div className="space-y-8">
      {/* Top Action & Class KPI Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-sm text-slate-600">
          Resumen académico del grupo, fallos más frecuentes y detalle pregunta a pregunta por alumno.
        </div>
        <button
          type="button"
          onClick={() => void loadMistakes()}
          disabled={loading}
          className="self-start sm:self-auto px-3.5 py-2 text-xs sm:text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-60 rounded-lg transition-colors inline-flex items-center gap-2 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Cargando fallos...' : 'Actualizar datos'}
        </button>
      </div>

      {loadError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 flex items-center gap-2">
          <XCircle className="w-4 h-4 text-red-700 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-500">Total aciertos (clase)</p>
          <p className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {classSummary.totalCorrect}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-500">Total fallos (clase)</p>
          <p className="font-mono text-2xl font-bold text-red-700 tabular-nums">
            {classSummary.totalMistakes}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-500">Nota media del grupo (0–10)</p>
          <p className="font-mono text-2xl font-bold text-indigo-700 tabular-nums">
            {formatGrade(classSummary.classAvgGrade)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-500">Fallos registrados analizados</p>
          <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {mistakes.length}
          </p>
        </div>
      </div>

      {/* SECTION 1: TOP 5 / TOP 10 MOST FREQUENT MISTAKES */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              Top {topCount} fallos más cometidos entre todos los alumnos
            </h2>
            <p className="text-sm text-slate-600">
              Muestra las preguntas concretas y las respuestas erróneas que han dado los alumnos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Top 5 vs Top 10 */}
            <div className="inline-flex bg-slate-100 p-1 rounded-lg text-xs font-medium">
              <button
                type="button"
                onClick={() => setTopCount(5)}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  topCount === 5
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Top 5
              </button>
              <button
                type="button"
                onClick={() => setTopCount(10)}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  topCount === 10
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Top 10
              </button>
            </div>

            {/* Grouping toggle */}
            <div className="inline-flex bg-slate-100 p-1 rounded-lg text-xs font-medium">
              <button
                type="button"
                onClick={() => setGroupMode('concept')}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  groupMode === 'concept'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Por concepto
              </button>
              <button
                type="button"
                onClick={() => setGroupMode('prompt')}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  groupMode === 'prompt'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Por pregunta exacta
              </button>
            </div>

            {/* Topic filter */}
            <select
              value={topTopicFilter}
              onChange={(e) => setTopTopicFilter(e.target.value as TopicId | 'all')}
              aria-label="Filtrar top fallos por apartado"
              className="px-3 py-1.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="all">Todos los apartados</option>
              {TOPIC_ORDER.map((t) => (
                <option key={t} value={t}>
                  {TOPIC_SHORT_LABELS[t]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && mistakes.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Analizando los fallos de todos los alumnos...
          </div>
        ) : topMistakeGroups.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
            Aún no hay fallos registrados con los filtros seleccionados.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-end gap-3 text-xs">
              <button
                type="button"
                onClick={() => setAllGroupsExpanded(true)}
                className="text-indigo-700 hover:underline font-medium"
              >
                Expandir todos
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => setAllGroupsExpanded(false)}
                className="text-slate-600 hover:underline font-medium"
              >
                Contraer todos
              </button>
            </div>

            {topMistakeGroups.map((group, idx) => {
              const isExpanded = Boolean(expandedGroups[group.groupKey]);
              return (
                <div
                  key={group.groupKey}
                  className="border border-slate-200 rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.groupKey)}
                    className="w-full px-4 py-3.5 bg-slate-50/70 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-red-100 text-red-800 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-semibold text-slate-900 break-words">
                          {groupMode === 'prompt' ? group.samplePrompt : group.conceptTitle}
                        </div>
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-medium text-indigo-700">
                            {TOPIC_SHORT_LABELS[group.topic]} · Nivel {group.level}
                          </span>
                          {groupMode === 'prompt' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{group.conceptTitle}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      <span className="font-mono text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1 tabular-nums">
                        {group.totalMistakes} {group.totalMistakes === 1 ? 'fallo' : 'fallos'}
                      </span>
                      <span className="font-mono text-xs text-slate-600 tabular-nums">
                        {group.distinctStudents}{' '}
                        {group.distinctStudents === 1 ? 'alumno' : 'alumnos'}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-slate-200 bg-white overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 bg-slate-50/40 text-xs font-semibold text-slate-600">
                            <th className="py-2.5 px-4">Alumno</th>
                            <th className="py-2.5 px-4">Pregunta</th>
                            <th className="py-2.5 px-4">Respuesta del alumno</th>
                            <th className="py-2.5 px-4">Solución correcta</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {group.entries.slice(0, 15).map((entry) => (
                            <tr key={`${entry.studentId}_${entry.id}`} className="hover:bg-slate-50/50">
                              <td className="py-2.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                                {entry.studentName}
                              </td>
                              <td className="py-2.5 px-4 font-mono text-xs text-slate-800">
                                {entry.exercisePrompt}
                              </td>
                              <td className="py-2.5 px-4 font-mono text-xs font-semibold text-red-700">
                                {entry.userAnswer ? entry.userAnswer : '(en blanco)'}
                              </td>
                              <td className="py-2.5 px-4 font-mono text-xs font-semibold text-emerald-700">
                                {entry.correctAnswer}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {group.entries.length > 15 && (
                        <div className="px-4 py-2 text-xs text-slate-500 bg-slate-50 border-t border-slate-100">
                          Mostrando los 15 fallos más recientes de {group.entries.length} registrados en este grupo.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: PER-STUDENT STATS & 0-10 GRADES BY TOPIC + GLOBAL AVERAGE */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900">
              Estadísticas de aciertos/fallos y notas por apartado (0 a 10)
            </h2>
            <p className="text-sm text-slate-600">
              La nota de cada apartado se calcula proporcionalmente sobre 10 según sus aciertos e intentos; la media global promedia los apartados practicados.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar alumno..."
                className="pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Ordenar alumnos"
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="mistakesDesc">Más fallos primero</option>
              <option value="avgDesc">Nota media (mayor a menor)</option>
              <option value="avgAsc">Nota media (menor a mayor)</option>
              <option value="nameAsc">Nombre (A–Z)</option>
            </select>

            <button
              type="button"
              onClick={handleExportGradesCsv}
              disabled={filteredStudentRows.length === 0}
              className="px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 rounded-lg transition-colors inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              Exportar notas CSV
            </button>
          </div>
        </div>

        {filteredStudentRows.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No hay alumnos que coincidan con la búsqueda actual.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Alumno</th>
                  <th className="py-3 px-3 text-center">Aciertos / Fallos</th>
                  {TOPIC_ORDER.map((t) => (
                    <th key={t} className="py-3 px-3 text-center whitespace-nowrap">
                      {TOPIC_SHORT_LABELS[t]}
                    </th>
                  ))}
                  <th className="py-3 px-3 text-center whitespace-nowrap">Media global</th>
                  <th className="py-3 px-4 text-right">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                {filteredStudentRows.map((s) => (
                  <tr
                    key={s.key}
                    className={`hover:bg-slate-50/80 ${
                      selectedStudentId === s.uid ? 'bg-indigo-50/40' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{s.displayName}</div>
                      <div className="text-xs text-slate-500">
                        {s.email || 'Solo acceso por clave'}
                      </div>
                    </td>

                    <td className="py-3 px-3 text-center font-mono text-xs tabular-nums whitespace-nowrap">
                      {s.totalAttempts > 0 ? (
                        <div>
                          <span className="text-emerald-700 font-semibold">{s.totalCorrect}</span>
                          <span className="text-slate-400 mx-1">/</span>
                          <span className="text-red-700 font-semibold">{s.totalMistakes}</span>
                          <div className="text-[11px] text-slate-500">
                            {s.accuracyPct}% acierto
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">Sin intentos</span>
                      )}
                    </td>

                    {TOPIC_ORDER.map((t) => {
                      const tg = s.topicGrades[t];
                      return (
                        <td
                          key={t}
                          className="py-3 px-3 text-center font-mono text-xs tabular-nums whitespace-nowrap"
                          title={
                            tg.attempts > 0
                              ? `${tg.correct} aciertos · ${tg.mistakes} fallos (${tg.attempts} intentos)`
                              : 'Sin intentos en este apartado'
                          }
                        >
                          <div className={gradeBadgeClass(tg.grade)}>
                            {formatGrade(tg.grade)}
                          </div>
                          {tg.attempts > 0 && (
                            <div className="text-[11px] text-slate-400">
                              {tg.correct}/{tg.attempts}
                            </div>
                          )}
                        </td>
                      );
                    })}

                    <td className="py-3 px-3 text-center font-mono text-sm tabular-nums whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md ${
                          s.overallAverageGrade === null
                            ? 'text-slate-400'
                            : s.overallAverageGrade >= 7
                              ? 'bg-emerald-50 text-emerald-800 font-bold'
                              : s.overallAverageGrade >= 5
                                ? 'bg-amber-50 text-amber-800 font-bold'
                                : 'bg-red-50 text-red-800 font-bold'
                        }`}
                      >
                        {formatGrade(s.overallAverageGrade)}
                      </span>
                      {s.practicedTopicsCount > 0 && (
                        <div className="text-[11px] text-slate-400">
                          {s.practicedTopicsCount}/5 apart.
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {s.uid ? (
                        <button
                          type="button"
                          onClick={() => handleSelectStudentForMistakes(s.uid)}
                          className="px-2.5 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                        >
                          Ver fallos ({s.recordedMistakesCount})
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Sin acceso</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* SECTION 3: DETAILED MISTAKES PER STUDENT */}
      <section
        ref={detailSectionRef}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 scroll-mt-20"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900">
              Fallos detallados por alumno (pregunta y respuesta)
            </h2>
            <p className="text-sm text-slate-600">
              Selecciona un alumno para revisar cada ejercicio fallado, su respuesta y la solución correcta.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              aria-label="Seleccionar alumno"
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="all">Todos los alumnos ({mistakes.length} fallos)</option>
              {activeStudentsForSelect.map((s) => (
                <option key={s.uid} value={s.uid}>
                  {s.displayName} ({s.recordedMistakesCount} fallos registrados)
                </option>
              ))}
            </select>

            <select
              value={detailTopicFilter}
              onChange={(e) => setDetailTopicFilter(e.target.value as TopicId | 'all')}
              aria-label="Filtrar por apartado"
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="all">Todos los apartados</option>
              {TOPIC_ORDER.map((t) => (
                <option key={t} value={t}>
                  {TOPIC_SHORT_LABELS[t]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected student quick breakdown */}
        {selectedStudentRow && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {selectedStudentRow.displayName}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedStudentRow.email || 'Solo acceso por clave'} ·{' '}
                  {selectedStudentRow.totalCorrect} aciertos ·{' '}
                  {selectedStudentRow.totalMistakes} fallos
                  {selectedStudentRow.accuracyPct !== null
                    ? ` (${selectedStudentRow.accuracyPct}% acierto)`
                    : ''}
                </p>
              </div>
              <div className="text-sm font-mono">
                Nota media global:{' '}
                <strong className={gradeBadgeClass(selectedStudentRow.overallAverageGrade)}>
                  {formatGrade(selectedStudentRow.overallAverageGrade)} / 10
                </strong>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {TOPIC_ORDER.map((t) => {
                const tg = selectedStudentRow.topicGrades[t];
                return (
                  <div
                    key={t}
                    className="bg-white border border-slate-200 rounded-lg p-3 space-y-1"
                  >
                    <div className="text-xs font-medium text-slate-600">
                      {TOPIC_SHORT_LABELS[t]}
                    </div>
                    <div className={`font-mono text-lg tabular-nums ${gradeBadgeClass(tg.grade)}`}>
                      {formatGrade(tg.grade)}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                      {tg.attempts > 0
                        ? `${tg.correct} ok · ${tg.mistakes} fallos`
                        : 'Sin intentos'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {filteredDetailMistakes.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
            No hay fallos registrados para la selección actual.
          </div>
        ) : (
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto max-h-[32rem] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <tr>
                    {selectedStudentId === 'all' && <th className="py-3 px-4">Alumno</th>}
                    <th className="py-3 px-4">Apartado y concepto</th>
                    <th className="py-3 px-4">Pregunta</th>
                    <th className="py-3 px-4">Respuesta dada</th>
                    <th className="py-3 px-4">Respuesta correcta</th>
                    <th className="py-3 px-4 text-right">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredDetailMistakes.slice(0, 150).map((m) => (
                    <tr key={`${m.studentId}_${m.id}`} className="hover:bg-slate-50/70">
                      {selectedStudentId === 'all' && (
                        <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                          {m.studentName}
                        </td>
                      )}
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800">
                          {TOPIC_SHORT_LABELS[m.topic]} · Nivel {m.level}
                        </div>
                        <div className="text-xs text-slate-500">{m.conceptTitle}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-900">
                        {m.exercisePrompt}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-red-700">
                        {m.userAnswer ? m.userAnswer : '(en blanco)'}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-emerald-700">
                        {m.correctAnswer}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-slate-500 whitespace-nowrap">
                        {formatDateTime(m.createdAtMs)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredDetailMistakes.length > 150 && (
              <div className="px-4 py-2.5 text-xs text-slate-500 bg-slate-50 border-t border-slate-200">
                Mostrando los 150 fallos más recientes de {filteredDetailMistakes.length}. Usa los filtros de alumno o apartado para acotar.
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
