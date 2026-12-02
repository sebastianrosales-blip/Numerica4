import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  Flame,
  Lock,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  BADGES,
  generateRound,
  isExerciseCorrect,
  TOPIC_ORDER,
  TOPICS_META,
} from '../data/curriculum';
import {
  DifficultyLevel,
  Exercise,
  TopicId,
  UserProfile,
  WeakConceptStat,
} from '../types/math';
import {
  recordExerciseAttempt,
  recordRoundCompletion,
} from '../services/academicSync';
import { playSound } from '../services/soundEffects';
import { TopicVisualizer } from './MathVisualizers';
import { formatMathTokenToLatex, MathFormula, RichMathText } from './MathText';

interface TopicWorkspaceProps {
  topic: TopicId;
  onSelectTopic: (topic: TopicId) => void;
  onNavigateProfile: () => void;
  profile: UserProfile | null;
  weakConcepts: WeakConceptStat[];
  isAuthenticated: boolean;
  onSignIn: () => void;
}

interface RoundAnswerState {
  exercise: Exercise;
  userAnswer: string;
  isCorrect: boolean;
  xpEarned: number;
}

type ModeTab = 'practice' | 'sprint' | 'boss' | 'lab';

export function TopicWorkspace({
  topic,
  onSelectTopic,
  onNavigateProfile,
  profile,
  weakConcepts,
  isAuthenticated,
  onSignIn,
}: TopicWorkspaceProps) {
  const meta = TOPICS_META[topic];
  const topicStats = profile?.topicProgress[topic];
  const unlockedLevel = isAuthenticated ? (topicStats?.unlockedLevel ?? 1) : 1;

  const [modeTab, setModeTab] = useState<ModeTab>('practice');
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel>(1);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [textInput, setTextInput] = useState('');
  const [currentResult, setCurrentResult] = useState<RoundAnswerState | null>(null);
  const [roundHistory, setRoundHistory] = useState<RoundAnswerState[]>([]);
  const [roundFinished, setRoundFinished] = useState(false);
  const [roundOutcome, setRoundOutcome] = useState<{
    unlockedNextLevel: boolean;
    newBadges: string[];
  }>({ unlockedNextLevel: false, newBadges: [] });
  const [submitting, setSubmitting] = useState(false);
  const [localStreak, setLocalStreak] = useState(0);

  // Scratchpad modal (Pizarra táctil)
  const [showScratchpad, setShowScratchpad] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Sprint 60s mode states
  const [sprintActive, setSprintActive] = useState(false);
  const [sprintTimeLeft, setSprintTimeLeft] = useState(60);
  const [sprintScore, setSprintScore] = useState(0);
  const [sprintStreak, setSprintStreak] = useState(0);
  const [sprintExercise, setSprintExercise] = useState<Exercise | null>(null);
  const [sprintInput, setSprintInput] = useState('');
  const [sprintFinished, setSprintFinished] = useState(false);

  // Boss Fight mode states
  const [bossActive, setBossActive] = useState(false);
  const [bossHp, setBossHp] = useState(100);
  const [bossExercises, setBossExercises] = useState<Exercise[]>([]);
  const bossExercisesRef = useRef<Exercise[]>([]);
  const [bossIdx, setBossIdx] = useState(0);
  const [bossCurrentExercise, setBossCurrentExercise] = useState<Exercise | null>(null);
  const [bossInput, setBossInput] = useState('');
  const [bossFinished, setBossFinished] = useState(false);
  const [bossResult, setBossResult] = useState<'win' | 'lose' | null>(null);
  const [bossFeedback, setBossFeedback] = useState<{ type: 'hit' | 'miss'; text: string } | null>(null);

  const startRound = (lvl: DifficultyLevel) => {
    setSelectedLevel(lvl);
    setExercises(generateRound(topic, lvl));
    setCurrentIdx(0);
    setTextInput('');
    setCurrentResult(null);
    setRoundHistory([]);
    setRoundFinished(false);
    setRoundOutcome({ unlockedNextLevel: false, newBadges: [] });
    setModeTab('practice');
  };

  useEffect(() => {
    startRound(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic]);

  // Sprint 60s timer interval
  useEffect(() => {
    if (!sprintActive || sprintFinished) return;
    const timer = setInterval(() => {
      setSprintTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setSprintFinished(true);
          playSound('levelup');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [sprintActive, sprintFinished]);

  const startSprint = () => {
    setSprintActive(true);
    setSprintTimeLeft(60);
    setSprintScore(0);
    setSprintStreak(0);
    setSprintInput('');
    setSprintFinished(false);
    const rnd = generateRound(topic, 2);
    setSprintExercise(rnd[0] ?? null);
    setModeTab('sprint');
    playSound('click');
  };

  const submitSprintAnswer = (raw: string) => {
    if (!sprintExercise || sprintFinished) return;
    const trimmed = raw.trim();
    if (!trimmed) return;
    const correct = isExerciseCorrect(sprintExercise, trimmed);

    if (correct) {
      playSound('correct');
      setSprintScore((s) => s + 10 + sprintStreak * 5);
      setSprintStreak((st) => st + 1);
    } else {
      playSound('wrong');
      setSprintStreak(0);
    }

    const nextBatch = generateRound(topic, 2);
    setSprintExercise(nextBatch[0] ?? null);
    setSprintInput('');
  };

  const startBossFight = () => {
    setBossActive(true);
    setBossHp(100);
    const rnd = generateRound(topic, 3);
    bossExercisesRef.current = rnd;
    setBossExercises(rnd);
    setBossIdx(0);
    setBossCurrentExercise(rnd[0] ?? null);
    setBossInput('');
    setBossFinished(false);
    setBossResult(null);
    setBossFeedback(null);
    setModeTab('boss');
    playSound('boss');
  };

  const submitBossAnswer = (raw: string) => {
    const current = bossCurrentExercise;
    if (!current || bossFinished) return;
    const trimmed = raw.trim();
    if (!trimmed) return;
    const correct = isExerciseCorrect(current, trimmed);
    const nextHp = correct ? Math.max(0, bossHp - 20) : bossHp;

    if (correct) {
      playSound('correct');
      setBossHp(nextHp);
      setBossFeedback({ type: 'hit', text: '💥 ¡ATAQUE CRÍTICO! -20% de energía de la IA' });
      if (nextHp === 0) {
        setBossFinished(true);
        setBossResult('win');
        playSound('levelup');
        return;
      }
    } else {
      playSound('wrong');
      setBossFeedback({ type: 'miss', text: '🛡️ ¡ATAQUE BLOQUEADO! Fallaste, la energía de la IA se mantiene' });
    }

    const list = bossExercisesRef.current;
    if (bossIdx + 1 < list.length) {
      const nextIdx = bossIdx + 1;
      setBossIdx(nextIdx);
      setBossCurrentExercise(list[nextIdx] ?? null);
      setBossInput('');
    } else {
      setBossFinished(true);
      const won = nextHp === 0;
      setBossResult(won ? 'win' : 'lose');
      if (won) playSound('levelup');
    }
  };

  const currentExercise = exercises[currentIdx];

  const submitAnswer = async (rawAnswer: string) => {
    if (!currentExercise || currentResult || submitting) return;
    const trimmed = rawAnswer.trim();
    if (!trimmed) return;

    const correct = isExerciseCorrect(currentExercise, trimmed);
    setSubmitting(true);

    let xpEarned = correct
      ? (meta.levels.find((l) => l.level === selectedLevel)?.xpPerCorrect ?? 20)
      : 5;
    const earnedBadgesSession: string[] = [];

    if (correct) {
      if (localStreak >= 2) {
        playSound('combo');
      } else {
        playSound('correct');
      }
    } else {
      playSound('wrong');
    }

    if (isAuthenticated && profile) {
      try {
        const res = await recordExerciseAttempt({
          profile,
          exercise: currentExercise,
          userAnswer: trimmed,
          isCorrect: correct,
          existingWeakConcepts: weakConcepts,
        });
        xpEarned = res.xpEarned;
        earnedBadgesSession.push(...res.newBadges);
      } catch (err) {
        console.error(err);
      }
    }

    setLocalStreak((prev) => (correct ? prev + 1 : 0));

    const entry: RoundAnswerState = {
      exercise: currentExercise,
      userAnswer: trimmed,
      isCorrect: correct,
      xpEarned,
    };

    setCurrentResult(entry);
    setRoundHistory((prev) => [...prev, entry]);
    if (earnedBadgesSession.length > 0) {
      setRoundOutcome((prev) => ({
        ...prev,
        newBadges: Array.from(new Set([...prev.newBadges, ...earnedBadgesSession])),
      }));
    }
    setSubmitting(false);
  };

  const handleNextStep = async () => {
    if (currentIdx + 1 < exercises.length) {
      setCurrentIdx((prev) => prev + 1);
      setTextInput('');
      setCurrentResult(null);
      return;
    }

    const totalScore = roundHistory.filter((r) => r.isCorrect).length;
    if (isAuthenticated && profile) {
      setSubmitting(true);
      try {
        const res = await recordRoundCompletion({
          profile,
          topic,
          level: selectedLevel,
          score: totalScore,
        });
        setRoundOutcome((prev) => ({
          unlockedNextLevel: res.unlockedNextLevel,
          newBadges: Array.from(new Set([...prev.newBadges, ...res.newBadges])),
        }));
        if (res.unlockedNextLevel || totalScore >= 4) {
          playSound('levelup');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setSubmitting(false);
      }
    } else {
      playSound('levelup');
    }
    setRoundFinished(true);
  };

  const appendMathToken = (token: string, targetSetter: (fn: (prev: string) => string) => void) => {
    targetSetter((prev) => prev + token);
    playSound('click');
  };

  // Canvas drawing handlers for Scratchpad
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    ctx.strokeStyle = '#4338ca';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const getBestScoreForLevel = (lvl: DifficultyLevel): number => {
    if (!topicStats) return 0;
    if (lvl === 1) return topicStats.bestScoreL1;
    if (lvl === 2) return topicStats.bestScoreL2;
    return topicStats.bestScoreL3;
  };

  const roundScore = roundHistory.filter((r) => r.isCorrect).length;
  const roundXp = roundHistory.reduce((acc, r) => acc + r.xpEarned, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Topic Sub-Navigation */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {TOPIC_ORDER.map((id) => {
            const item = TOPICS_META[id];
            const active = id === topic;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTopic(id)}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-indigo-700 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.code} {item.title.replace('Operaciones con ', '')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Topic Header + Mode Switch Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{meta.curriculumFocus}</span>
            <span aria-hidden="true">·</span>
            <span>Símbolo {meta.symbol}</span>
            {topicStats && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-mono text-indigo-700 dark:text-indigo-400 font-medium">
                  {topicStats.xp} XP en este apartado
                </span>
              </>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
            {meta.code} {meta.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">{meta.shortDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setModeTab('practice')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              modeTab === 'practice'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Práctica por niveles
          </button>
          <button
            type="button"
            onClick={startSprint}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
              modeTab === 'sprint'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Sprint 60s
          </button>
          <button
            type="button"
            onClick={startBossFight}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
              modeTab === 'boss'
                ? 'bg-red-600 text-white shadow-sm'
                : 'text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Ataque a la IA
          </button>
          <button
            type="button"
            onClick={() => {
              setModeTab('lab');
              playSound('click');
            }}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              modeTab === 'lab'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Laboratorio y reglas
          </button>
        </div>
      </div>

      {/* Scratchpad Trigger Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            setShowScratchpad(true);
            playSound('click');
          }}
          className="px-3.5 py-2 text-xs sm:text-sm font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 rounded-xl transition-colors inline-flex items-center gap-2"
        >
          <Edit3 className="w-4 h-4" />
          Abrir Pizarra / Borrador táctil
        </button>
      </div>

      {/* SPRINT 60S VIEW */}
      {modeTab === 'sprint' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 space-y-6 max-w-2xl mx-auto text-center">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="text-left">
              <span className="text-xs font-mono font-semibold text-amber-600 uppercase">
                Modo Contrarreloj 60s
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Sprint matemático
              </h2>
            </div>
            <div className="font-mono text-3xl font-bold text-amber-600 tabular-nums">
              {sprintTimeLeft}s
            </div>
          </div>

          {sprintFinished ? (
            <div className="space-y-6 py-6">
              <div className="space-y-2">
                <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                  ¡Sprint finalizado!
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Has conseguido <strong className="text-amber-600">{sprintScore} puntos</strong> en 60 segundos.
                </p>
              </div>
              <button
                type="button"
                onClick={startSprint}
                className="px-6 py-3 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 rounded-xl transition-colors inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Jugar de nuevo
              </button>
            </div>
          ) : sprintExercise ? (
            <div className="space-y-6 py-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Puntuación: <strong className="font-mono text-slate-900 dark:text-white">{sprintScore}</strong></span>
                <span>Racha: <strong className="font-mono text-amber-600">🔥 {sprintStreak}</strong></span>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                {sprintExercise.isProsePrompt ? (
                  <RichMathText text={sprintExercise.promptLatex || sprintExercise.promptDisplay} className="text-lg sm:text-xl text-slate-900 dark:text-white" />
                ) : (
                  <MathFormula latex={sprintExercise.promptLatex || sprintExercise.promptDisplay} className="text-2xl sm:text-3xl text-slate-900 dark:text-white" />
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitSprintAnswer(sprintInput);
                }}
                className="space-y-4"
              >
                <input
                  type="text"
                  value={sprintInput}
                  onChange={(e) => setSprintInput(e.target.value)}
                  placeholder="Tu respuesta..."
                  autoFocus
                  className="w-full text-center px-4 py-3 text-lg font-mono bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-900 dark:text-white"
                />

                {/* Virtual Keypad */}
                <div className="grid grid-cols-5 gap-2 max-w-sm mx-auto">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '/', '.', '^', '√'].map((tok) => (
                    <button
                      key={tok}
                      type="button"
                      onClick={() => appendMathToken(tok, setSprintInput)}
                      className="py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-sm font-semibold rounded-lg text-slate-800 dark:text-slate-200"
                    >
                      {tok}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  className="w-full py-3 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 rounded-xl transition-colors"
                >
                  Comprobar respuesta
                </button>
              </form>
            </div>
          ) : null}
        </div>
      )}

      {/* BOSS FIGHT VIEW */}
      {modeTab === 'boss' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 space-y-6 max-w-2xl mx-auto text-center">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="text-left">
              <span className="text-xs font-mono font-semibold text-red-600 uppercase">
                Modo Ataque a la IA
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                IA Numérica · Núcleo Central
              </h2>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 dark:text-slate-400">Energía de la IA</span>
              <div className="font-mono text-xl font-bold text-red-600">{bossHp}%</div>
            </div>
          </div>

          {/* Boss HP Bar */}
          <div className="w-full h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700">
            <div
              className="h-full bg-red-600 rounded-full transition-all duration-300"
              style={{ width: `${bossHp}%` }}
            />
          </div>

          {bossFinished ? (
            <div className="space-y-6 py-6">
              <div className="space-y-2">
                {bossResult === 'win' ? (
                  <>
                    <Trophy className="w-12 h-12 text-emerald-500 mx-auto" />
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                      ¡Has derrotado a la IA!
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Demostraste un dominio absoluto de {meta.title}.
                    </p>
                  </>
                ) : (
                  <>
                    <XCircle className="w-12 h-12 text-red-500 mx-auto" />
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                      La IA resistió tu ataque
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Repasa las reglas y vuelve a intentarlo para superarla.
                    </p>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={startBossFight}
                className="px-6 py-3 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reintentar Ataque a la IA
              </button>
            </div>
          ) : bossCurrentExercise ? (
            <div className="space-y-6 py-4">
              <div className="text-xs font-mono text-slate-500">
                Pregunta {bossIdx + 1} de {bossExercises.length} · Dificultad Máxima
              </div>

              {bossFeedback && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className={`p-4 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 shadow-sm ${
                    bossFeedback.type === 'hit'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 text-emerald-900 dark:text-emerald-200'
                      : 'bg-red-50 dark:bg-red-950/60 border-red-300 text-red-900 dark:text-red-200'
                  }`}
                >
                  <span>{bossFeedback.text}</span>
                </motion.div>
              )}

              <div className="p-6 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                {bossCurrentExercise.isProsePrompt ? (
                  <RichMathText text={bossCurrentExercise.promptLatex || bossCurrentExercise.promptDisplay} className="text-lg sm:text-xl text-slate-900 dark:text-white" />
                ) : (
                  <MathFormula latex={bossCurrentExercise.promptLatex || bossCurrentExercise.promptDisplay} className="text-2xl sm:text-3xl text-slate-900 dark:text-white" />
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitBossAnswer(bossInput);
                }}
                className="space-y-4"
              >
                <input
                  type="text"
                  value={bossInput}
                  onChange={(e) => setBossInput(e.target.value)}
                  placeholder="Tu respuesta..."
                  autoFocus
                  className="w-full text-center px-4 py-3 text-lg font-mono bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-600 text-slate-900 dark:text-white"
                />

                {/* Virtual Keypad */}
                <div className="grid grid-cols-5 gap-2 max-w-sm mx-auto">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '/', '.', '^', '√'].map((tok) => (
                    <button
                      key={tok}
                      type="button"
                      onClick={() => appendMathToken(tok, setBossInput)}
                      className="py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-sm font-semibold rounded-lg text-slate-800 dark:text-slate-200"
                    >
                      {tok}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  className="w-full py-3 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors"
                >
                  Comprobar ataque
                </button>
              </form>
            </div>
          ) : null}
        </div>
      )}

      {/* LAB VIEW */}
      {modeTab === 'lab' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <TopicVisualizer topic={topic} />
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <BookOpen className="w-5 h-5 text-indigo-700 dark:text-indigo-400 shrink-0" />
              <h2 className="text-lg font-semibold">Reglas clave de 4º ESO</h2>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {meta.quickRules.map((rule) => (
                <div key={rule.title} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{rule.title}</h3>
                  <div className="text-sm text-indigo-700 dark:text-indigo-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 overflow-x-auto">
                    {rule.formulaLatex ? (
                      <MathFormula latex={rule.formulaLatex} />
                    ) : (
                      <span className="font-mono text-xs sm:text-sm">{rule.formula}</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{rule.note}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setModeTab('practice');
                playSound('click');
              }}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors inline-flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              Ir a practicar ejercicios
            </button>
          </div>
        </div>
      )}

      {/* PRACTICE BY LEVELS VIEW */}
      {modeTab === 'practice' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left column: Level selector */}
          <aside className="lg:col-span-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white px-1">
              Niveles de dificultad creciente
            </h2>
            <div className="space-y-3">
              {meta.levels.map((lvl) => {
                const isLocked = lvl.level > unlockedLevel;
                const isSelected = selectedLevel === lvl.level;
                const best = getBestScoreForLevel(lvl.level);

                return (
                  <button
                    key={lvl.level}
                    type="button"
                    disabled={isLocked}
                    onClick={() => startRound(lvl.level)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      isLocked
                        ? 'bg-slate-100/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed'
                        : isSelected
                        ? 'bg-white dark:bg-slate-900 border-indigo-600 dark:border-indigo-500 ring-1 ring-indigo-600 dark:ring-indigo-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-mono font-semibold text-indigo-700 dark:text-indigo-400 tabular-nums">
                        Nivel {lvl.level} · +{lvl.xpPerCorrect} XP/acierto
                      </span>
                      {isLocked ? (
                        <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : best >= 3 ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mejor: {best}/5
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500 tabular-nums">
                          Mejor: {best}/5
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white text-base">{lvl.name}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{lvl.subtitle}</div>
                    {isLocked && (
                      <div className="text-xs text-slate-500 mt-2">
                        {isAuthenticated
                          ? `Supera el Nivel ${lvl.level - 1} con 3/5 aciertos para desbloquear.`
                          : 'Inicia sesión y supera el nivel anterior para desbloquear.'}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right column: Active Exercise Workbench */}
          <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
            {roundFinished ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
                  <div>
                    <p className="text-xs font-medium text-indigo-700 dark:text-indigo-400">
                      Ronda completada · Nivel {selectedLevel}
                    </p>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                      {roundScore >= 4
                        ? 'Excelente dominio numérico'
                        : roundScore >= 3
                        ? 'Nivel superado'
                        : 'Buen repaso, sigue practicando'}
                    </h2>
                  </div>
                  <div className="text-left sm:text-right">
                    <div className="font-mono text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                      {roundScore}/5
                    </div>
                    <div className="text-xs font-mono text-amber-700 dark:text-amber-400 font-medium tabular-nums">
                      +{roundXp} XP acumulados
                    </div>
                  </div>
                </div>

                {roundOutcome.unlockedNextLevel && (
                  <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <div className="text-sm text-emerald-900 dark:text-emerald-200">
                      <span className="font-semibold">Nuevo nivel desbloqueado:</span> Ya tienes acceso al Nivel {selectedLevel + 1} de {meta.title}.
                    </div>
                  </div>
                )}

                {roundOutcome.newBadges.length > 0 && (
                  <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-semibold text-sm">
                      <Award className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0" />
                      Medallas desbloqueadas en esta ronda
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-amber-900 dark:text-amber-200">
                      {roundOutcome.newBadges.map((bId) => {
                        const badge = BADGES.find((b) => b.id === bId);
                        return badge ? (
                          <span key={bId} className="font-medium">
                            {badge.title}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}

                {/* Recap of the 5 exercises */}
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {roundHistory.map((item, i) => {
                    const userAnsLatex = formatMathTokenToLatex(item.userAnswer);
                    const correctAnsLatex = formatMathTokenToLatex(item.exercise.answerValue);
                    return (
                      <div key={item.exercise.id} className="py-3 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-start gap-2 text-sm font-medium text-slate-900 dark:text-white">
                            {item.isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                            )}
                            <div>
                              <span className="font-mono mr-1.5">{i + 1}.</span>
                              {item.exercise.isProsePrompt ? (
                                <RichMathText
                                  text={item.exercise.promptLatex || item.exercise.promptDisplay}
                                />
                              ) : (
                                <MathFormula
                                  latex={item.exercise.promptLatex || item.exercise.promptDisplay}
                                />
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 pl-6">
                            {item.exercise.conceptTitle} · Tu respuesta:{' '}
                            {userAnsLatex ? (
                              <MathFormula latex={userAnsLatex} className="text-slate-700 dark:text-slate-300" />
                            ) : (
                              <span className="font-mono">{item.userAnswer}</span>
                            )}
                            {!item.isCorrect && (
                              <>
                                {' '}
                                · Correcta:{' '}
                                {correctAnsLatex ? (
                                  <MathFormula
                                    latex={correctAnsLatex}
                                    className="text-emerald-700 dark:text-emerald-400 font-medium"
                                  />
                                ) : (
                                  <span className="font-mono text-emerald-700 dark:text-emerald-400 font-medium">
                                    {item.exercise.answerValue}
                                  </span>
                                )}
                              </>
                            )}
                          </p>
                        </div>
                        <span className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums shrink-0">
                          +{item.xpEarned} XP
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => startRound(selectedLevel)}
                    className="px-4 py-2.5 text-sm font-medium text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors inline-flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Nueva tanda (Nivel {selectedLevel})
                  </button>

                  {selectedLevel < 3 && (unlockedLevel > selectedLevel || roundOutcome.unlockedNextLevel) && (
                    <button
                      type="button"
                      onClick={() => startRound((selectedLevel + 1) as DifficultyLevel)}
                      className="px-4 py-2.5 text-sm font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 rounded-lg transition-colors inline-flex items-center gap-2"
                    >
                      Pasar al Nivel {selectedLevel + 1}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={onNavigateProfile}
                      className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline underline-offset-4"
                    >
                      Ver historial y áreas de mejora
                    </button>
                  )}
                </div>
              </motion.div>
            ) : currentExercise ? (
              <div className="space-y-6">
                {/* Round top status */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      Ejercicio {currentIdx + 1} de {exercises.length}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Nivel {selectedLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium tabular-nums">
                      <Flame className="w-3.5 h-3.5" />
                      Racha: {isAuthenticated && profile ? profile.currentStreak : localStreak}
                    </span>
                  </div>
                  <div className="w-32 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 transition-all duration-300"
                      style={{ width: `${((currentIdx + 1) / exercises.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Question Prompt */}
                <div className="p-6 sm:p-8 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-4">
                  <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                    {currentExercise.conceptTitle}
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {currentExercise.isProsePrompt ? (
                      <RichMathText
                        text={currentExercise.promptLatex || currentExercise.promptDisplay}
                      />
                    ) : (
                      <MathFormula
                        latex={currentExercise.promptLatex || currentExercise.promptDisplay}
                        className="text-2xl sm:text-3xl"
                      />
                    )}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {currentExercise.questionLabel}
                  </p>
                </div>

                {/* Input form or Choice buttons */}
                {currentResult ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`p-5 rounded-2xl border space-y-4 ${
                      currentResult.isCorrect
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                        : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-semibold">
                        {currentResult.isCorrect ? (
                          <>
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span>¡Respuesta correcta!</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                            <span>Respuesta incorrecta</span>
                          </>
                        )}
                      </div>
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-white/80 dark:bg-slate-900/80 shadow-xs">
                        +{currentResult.xpEarned} XP
                      </span>
                    </div>

                    {!currentResult.isCorrect && (
                      <div className="text-sm space-y-1">
                        <p>
                          Solución correcta:{' '}
                          <strong className="font-mono">
                            {currentResult.exercise.answerValue}
                          </strong>
                        </p>
                        <p className="text-xs opacity-90">
                          {currentResult.exercise.commonMistakeHint}
                        </p>
                      </div>
                    )}

                    <div className="border-t border-black/10 dark:border-white/10 pt-3 space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
                        Explicación paso a paso:
                      </p>
                      <ul className="text-xs space-y-1 pl-4 list-disc opacity-90">
                        {currentExercise.explanationSteps.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="w-full py-3 px-4 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 rounded-xl transition-colors inline-flex items-center justify-center gap-2"
                    >
                      Siguiente ejercicio
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </motion.div>
                ) : currentExercise.inputType === 'choice' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentExercise.choices.map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        disabled={submitting}
                        onClick={() => void submitAnswer(choice)}
                        className="p-4 text-left font-mono text-base bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-600 dark:hover:border-indigo-500 rounded-xl transition-colors hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >
                        {choice}
                      </button>
                    ))}
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void submitAnswer(textInput);
                    }}
                    className="space-y-4"
                  >
                    <div className="relative">
                      <input
                        type="text"
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder="Escribe tu resultado exacto..."
                        disabled={submitting}
                        autoFocus
                        className="w-full px-4 py-3.5 text-base font-mono bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 text-slate-900 dark:text-white"
                      />
                    </div>

                    {/* Virtual Keypad */}
                    <div className="grid grid-cols-5 gap-2 max-w-sm mx-auto">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '/', '.', '^', '√'].map((tok) => (
                        <button
                          key={tok}
                          type="button"
                          onClick={() => appendMathToken(tok, setTextInput)}
                          className="py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-sm font-semibold rounded-lg text-slate-800 dark:text-slate-200 transition-colors"
                        >
                          {tok}
                        </button>
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || !textInput.trim()}
                      className="w-full py-3 px-4 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 rounded-xl transition-colors inline-flex items-center justify-center gap-2"
                    >
                      {submitting ? 'Comprobando...' : 'Comprobar respuesta'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            ) : null}
          </section>
        </div>
      )}

      {/* SCRATCHPAD MODAL (PIZARRA TÁCTIL) */}
      {showScratchpad && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-indigo-700 dark:text-indigo-400" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Pizarra / Borrador táctil
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowScratchpad(false)}
                className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950 touch-none">
              <canvas
                ref={canvasRef}
                width={700}
                height={350}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="w-full h-[320px] bg-white dark:bg-slate-900 cursor-crosshair"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Usa el ratón o el dedo para hacer anotaciones y cuentas provisionales.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                  Limpiar pizarra
                </button>
                <button
                  type="button"
                  onClick={() => setShowScratchpad(false)}
                  className="px-4 py-2 text-xs font-medium text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors"
                >
                  Cerrar pizarra
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
