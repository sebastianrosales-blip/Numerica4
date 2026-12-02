import { signInAnonymously, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BADGES,
  createInitialTopicProgress,
  getLevelInfo,
  TOPIC_ORDER,
  TOPICS_META,
} from '../data/curriculum';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  AccessKeyIndex,
  AppConfig,
  AttemptRecord,
  DifficultyLevel,
  EmailIndex,
  Exercise,
  LeaderboardEntry,
  StudentAuthMode,
  StudentMeta,
  StudentSession,
  TopicId,
  TopicProgressMap,
  UserProfile,
  WeakConceptStat,
} from '../types/math';

export const INITIAL_ADMIN_SALT = 'numerica_4eso_v1';

export const DEFAULT_APP_CONFIG: AppConfig = {
  loginMode: 'both',
  studentAuthMode: 'both',
  showRankingToStudents: true,
  adminSalt: INITIAL_ADMIN_SALT,
  configVersion: 2,
  updatedBy: '',
};

export function getEffectiveStudentAuthMode(config: AppConfig): StudentAuthMode {
  if (config.configVersion !== 2) {
    return 'both';
  }
  if (
    config.studentAuthMode === 'both' ||
    config.studentAuthMode === 'email_only' ||
    config.studentAuthMode === 'key_only'
  ) {
    return config.studentAuthMode;
  }
  return 'both';
}

export async function sha256Hex(raw: string): Promise<string> {
  const data = new TextEncoder().encode(raw);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function emailToRosterId(email: string): Promise<string> {
  const normalized = email.trim().toLowerCase();
  const hex = await sha256Hex(normalized);
  return `stu_${hex}`;
}

export async function emailToHashId(email: string): Promise<string> {
  const normalized = email.trim().toLowerCase();
  const hex = await sha256Hex(normalized);
  return `email_${hex}`;
}

export async function accessKeyToHashId(accessKey: string): Promise<string> {
  const normalized = accessKey.trim().toUpperCase();
  const hex = await sha256Hex(normalized);
  return `key_${hex}`;
}

export async function ensureFirebaseAuthSession(): Promise<User> {
  if (auth.currentUser) return auth.currentUser;
  try {
    const cred = await signInAnonymously(auth);
    return cred.user;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code ?? '';
    if (
      code === 'auth/operation-not-allowed' ||
      code === 'auth/admin-restricted-operation'
    ) {
      throw new Error(
        'Falta activar el acceso "Anónimo" en Firebase Console (Authentication → Sign-in method → Anónimo).'
      );
    }
    throw err;
  }
}

export async function readCurrentAppConfig(): Promise<AppConfig> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'appConfig'));
    if (!snap.exists()) return DEFAULT_APP_CONFIG;
    return snap.data() as AppConfig;
  } catch {
    return DEFAULT_APP_CONFIG;
  }
}

export async function resolveActiveSession(authUid: string): Promise<{
  adminActive: boolean;
  studentSession: StudentSession | null;
}> {
  let adminActive = false;
  let studentSession: StudentSession | null = null;

  try {
    const adminSnap = await getDoc(doc(db, 'adminSessions', authUid));
    if (adminSnap.exists()) {
      try {
        await getDoc(doc(db, 'settings', 'adminAuth'));
        adminActive = true;
      } catch {
        adminActive = false;
      }
    }
  } catch {
    adminActive = false;
  }

  try {
    const stuSnap = await getDoc(doc(db, 'studentSessions', authUid));
    if (stuSnap.exists()) {
      studentSession = stuSnap.data() as StudentSession;
    }
  } catch {
    studentSession = null;
  }

  return { adminActive, studentSession };
}

export async function signOutSession(authUid?: string): Promise<void> {
  if (authUid) {
    try {
      await deleteDoc(doc(db, 'studentSessions', authUid));
    } catch {
      // ignore if missing
    }
    try {
      await deleteDoc(doc(db, 'adminSessions', authUid));
    } catch {
      // ignore if missing
    }
  }
  await signOut(auth);
}

const VALID_BADGE_IDS = new Set(BADGES.map((b) => b.id));

