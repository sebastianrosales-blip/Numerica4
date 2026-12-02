export type TopicId = 'enteros' | 'fracciones' | 'decimales' | 'potencias' | 'raices';

export type DifficultyLevel = 1 | 2 | 3;

export type AppView =
  | 'inicio'
  | 'temario'
  | 'enteros'
  | 'fracciones'
  | 'decimales'
  | 'potencias'
  | 'raices'
  | 'clasificacion'
  | 'perfil'
  | 'admin';

export type LoginMode = 'both' | 'email_only' | 'key_only' | 'email_and_key';
export type StudentAuthMode = 'both' | 'email_only' | 'key_only';

export interface AppConfig {
  loginMode: LoginMode;
  studentAuthMode?: StudentAuthMode;
  showRankingToStudents: boolean;
  adminSalt?: string;
  configVersion?: number;
  updatedBy: string;
  updatedAt?: unknown;
}

export interface AdminAuthConfig {
  salt: string;
  passwordHash: string;
  policyVersion?: number;
  updatedBy: string;
  updatedAt?: unknown;
}

export interface StudentSession {
  uid: string;
  studentId: string;
  authMethod: 'email' | 'key';
  keyHash: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AccessKeyIndex {
  keyHash: string;
  rosterId: string;
  displayName: string;
  rankingVisible: boolean;
  active: boolean;
  updatedAt?: unknown;
}

export interface EmailIndex {
  emailHash: string;
  studentId: string;
  displayName: string;
  rankingVisible: boolean;
  active: boolean;
  updatedAt?: unknown;
}

export interface StudentMeta {
  rosterId: string;
  displayName: string;
  rankingVisible: boolean;
  updatedAt?: unknown;
}

export interface StudentRosterEntry {
  rosterId: string;
  email: string;
  displayName: string;
  accessKey: string;
  linkedUid: string;
  rankingVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Exercise {
  id: string;
  topic: TopicId;
  level: DifficultyLevel;
  promptDisplay: string;
  promptLatex?: string;
  isProsePrompt?: boolean;
  questionLabel: string;
  choices: string[];
  answerValue: string;
  acceptedAnswers: string[];
  inputType: 'choice' | 'text';
  conceptTag: string;
  conceptTitle: string;
  explanationSteps: string[];
  keyRule: string;
  commonMistakeHint: string;
}

export interface TopicMeta {
  id: TopicId;
  code: string;
  title: string;
  symbol: string;
  shortDesc: string;
  curriculumFocus: string;
  levels: {
    level: DifficultyLevel;
    name: string;
    subtitle: string;
    skills: string[];
    xpPerCorrect: number;
  }[];
  quickRules: {
    title: string;
    formula: string;
    formulaLatex?: string;
    note: string;
  }[];
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  criteriaText: string;
  category: 'progreso' | 'apartado' | 'maestria';
  accentColor: string;
}

export interface TopicStats {
  unlockedLevel: number;
  xp: number;
  attempts: number;
  correct: number;
  bestScoreL1: number;
  bestScoreL2: number;
  bestScoreL3: number;
}

export type TopicProgressMap = Record<TopicId, TopicStats>;

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  xp: number;
  level: number;
  currentStreak: number;
  bestStreak: number;
  totalAttempts: number;
  totalCorrect: number;
  unlockedBadges: string[];
  topicProgress: TopicProgressMap;
  verifiedAccessKey?: string;
  rankingVisible?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL: string;
  xp: number;
  level: number;
  bestStreak: number;
  totalCorrect: number;
  totalAttempts: number;
  badgesCount: number;
  enterosXp: number;
  fraccionesXp: number;
  decimalesXp: number;
  potenciasXp: number;
  raicesXp: number;
  isPublic: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AttemptRecord {
  id?: string;
  uid: string;
  topic: TopicId;
  level: DifficultyLevel;
  exercisePrompt: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  conceptTag: string;
  conceptTitle: string;
  xpEarned: number;
  createdAtMs?: number;
  createdAt?: unknown;
}

export interface WeakConceptStat {
  id?: string;
  uid: string;
  conceptId: string;
  conceptTitle: string;
  topic: TopicId;
  mistakeCount: number;
  resolvedCount: number;
  lastTip: string;
  createdAt?: unknown;
  updatedAtMs?: number;
  updatedAt?: unknown;
}