function clampStr(val: string, maxLen: number, fallback = '—'): string {
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

export function computeUnlockedBadges(
  existingBadges: string[],
  params: {
    xp: number;
    bestStreak: number;
    totalAttempts: number;
    totalCorrect?: number;
    topicProgress: TopicProgressMap;
    roundScore?: number;
    roundLevel?: DifficultyLevel;
  }
): string[] {
  const set = new Set(existingBadges.filter((id) => VALID_BADGE_IDS.has(id)));

  if (params.totalAttempts >= 5) set.add('primer_paso');
  if (params.bestStreak >= 5) set.add('racha_fuego');
  if (params.bestStreak >= 10) set.add('racha_10');
  if ((params.totalCorrect ?? 0) >= 25) set.add('precision_25');
  if (params.totalAttempts >= 50) set.add('veterano_50');
  if (params.xp >= 1000) set.add('constancia_1000');

  if (params.topicProgress.enteros.bestScoreL3 >= 3) set.add('maestro_enteros');
  if (params.topicProgress.fracciones.bestScoreL3 >= 3) set.add('maestro_fracciones');
  if (params.topicProgress.decimales.bestScoreL3 >= 3) set.add('maestro_decimales');
  if (params.topicProgress.potencias.bestScoreL3 >= 3) set.add('maestro_potencias');
  if (params.topicProgress.raices.bestScoreL3 >= 3) set.add('maestro_raices');

  if (params.roundLevel === 3 && params.roundScore === 5) {
    set.add('perfeccionista');
  }

  const allTopicsPracticed = TOPIC_ORDER.every((t) => params.topicProgress[t].attempts > 0);
  if (allTopicsPracticed) set.add('explorador_total');

  const allTopicsMastered = TOPIC_ORDER.every((t) => params.topicProgress[t].bestScoreL3 >= 3);
  if (allTopicsMastered) set.add('maestro_total');

  return Array.from(set).slice(0, 15);
}

async function upsertStudentSession(params: {
  authUid: string;
  studentId: string;
  authMethod: 'email' | 'key';
  keyHash: string;
}): Promise<StudentSession> {
  const sessionRef = doc(db, 'studentSessions', params.authUid);
  let existingSnap = null;
  try {
    existingSnap = await getDoc(sessionRef);
  } catch {
    existingSnap = null;
  }

  const payload = {
    uid: params.authUid,
    studentId: params.studentId,
    authMethod: params.authMethod,
    keyHash: params.keyHash,
  };

  if (existingSnap?.exists()) {
    try {
      await updateDoc(sessionRef, {
        studentId: params.studentId,
        authMethod: params.authMethod,
        keyHash: params.keyHash,
        updatedAt: serverTimestamp(),
      });
    } catch {
      try {
        await deleteDoc(sessionRef);
      } catch {
        // ignore delete errors
      }
      await setDoc(sessionRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } else {
    await setDoc(sessionRef, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  return payload;
}

export async function ensureStudentProfile(params: {
  studentId: string;
  displayName: string;
  email?: string;
  verifiedAccessKey?: string;
  rankingVisible?: boolean;
}): Promise<void> {
  const userRef = doc(db, 'users', params.studentId);
  const lbRef = doc(db, 'leaderboard', params.studentId);

  let userSnap;
  try {
    userSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${params.studentId}`);
  }

  let lbSnap;
  try {
    lbSnap = await getDoc(lbRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `leaderboard/${params.studentId}`);
  }

  const existingUser = userSnap.exists() ? (userSnap.data() as UserProfile) : null;
  const displayName = clampStr(
    existingUser?.displayName || params.displayName,
    60,
    'Estudiante'
  );
  const normalizedEmail = (params.email ?? existingUser?.email ?? '').trim().toLowerCase().slice(0, 160);
  const rankingVisible =
    typeof existingUser?.rankingVisible === 'boolean'
      ? existingUser.rankingVisible
      : (params.rankingVisible ?? true);
  const verifiedKey = (params.verifiedAccessKey ?? existingUser?.verifiedAccessKey ?? '').trim().slice(0, 32);

  if (!userSnap.exists()) {
    const initialProgress = createInitialTopicProgress();
    const newProfilePayload = {
      uid: params.studentId,
      displayName,
      email: normalizedEmail,
      photoURL: '',
      xp: 0,
      level: 1,
      currentStreak: 0,
      bestStreak: 0,
      totalAttempts: 0,
      totalCorrect: 0,
      unlockedBadges: [] as string[],
      topicProgress: initialProgress,
      verifiedAccessKey: verifiedKey,
      rankingVisible,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(userRef, newProfilePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${params.studentId}`);
    }
  } else if (existingUser) {
    if (
      params.verifiedAccessKey &&
      existingUser.verifiedAccessKey !== verifiedKey
    ) {
      try {
        await updateDoc(userRef, {
          verifiedAccessKey: verifiedKey,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.warn(`No se pudo actualizar verifiedAccessKey de ${params.studentId}:`, error);
      }
    }
    if (!existingUser.email && normalizedEmail) {
      try {
        await updateDoc(userRef, {
          email: normalizedEmail,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.warn(`No se pudo vincular el correo de ${params.studentId}:`, error);
      }
    }
  }

  if (!lbSnap.exists()) {
    const safeAttempts = Math.min(1000000, Math.max(0, Math.trunc(existingUser?.totalAttempts ?? 0)));
    const safeCorrect = Math.min(
      safeAttempts,
      Math.max(0, Math.trunc(existingUser?.totalCorrect ?? 0))
    );
    const safeLbPayload = {
      uid: params.studentId,
      displayName: clampStr(existingUser?.displayName || displayName, 60, 'Estudiante'),
      photoURL: existingUser?.photoURL || '',
      xp: Math.min(10000000, Math.max(0, Math.trunc(existingUser?.xp ?? 0))),
      level: Math.min(50, Math.max(1, Math.trunc(existingUser?.level ?? 1))),
      bestStreak: Math.min(10000, Math.max(0, Math.trunc(existingUser?.bestStreak ?? 0))),
      totalCorrect: safeCorrect,
      totalAttempts: safeAttempts,
      badgesCount: Math.min(15, Math.max(0, existingUser?.unlockedBadges?.length ?? 0)),
      enterosXp: Math.min(1000000, Math.max(0, Math.trunc(existingUser?.topicProgress?.enteros?.xp ?? 0))),
      fraccionesXp: Math.min(
        1000000,
        Math.max(0, Math.trunc(existingUser?.topicProgress?.fracciones?.xp ?? 0))
      ),
      decimalesXp: Math.min(
        1000000,
        Math.max(0, Math.trunc(existingUser?.topicProgress?.decimales?.xp ?? 0))
      ),
      potenciasXp: Math.min(
        1000000,
        Math.max(0, Math.trunc(existingUser?.topicProgress?.potencias?.xp ?? 0))
      ),
      raicesXp: Math.min(1000000, Math.max(0, Math.trunc(existingUser?.topicProgress?.raices?.xp ?? 0))),
      isPublic: rankingVisible,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(lbRef, safeLbPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `leaderboard/${params.studentId}`);
    }
  }
}

export async function signInStudentWithEmail(params: {
  email: string;
  displayName?: string;
}): Promise<{ ok: boolean; error?: string; session?: StudentSession }> {
  const email = params.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return { ok: false, error: 'Introduce un correo electrónico válido.' };
  }

  let fbUser: User;
  try {
    fbUser = await ensureFirebaseAuthSession();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'No se pudo conectar con Firebase Auth.',
    };
  }

  const config = await readCurrentAppConfig();
  if (getEffectiveStudentAuthMode(config) === 'key_only') {
    return {
      ok: false,
      error: 'El profesor ha activado la entrada exclusiva con código de acceso.',
    };
  }

  const emailHash = await emailToHashId(email);
  const fallbackStudentId = await emailToRosterId(email);

  let indexedEntry: EmailIndex | null = null;
  try {
    const idxSnap = await getDoc(doc(db, 'emailIndex', emailHash));
    if (idxSnap.exists()) {
      indexedEntry = idxSnap.data() as EmailIndex;
    }
  } catch {
    indexedEntry = null;
  }

  if (indexedEntry && !indexedEntry.active) {
    return { ok: false, error: 'Este acceso por correo ha sido desactivado.' };
  }

  const studentId = indexedEntry?.studentId || fallbackStudentId;
  let meta: StudentMeta | null = null;
  if (!indexedEntry) {
    try {
      const metaSnap = await getDoc(doc(db, 'studentMeta', studentId));
      if (metaSnap.exists()) {
        meta = metaSnap.data() as StudentMeta;
      }
    } catch {
      meta = null;
    }
  }

  try {
    const session = await upsertStudentSession({
      authUid: fbUser.uid,
      studentId,
      authMethod: 'email',
      keyHash: '',
    });

    const fallbackName = email.split('@')[0] || 'Estudiante';
    const chosenName = clampStr(
      indexedEntry?.displayName || meta?.displayName || params.displayName || fallbackName,
      60,
      'Estudiante'
    );
    const rankingVisible = indexedEntry?.rankingVisible ?? meta?.rankingVisible ?? true;

    await ensureStudentProfile({
      studentId,
      email,
      displayName: chosenName,
      rankingVisible,
    });

    if (!indexedEntry) {
      try {
        await setDoc(doc(db, 'emailIndex', emailHash), {
          emailHash,
          studentId,
          displayName: chosenName,
          rankingVisible,
          active: true,
          updatedAt: serverTimestamp(),
        });
      } catch {
        // ignore if already created concurrently or blocked
      }
    }

    return { ok: true, session };
  } catch (err) {
    console.error('Error en signInStudentWithEmail:', err);
    return {
      ok: false,
      error: 'No se pudo iniciar la sesión con tu correo. Comprueba los permisos de Firebase.',
    };
  }
}

export async function signInStudentWithKey(params: {
  accessKey: string;
}): Promise<{ ok: boolean; error?: string; session?: StudentSession }> {
  const normalizedKey = params.accessKey.trim().toUpperCase();
  if (normalizedKey.length < 2 || normalizedKey.length > 32) {
    return { ok: false, error: 'Introduce la clave de acceso asignada por tu profesor.' };
  }

  let fbUser: User;
  try {
    fbUser = await ensureFirebaseAuthSession();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'No se pudo conectar con Firebase Auth.',
    };
  }

  const config = await readCurrentAppConfig();
  if (getEffectiveStudentAuthMode(config) === 'email_only') {
    return {
      ok: false,
      error: 'El profesor ha activado la entrada únicamente con correo electrónico.',
    };
  }

  const keyHash = await accessKeyToHashId(normalizedKey);
  let keySnap;
  try {
    keySnap = await getDoc(doc(db, 'accessKeys', keyHash));
  } catch (err) {
    console.error(err);
    return { ok: false, error: 'No se pudo validar la clave de acceso.' };
  }

  if (!keySnap.exists()) {
    return {
      ok: false,
      error: 'La clave introducida no es correcta o aún no ha sido dada de alta en el panel del profesor.',
    };
  }

  const keyData = keySnap.data() as AccessKeyIndex;
  if (!keyData.active) {
    return { ok: false, error: 'Esta clave de acceso ha sido desactivada.' };
  }

  try {
    const session = await upsertStudentSession({
      authUid: fbUser.uid,
      studentId: keyData.rosterId,
      authMethod: 'key',
      keyHash,
    });

    await ensureStudentProfile({
      studentId: keyData.rosterId,
      displayName: keyData.displayName,
      verifiedAccessKey: normalizedKey,
      rankingVisible: keyData.rankingVisible,
    });

    return { ok: true, session };
  } catch (err) {
    console.error(err);
    return {
      ok: false,
      error: 'No se pudo iniciar sesión con la clave. Revisa la configuración de Firebase.',
    };
  }
}

export async function verifyStudentAccessKey(params: {
  authUid: string;
  studentId: string;
  enteredKey: string;
}): Promise<{ ok: boolean; error?: string; keyHash?: string }> {
  const normalizedKey = params.enteredKey.trim().toUpperCase();
  if (normalizedKey.length < 2 || normalizedKey.length > 32) {
    return { ok: false, error: 'Introduce una clave válida.' };
  }

  const keyHash = await accessKeyToHashId(normalizedKey);
  let keySnap;
  try {
    keySnap = await getDoc(doc(db, 'accessKeys', keyHash));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `accessKeys/${keyHash}`);
  }

  if (!keySnap.exists()) {
    return { ok: false, error: 'La clave de acceso introducida no es correcta.' };
  }

  const keyData = keySnap.data() as AccessKeyIndex;
  if (!keyData.active || keyData.rosterId !== params.studentId) {
    return {
      ok: false,
      error: 'La clave introducida no corresponde a tu cuenta de alumno.',
    };
  }

  await upsertStudentSession({
    authUid: params.authUid,
    studentId: params.studentId,
    authMethod: 'key',
    keyHash,
  });

  try {
    await updateDoc(doc(db, 'users', params.studentId), {
      verifiedAccessKey: normalizedKey,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${params.studentId}`);
  }

  return { ok: true, keyHash };
}

export function subscribeAppConfig(onData: (config: AppConfig) => void): Unsubscribe {
  const path = 'settings/appConfig';
  return onSnapshot(
    doc(db, 'settings', 'appConfig'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_APP_CONFIG);
        return;
      }
      onData(snap.data() as AppConfig);
    },
    (error) => {
      console.warn(`No se pudo suscribir a ${path}:`, error);
      onData(DEFAULT_APP_CONFIG);
    }
  );
}

export function subscribeUserProfile(
  studentId: string,
  onData: (profile: UserProfile | null) => void
): Unsubscribe {
  const path = `users/${studentId}`;
  return onSnapshot(
    doc(db, 'users', studentId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data() as UserProfile);
    },
    (error) => handleFirestoreError(error, OperationType.GET, path)
  );
}

export function subscribeAttempts(
  studentId: string,
  onData: (attempts: AttemptRecord[]) => void
): Unsubscribe {
  const path = `users/${studentId}/attempts`;
  const q = query(collection(db, 'users', studentId, 'attempts'), where('uid', '==', studentId), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list: AttemptRecord[] = snap.docs.map((d) => {
        const raw = d.data() as AttemptRecord & { createdAt?: { toMillis?: () => number } };
        return {
          ...raw,
          id: d.id,
          createdAtMs: raw.createdAt?.toMillis ? raw.createdAt.toMillis() : Date.now(),
        };
      });
      list.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeWeakConcepts(
  studentId: string,
  onData: (items: WeakConceptStat[]) => void
): Unsubscribe {
  const path = `users/${studentId}/weakConcepts`;
  const q = query(collection(db, 'users', studentId, 'weakConcepts'), where('uid', '==', studentId), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list: WeakConceptStat[] = snap.docs.map((d) => {
        const raw = d.data() as WeakConceptStat & { updatedAt?: { toMillis?: () => number } };
        return {
          ...raw,
          id: d.id,
          updatedAtMs: raw.updatedAt?.toMillis ? raw.updatedAt.toMillis() : Date.now(),
        };
      });
      list.sort((a, b) => b.mistakeCount - a.mistakeCount);
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeLeaderboard(
  onData: (entries: LeaderboardEntry[]) => void
): Unsubscribe {
  const path = 'leaderboard';
  const q = query(collection(db, 'leaderboard'), where('isPublic', '==', true), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as LeaderboardEntry);
      list.sort((a, b) => b.xp - a.xp);
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function recordExerciseAttempt(params: {
  profile: UserProfile;
  exercise: Exercise;
  userAnswer: string;
  isCorrect: boolean;
  existingWeakConcepts: WeakConceptStat[];
}): Promise<{ xpEarned: number; newBadges: string[] }> {
  const { profile, exercise, userAnswer, isCorrect, existingWeakConcepts } = params;
  const levelConfig = TOPICS_META[exercise.topic].levels.find((l) => l.level === exercise.level);
  const baseXp = levelConfig?.xpPerCorrect ?? 20;

  const newStreak = isCorrect ? profile.currentStreak + 1 : 0;
  const streakBonus = isCorrect && newStreak >= 3 ? Math.min(25, (newStreak - 2) * 5) : 0;
  const xpEarned = isCorrect ? baseXp + streakBonus : 5;

  const nextXp = Math.min(10000000, profile.xp + xpEarned);
  const nextLevel = getLevelInfo(nextXp).level;
  const nextBestStreak = Math.max(profile.bestStreak, newStreak);
  const nextTotalAttempts = profile.totalAttempts + 1;
  const nextTotalCorrect = profile.totalCorrect + (isCorrect ? 1 : 0);

  const prevTopic = profile.topicProgress[exercise.topic];
  const nextTopicProgress: TopicProgressMap = {
    ...profile.topicProgress,
    [exercise.topic]: {
      ...prevTopic,
      xp: Math.min(1000000, prevTopic.xp + xpEarned),
      attempts: prevTopic.attempts + 1,
      correct: prevTopic.correct + (isCorrect ? 1 : 0),
    },
  };

  const nextBadges = computeUnlockedBadges(profile.unlockedBadges, {
    xp: nextXp,
    bestStreak: nextBestStreak,
    totalAttempts: nextTotalAttempts,
    totalCorrect: nextTotalCorrect,
    topicProgress: nextTopicProgress,
  });

  const newBadges = nextBadges.filter((b) => !profile.unlockedBadges.includes(b));

  const batch = writeBatch(db);
  const attemptId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const attemptRef = doc(db, 'users', profile.uid, 'attempts', attemptId);

  batch.set(attemptRef, {
    uid: profile.uid,
    topic: exercise.topic,
    level: exercise.level,
    exercisePrompt: clampStr(exercise.promptDisplay, 240),
    userAnswer: clampStr(userAnswer, 100, '—'),
    correctAnswer: clampStr(exercise.answerValue, 100),
    isCorrect,
    conceptTag: clampStr(exercise.conceptTag, 80, 'concepto_general'),
    conceptTitle: clampStr(exercise.conceptTitle, 120),
    xpEarned,
    createdAt: serverTimestamp(),
  });

  const weakRef = doc(db, 'users', profile.uid, 'weakConcepts', exercise.conceptTag);
  let existingWeak = existingWeakConcepts.find((w) => w.conceptId === exercise.conceptTag);

  if (!existingWeak) {
    try {
      const weakSnap = await getDoc(weakRef);
      if (weakSnap.exists()) {
        existingWeak = weakSnap.data() as WeakConceptStat;
      }
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.GET,
        `users/${profile.uid}/weakConcepts/${exercise.conceptTag}`
      );
    }
  }

  if (!isCorrect) {
    if (existingWeak) {
      batch.update(weakRef, {
        mistakeCount: Math.min(10000, existingWeak.mistakeCount + 1),
        lastTip: clampStr(exercise.keyRule, 500),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(weakRef, {
        uid: profile.uid,
        conceptId: exercise.conceptTag,
        conceptTitle: clampStr(exercise.conceptTitle, 120),
        topic: exercise.topic,
        mistakeCount: 1,
        resolvedCount: 0,
        lastTip: clampStr(exercise.keyRule, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } else if (existingWeak) {
    batch.update(weakRef, {
      resolvedCount: Math.min(10000, existingWeak.resolvedCount + 1),
      updatedAt: serverTimestamp(),
    });
  }

  const userRef = doc(db, 'users', profile.uid);
  batch.update(userRef, {
    xp: nextXp,
    level: nextLevel,
    currentStreak: newStreak,
    bestStreak: nextBestStreak,
    totalAttempts: nextTotalAttempts,
    totalCorrect: nextTotalCorrect,
    unlockedBadges: nextBadges,
    topicProgress: nextTopicProgress,
    updatedAt: serverTimestamp(),
  });

  const lbRef = doc(db, 'leaderboard', profile.uid);
  batch.update(lbRef, {
    displayName: clampStr(profile.displayName, 60, 'Estudiante'),
    photoURL: profile.photoURL || '',
    xp: nextXp,
    level: nextLevel,
    bestStreak: nextBestStreak,
    totalCorrect: nextTotalCorrect,
    totalAttempts: nextTotalAttempts,
    badgesCount: nextBadges.length,
    enterosXp: nextTopicProgress.enteros.xp,
    fraccionesXp: nextTopicProgress.fracciones.xp,
    decimalesXp: nextTopicProgress.decimales.xp,
    potenciasXp: nextTopicProgress.potencias.xp,
    raicesXp: nextTopicProgress.raices.xp,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${profile.uid}/attempts/${attemptId}`);
  }

  return { xpEarned, newBadges };
}

export async function recordRoundCompletion(params: {
  profile: UserProfile;
  topic: TopicId;
  level: DifficultyLevel;
  score: number;
}): Promise<{ unlockedNextLevel: boolean; newBadges: string[] }> {
  const { profile, topic, level, score } = params;
  const clampedScore = Math.max(0, Math.min(5, score));
  const prevTopic = profile.topicProgress[topic];

  const nextBestL1 = level === 1 ? Math.max(prevTopic.bestScoreL1, clampedScore) : prevTopic.bestScoreL1;
  const nextBestL2 = level === 2 ? Math.max(prevTopic.bestScoreL2, clampedScore) : prevTopic.bestScoreL2;
  const nextBestL3 = level === 3 ? Math.max(prevTopic.bestScoreL3, clampedScore) : prevTopic.bestScoreL3;

  let nextUnlocked = prevTopic.unlockedLevel;
  if (clampedScore >= 3 && level === prevTopic.unlockedLevel && prevTopic.unlockedLevel < 3) {
    nextUnlocked = prevTopic.unlockedLevel + 1;
  }

  const unlockedNextLevel = nextUnlocked > prevTopic.unlockedLevel;

  const nextTopicProgress: TopicProgressMap = {
    ...profile.topicProgress,
    [topic]: {
      ...prevTopic,
      unlockedLevel: nextUnlocked,
      bestScoreL1: nextBestL1,
      bestScoreL2: nextBestL2,
      bestScoreL3: nextBestL3,
    },
  };

  const nextBadges = computeUnlockedBadges(profile.unlockedBadges, {
    xp: profile.xp,
    bestStreak: profile.bestStreak,
    totalAttempts: profile.totalAttempts,
    totalCorrect: profile.totalCorrect,
    topicProgress: nextTopicProgress,
    roundScore: clampedScore,
    roundLevel: level,
  });

  const newBadges = nextBadges.filter((b) => !profile.unlockedBadges.includes(b));

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', profile.uid), {
    xp: profile.xp,
    level: profile.level,
    currentStreak: profile.currentStreak,
    bestStreak: profile.bestStreak,
    totalAttempts: profile.totalAttempts,
    totalCorrect: profile.totalCorrect,
    unlockedBadges: nextBadges,
    topicProgress: nextTopicProgress,
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, 'leaderboard', profile.uid), {
    displayName: clampStr(profile.displayName, 60, 'Estudiante'),
    photoURL: profile.photoURL || '',
    xp: profile.xp,
    level: profile.level,
    bestStreak: profile.bestStreak,
    totalCorrect: profile.totalCorrect,
    totalAttempts: profile.totalAttempts,
    badgesCount: nextBadges.length,
    enterosXp: nextTopicProgress.enteros.xp,
    fraccionesXp: nextTopicProgress.fracciones.xp,
    decimalesXp: nextTopicProgress.decimales.xp,
    potenciasXp: nextTopicProgress.potencias.xp,
    raicesXp: nextTopicProgress.raices.xp,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${profile.uid}`);
  }

  return { unlockedNextLevel, newBadges };
}

export async function updateStudentDisplayName(profile: UserProfile, newName: string): Promise<void> {
  const cleanName = clampStr(newName, 60, profile.displayName);
  if (!cleanName || cleanName === profile.displayName) return;

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', profile.uid), {
    displayName: cleanName,
    photoURL: profile.photoURL || '',
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'leaderboard', profile.uid), {
    displayName: cleanName,
    photoURL: profile.photoURL || '',
    xp: profile.xp,
    level: profile.level,
    bestStreak: profile.bestStreak,
    totalCorrect: profile.totalCorrect,
    totalAttempts: profile.totalAttempts,
    badgesCount: profile.unlockedBadges.length,
    enterosXp: profile.topicProgress.enteros.xp,
    fraccionesXp: profile.topicProgress.fracciones.xp,
    decimalesXp: profile.topicProgress.decimales.xp,
    potenciasXp: profile.topicProgress.potencias.xp,
    raicesXp: profile.topicProgress.raices.xp,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${profile.uid}`);
  }
}
