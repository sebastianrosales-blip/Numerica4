import {
  collection,
  deleteDoc,
  doc,
  DocumentReference,
  getDoc,
  getDocs,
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
import { createInitialTopicProgress } from '../data/curriculum';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  AdminAuthConfig,
  AppConfig,
  AttemptRecord,
  LeaderboardEntry,
  StudentAuthMode,
  StudentRosterEntry,
  UserProfile,
} from '../types/math';
import {
  accessKeyToHashId,
  DEFAULT_APP_CONFIG,
  emailToHashId,
  emailToRosterId,
  ensureFirebaseAuthSession,
  INITIAL_ADMIN_SALT,
  readCurrentAppConfig,
} from './academicSync';

const INITIAL_ADMIN_HASH =
  '70875e48635fa3fa8f1ec25df3425958ace350af466e92ac4f67da20ea557045';

async function hashAdminPassword(salt: string, password: string): Promise<string> {
  const payload = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', payload);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateRandomHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateAccessKey(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < bytes.length; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return `4E-${code}`;
}

export async function signInAsAdminWithPassword(
  inputPassword: string
): Promise<{ ok: boolean; error?: string; uid?: string }> {
  if (!inputPassword) {
    return { ok: false, error: 'Introduce la contraseña de administrador.' };
  }

  let fbUser;
  try {
    fbUser = await ensureFirebaseAuthSession();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'No se pudo conectar con Firebase Auth.',
    };
  }

  const currentConfig = await readCurrentAppConfig();
  const primarySalt = currentConfig.adminSalt || INITIAL_ADMIN_SALT;
  const candidateSalts =
    primarySalt === INITIAL_ADMIN_SALT ? [primarySalt] : [primarySalt, INITIAL_ADMIN_SALT];

  const sessionRef = doc(db, 'adminSessions', fbUser.uid);
  let existingSession = null;
  try {
    existingSession = await getDoc(sessionRef);
  } catch {
    existingSession = null;
  }

  let authenticatedSalt = primarySalt;
  let authed = false;
  let lastError: unknown = null;

  for (const saltCandidate of candidateSalts) {
    const authTokenHash = await hashAdminPassword(saltCandidate, inputPassword);
    try {
      if (existingSession?.exists()) {
        await updateDoc(sessionRef, {
          authTokenHash,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(sessionRef, {
          uid: fbUser.uid,
          authTokenHash,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      authenticatedSalt = saltCandidate;
      authed = true;
      break;
    } catch (err) {
      lastError = err;
    }
  }

  if (!authed) {
    const msg = lastError instanceof Error ? lastError.message : String(lastError);
    if (msg.toLowerCase().includes('permission')) {
      return { ok: false, error: 'Contraseña de administrador incorrecta.' };
    }
    return { ok: false, error: 'No se pudo verificar la contraseña en Firebase.' };
  }

  try {
    const authSnap = await getDoc(doc(db, 'settings', 'adminAuth'));
    const authData = authSnap.exists() ? (authSnap.data() as AdminAuthConfig) : null;
    if (!authSnap.exists() || authData?.policyVersion !== 2) {
      await setDoc(doc(db, 'settings', 'adminAuth'), {
        salt: INITIAL_ADMIN_SALT,
        passwordHash: INITIAL_ADMIN_HASH,
        policyVersion: 2,
        updatedBy: fbUser.uid,
        updatedAt: serverTimestamp(),
      });
      authenticatedSalt = INITIAL_ADMIN_SALT;
    }
  } catch (err) {
    console.warn('No se pudo inicializar settings/adminAuth:', err);
  }

  try {
    const cfgSnap = await getDoc(doc(db, 'settings', 'appConfig'));
    if (!cfgSnap.exists()) {
      await setDoc(doc(db, 'settings', 'appConfig'), {
        loginMode: 'both',
        studentAuthMode: 'both',
        showRankingToStudents: true,
        adminSalt: authenticatedSalt,
        configVersion: 2,
        updatedBy: fbUser.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      const cfg = cfgSnap.data() as AppConfig;
      if (cfg.configVersion !== 2 || !cfg.studentAuthMode || !cfg.adminSalt) {
        await setDoc(doc(db, 'settings', 'appConfig'), {
          loginMode: 'both',
          studentAuthMode: 'both',
          showRankingToStudents: cfg.showRankingToStudents ?? true,
          adminSalt: authenticatedSalt,
          configVersion: 2,
          updatedBy: fbUser.uid,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    console.warn('No se pudo actualizar settings/appConfig al iniciar admin:', err);
  }

  return { ok: true, uid: fbUser.uid };
}

export async function lockAdminSession(adminUid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'adminSessions', adminUid));
  } catch {
    // ignore if absent
  }
}

export async function changeAdminPassword(params: {
  currentPassword: string;
  newPassword: string;
  adminUid: string;
}): Promise<{ ok: boolean; error?: string }> {
  const trimmedNew = params.newPassword;
  if (trimmedNew.length < 3 || trimmedNew.length > 64) {
    return {
      ok: false,
      error: 'La nueva contraseña debe tener entre 3 y 64 caracteres.',
    };
  }

  const authRef = doc(db, 'settings', 'adminAuth');
  let authSnap;
  try {
    authSnap = await getDoc(authRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/adminAuth');
  }

  const currentSalt = authSnap.exists()
    ? (authSnap.data() as AdminAuthConfig).salt
    : INITIAL_ADMIN_SALT;
  const expectedHash = authSnap.exists()
    ? (authSnap.data() as AdminAuthConfig).passwordHash
    : INITIAL_ADMIN_HASH;

  const candidateCurrent = await hashAdminPassword(currentSalt, params.currentPassword);
  if (candidateCurrent !== expectedHash) {
    return {
      ok: false,
      error: 'La contraseña actual no es correcta.',
    };
  }

  const nextSalt = generateRandomHex(16);
  const nextHash = await hashAdminPassword(nextSalt, trimmedNew);
  const cfg = await readCurrentAppConfig();

  const batch = writeBatch(db);
  batch.set(authRef, {
    salt: nextSalt,
    passwordHash: nextHash,
    policyVersion: 2,
    updatedBy: params.adminUid,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'settings', 'appConfig'), {
    loginMode: cfg.loginMode || 'both',
    studentAuthMode: cfg.studentAuthMode ?? 'both',
    showRankingToStudents: cfg.showRankingToStudents ?? true,
    adminSalt: nextSalt,
    configVersion: 2,
    updatedBy: params.adminUid,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/adminAuth');
  }

  try {
    await updateDoc(doc(db, 'adminSessions', params.adminUid), {
      authTokenHash: nextHash,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `adminSessions/${params.adminUid}`);
  }

  return { ok: true };
}

export async function updateAppConfig(params: {
  studentAuthMode: StudentAuthMode;
  showRankingToStudents: boolean;
  adminUid: string;
}): Promise<void> {
  const current = await readCurrentAppConfig();
  const authSnap = await getDoc(doc(db, 'settings', 'adminAuth')).catch(() => null);
  const adminSalt =
    (authSnap?.exists() ? (authSnap.data() as AdminAuthConfig).salt : undefined) ||
    current.adminSalt ||
    DEFAULT_APP_CONFIG.adminSalt ||
    INITIAL_ADMIN_SALT;

  try {
    await setDoc(doc(db, 'settings', 'appConfig'), {
      loginMode: params.studentAuthMode,
      studentAuthMode: params.studentAuthMode,
      showRankingToStudents: params.showRankingToStudents,
      adminSalt,
      configVersion: 2,
      updatedBy: params.adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/appConfig');
  }
}

export function subscribeAllUsers(onData: (users: UserProfile[]) => void): Unsubscribe {
  const q = query(collection(db, 'users'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as UserProfile);
      list.sort((a, b) => b.xp - a.xp);
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'users')
  );
}

export function subscribeAllRoster(
  onData: (entries: StudentRosterEntry[]) => void
): Unsubscribe {
  const q = query(collection(db, 'roster'), limit(300));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as StudentRosterEntry);
      list.sort((a, b) => a.displayName.localeCompare(b.displayName, 'es'));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'roster')
  );
}

export function subscribeAllLeaderboardAdmin(
  onData: (entries: LeaderboardEntry[]) => void
): Unsubscribe {
  const q = query(collection(db, 'leaderboard'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as LeaderboardEntry);
      list.sort((a, b) => b.xp - a.xp);
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'leaderboard')
  );
}

export async function syncRosterIndexes(
  entries: StudentRosterEntry[],
  users: UserProfile[] = []
): Promise<void> {
  if (entries.length === 0 && users.length === 0) return;
  let batch = writeBatch(db);
  let opsCount = 0;
  const indexedEmails = new Set<string>();

  const flushIfNeeded = async () => {
    if (opsCount >= 400) {
      await batch.commit();
      batch = writeBatch(db);
      opsCount = 0;
    }
  };

  try {
    for (const r of entries) {
      const safeName = r.displayName.slice(0, 60) || 'Estudiante';
      const visible = Boolean(r.rankingVisible);

      const metaRef = doc(db, 'studentMeta', r.rosterId);
      batch.set(metaRef, {
        rosterId: r.rosterId,
        displayName: safeName,
        rankingVisible: visible,
        updatedAt: serverTimestamp(),
      });
      opsCount += 1;

      const trimmedEmail = (r.email || '').trim().toLowerCase();
      if (trimmedEmail && trimmedEmail.includes('@')) {
        const emailHash = await emailToHashId(trimmedEmail);
        indexedEmails.add(trimmedEmail);
        batch.set(doc(db, 'emailIndex', emailHash), {
          emailHash,
          studentId: r.rosterId,
          displayName: safeName,
          rankingVisible: visible,
          active: true,
          updatedAt: serverTimestamp(),
        });
        opsCount += 1;
      }

      const trimmedKey = (r.accessKey || '').trim().toUpperCase();
      if (trimmedKey) {
        const keyHash = await accessKeyToHashId(trimmedKey);
        batch.set(doc(db, 'accessKeys', keyHash), {
          keyHash,
          rosterId: r.rosterId,
          displayName: safeName,
          rankingVisible: visible,
          active: true,
          updatedAt: serverTimestamp(),
        });
        opsCount += 1;
      }

      await flushIfNeeded();
    }

    for (const u of users) {
      const trimmedEmail = (u.email || '').trim().toLowerCase();
      if (!trimmedEmail || !trimmedEmail.includes('@') || indexedEmails.has(trimmedEmail)) continue;
      const emailHash = await emailToHashId(trimmedEmail);
      indexedEmails.add(trimmedEmail);
      batch.set(doc(db, 'emailIndex', emailHash), {
        emailHash,
        studentId: u.uid,
        displayName: (u.displayName || trimmedEmail.split('@')[0] || 'Estudiante').slice(0, 60),
        rankingVisible: u.rankingVisible ?? true,
        active: true,
        updatedAt: serverTimestamp(),
      });
      opsCount += 1;
      await flushIfNeeded();
    }

    if (opsCount > 0) {
      await batch.commit();
    }
  } catch (err) {
    console.warn('No se pudieron sincronizar índices de claves y correos:', err);
  }
}

export async function importStudentsRoster(params: {
  rows: { email?: string; displayName: string; accessKey?: string }[];
  existingRoster: StudentRosterEntry[];
  existingUsers: UserProfile[];
}): Promise<StudentRosterEntry[]> {
  const rosterByEmail = new Map<string, StudentRosterEntry>();
  const keyOwners = new Map<string, string>();

  for (const r of params.existingRoster) {
    if (r.email.trim()) {
      rosterByEmail.set(r.email.trim().toLowerCase(), r);
    }
    if (r.accessKey.trim()) {
      keyOwners.set(r.accessKey.trim().toUpperCase(), r.rosterId);
    }
  }

  const userByEmail = new Map<string, UserProfile>();
  for (const u of params.existingUsers) {
    if (u.email.trim()) {
      userByEmail.set(u.email.trim().toLowerCase(), u);
    }
  }

  const entriesToWrite: {
    rosterId: string;
    isNew: boolean;
    oldAccessKey: string;
    entry: StudentRosterEntry;
  }[] = [];

  for (const row of params.rows) {
    const email = (row.email || '').trim().toLowerCase().slice(0, 160);
    const displayName = row.displayName.trim().slice(0, 60);
    if (!displayName) continue;
    if (email && (!email.includes('@') || email.length > 160)) continue;

    const existing = email ? rosterByEmail.get(email) : undefined;
    const matchedUser = email ? userByEmail.get(email) : undefined;
    const rosterId = existing
      ? existing.rosterId
      : matchedUser
        ? matchedUser.uid
        : email
          ? await emailToRosterId(email)
          : `stu_${generateRandomHex(16)}`;

    const requestedKey = row.accessKey?.trim().toUpperCase().slice(0, 32);

    let accessKey: string;
    if (requestedKey) {
      const owner = keyOwners.get(requestedKey);
      if (owner && owner !== rosterId) {
        throw new Error(`La clave "${requestedKey}" ya está asignada a otro alumno.`);
      }
      accessKey = requestedKey;
    } else if (existing?.accessKey && existing.accessKey.trim().length > 0) {
      accessKey = existing.accessKey.trim().toUpperCase();
    } else {
      let generated = generateAccessKey();
      while (keyOwners.has(generated)) {
        generated = generateAccessKey();
      }
      accessKey = generated;
    }

    keyOwners.set(accessKey, rosterId);
    const linkedUid = existing?.linkedUid || matchedUser?.uid || rosterId;
    const rankingVisible = existing ? existing.rankingVisible : true;
    const finalEmail = email || existing?.email || '';

    entriesToWrite.push({
      rosterId,
      isNew: !existing,
      oldAccessKey: (existing?.accessKey || '').trim().toUpperCase(),
      entry: {
        rosterId,
        email: finalEmail,
        displayName,
        accessKey,
        linkedUid,
        rankingVisible,
      },
    });
  }

  const CHUNK_SIZE = 90;
  for (let i = 0; i < entriesToWrite.length; i += CHUNK_SIZE) {
    const chunk = entriesToWrite.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const item of chunk) {
      const rosterRef = doc(db, 'roster', item.rosterId);
      if (item.isNew) {
        batch.set(rosterRef, {
          ...item.entry,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.update(rosterRef, {
          email: item.entry.email,
          displayName: item.entry.displayName,
          accessKey: item.entry.accessKey,
          linkedUid: item.entry.linkedUid,
          updatedAt: serverTimestamp(),
        });
      }

      batch.set(doc(db, 'studentMeta', item.rosterId), {
        rosterId: item.rosterId,
        displayName: item.entry.displayName,
        rankingVisible: item.entry.rankingVisible,
        updatedAt: serverTimestamp(),
      });

      if (item.entry.email) {
        const emailHash = await emailToHashId(item.entry.email);
        batch.set(doc(db, 'emailIndex', emailHash), {
          emailHash,
          studentId: item.rosterId,
          displayName: item.entry.displayName,
          rankingVisible: item.entry.rankingVisible,
          active: true,
          updatedAt: serverTimestamp(),
        });
      }

      if (item.oldAccessKey && item.oldAccessKey !== item.entry.accessKey) {
        const oldHash = await accessKeyToHashId(item.oldAccessKey);
        batch.delete(doc(db, 'accessKeys', oldHash));
      }

      if (item.entry.accessKey) {
        const newHash = await accessKeyToHashId(item.entry.accessKey);
        batch.set(doc(db, 'accessKeys', newHash), {
          keyHash: newHash,
          rosterId: item.rosterId,
          displayName: item.entry.displayName,
          rankingVisible: item.entry.rankingVisible,
          active: true,
          updatedAt: serverTimestamp(),
        });
      }
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'roster');
    }
  }

  return entriesToWrite.map((item) => item.entry);
}

export async function assignStudentAccessKey(params: {
  rosterId?: string;
  email: string;
  displayName: string;
  customKey?: string;
  existingRoster?: StudentRosterEntry[];
  linkedUid?: string;
}): Promise<string> {
  const email = params.email.trim().toLowerCase().slice(0, 160);
  const displayName =
    params.displayName.trim().slice(0, 60) || (email ? email.split('@')[0] : 'Estudiante');
  const rosterId =
    params.rosterId || (email ? await emailToRosterId(email) : `stu_${generateRandomHex(16)}`);

  const accessKey =
    params.customKey && params.customKey.trim().length > 0
      ? params.customKey.trim().toUpperCase().slice(0, 32)
      : generateAccessKey();

  if (params.existingRoster) {
    const duplicate = params.existingRoster.find(
      (r) => r.rosterId !== rosterId && r.accessKey.trim().toUpperCase() === accessKey
    );
    if (duplicate) {
      throw new Error(`La clave "${accessKey}" ya está asignada a ${duplicate.displayName}.`);
    }
  }

  const ref = doc(db, 'roster', rosterId);
  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `roster/${rosterId}`);
  }

  const existing = snap.exists() ? (snap.data() as StudentRosterEntry) : null;
  const oldAccessKey = (existing?.accessKey || '').trim().toUpperCase();
  const finalDisplayName = existing?.displayName || displayName;
  const finalEmail = email || existing?.email || '';
  const finalRankingVisible = existing ? existing.rankingVisible : true;

  const batch = writeBatch(db);
  if (!snap.exists()) {
    batch.set(ref, {
      rosterId,
      email: finalEmail,
      displayName: finalDisplayName,
      accessKey,
      linkedUid: params.linkedUid || rosterId,
      rankingVisible: finalRankingVisible,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(ref, {
      email: finalEmail,
      accessKey,
      displayName: finalDisplayName,
      linkedUid: params.linkedUid || existing?.linkedUid || rosterId,
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(doc(db, 'studentMeta', rosterId), {
    rosterId,
    displayName: finalDisplayName,
    rankingVisible: finalRankingVisible,
    updatedAt: serverTimestamp(),
  });

  if (finalEmail && finalEmail.includes('@')) {
    const emailHash = await emailToHashId(finalEmail);
    batch.set(doc(db, 'emailIndex', emailHash), {
      emailHash,
      studentId: rosterId,
      displayName: finalDisplayName,
      rankingVisible: finalRankingVisible,
      active: true,
      updatedAt: serverTimestamp(),
    });
  }

  if (oldAccessKey && oldAccessKey !== accessKey) {
    const oldHash = await accessKeyToHashId(oldAccessKey);
    batch.delete(doc(db, 'accessKeys', oldHash));
  }

  const newHash = await accessKeyToHashId(accessKey);
  batch.set(doc(db, 'accessKeys', newHash), {
    keyHash: newHash,
    rosterId,
    displayName: finalDisplayName,
    rankingVisible: finalRankingVisible,
    active: true,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `roster/${rosterId}`);
  }

  return accessKey;
}

export async function setStudentRankingVisibility(params: {
  uid?: string;
  rosterId?: string;
  accessKey?: string;
  email?: string;
  displayName?: string;
  visible: boolean;
}): Promise<void> {
  const batch = writeBatch(db);
  let hasOps = false;
  const effectiveId = params.rosterId || params.uid;
  let knownEmail = (params.email || '').trim().toLowerCase();
  let knownDisplayName = params.displayName || 'Estudiante';

  if (params.rosterId) {
    const rosterRef = doc(db, 'roster', params.rosterId);
    let rSnap;
    try {
      rSnap = await getDoc(rosterRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `roster/${params.rosterId}`);
    }
    if (rSnap.exists()) {
      const rData = rSnap.data() as StudentRosterEntry;
      knownEmail = knownEmail || (rData.email || '').trim().toLowerCase();
      knownDisplayName = rData.displayName || knownDisplayName;

      batch.update(rosterRef, {
        rankingVisible: params.visible,
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'studentMeta', params.rosterId), {
        rosterId: params.rosterId,
        displayName: knownDisplayName,
        rankingVisible: params.visible,
        updatedAt: serverTimestamp(),
      });
      const keyStr = (params.accessKey || rData.accessKey || '').trim().toUpperCase();
      if (keyStr) {
        const keyHash = await accessKeyToHashId(keyStr);
        batch.set(doc(db, 'accessKeys', keyHash), {
          keyHash,
          rosterId: params.rosterId,
          displayName: knownDisplayName,
          rankingVisible: params.visible,
          active: true,
          updatedAt: serverTimestamp(),
        });
      }
      hasOps = true;
    }
  } else if (effectiveId && params.displayName) {
    batch.set(doc(db, 'studentMeta', effectiveId), {
      rosterId: effectiveId,
      displayName: params.displayName.slice(0, 60),
      rankingVisible: params.visible,
      updatedAt: serverTimestamp(),
    });
    hasOps = true;
  }

  if (effectiveId && knownEmail && knownEmail.includes('@')) {
    const emailHash = await emailToHashId(knownEmail);
    batch.set(doc(db, 'emailIndex', emailHash), {
      emailHash,
      studentId: effectiveId,
      displayName: knownDisplayName.slice(0, 60),
      rankingVisible: params.visible,
      active: true,
      updatedAt: serverTimestamp(),
    });
    hasOps = true;
  }

  if (params.uid) {
    const userRef = doc(db, 'users', params.uid);
    const lbRef = doc(db, 'leaderboard', params.uid);

    let uSnap;
    let lbSnap;
    try {
      uSnap = await getDoc(userRef);
      lbSnap = await getDoc(lbRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${params.uid}`);
    }

    if (uSnap.exists()) {
      batch.update(userRef, {
        rankingVisible: params.visible,
        updatedAt: serverTimestamp(),
      });
      hasOps = true;
    }
    if (lbSnap.exists()) {
      batch.update(lbRef, {
        isPublic: params.visible,
        updatedAt: serverTimestamp(),
      });
      hasOps = true;
    }
  }

  if (!hasOps) return;

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `leaderboard/${params.uid || params.rosterId}`);
  }
}

async function commitBatchedDeletes(refs: DocumentReference[]): Promise<void> {
  const CHUNK_SIZE = 400;
  for (let i = 0; i < refs.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    for (const ref of refs.slice(i, i + CHUNK_SIZE)) {
      batch.delete(ref);
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, refs[i]?.path ?? 'users');
    }
  }
}

export async function resetStudentScoreboard(uid: string): Promise<void> {
  const attemptRefs: DocumentReference[] = [];
  const weakRefs: DocumentReference[] = [];

  try {
    const attSnap = await getDocs(
      query(collection(db, 'users', uid, 'attempts'), where('uid', '==', uid))
    );
    attSnap.forEach((d) => attemptRefs.push(d.ref));
    const weakSnap = await getDocs(
      query(collection(db, 'users', uid, 'weakConcepts'), where('uid', '==', uid))
    );
    weakSnap.forEach((d) => weakRefs.push(d.ref));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/attempts`);
  }

  await commitBatchedDeletes([...attemptRefs, ...weakRefs]);

  const userRef = doc(db, 'users', uid);
  const lbRef = doc(db, 'leaderboard', uid);

  let uSnap;
  let lbSnap;
  try {
    uSnap = await getDoc(userRef);
    lbSnap = await getDoc(lbRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }

  const batch = writeBatch(db);
  let hasWrites = false;

  if (uSnap.exists()) {
    batch.update(userRef, {
      xp: 0,
      level: 1,
      currentStreak: 0,
      bestStreak: 0,
      totalAttempts: 0,
      totalCorrect: 0,
      unlockedBadges: [],
      topicProgress: createInitialTopicProgress(),
      updatedAt: serverTimestamp(),
    });
    hasWrites = true;
  }

  if (lbSnap.exists()) {
    batch.update(lbRef, {
      xp: 0,
      level: 1,
      bestStreak: 0,
      totalCorrect: 0,
      totalAttempts: 0,
      badgesCount: 0,
      enterosXp: 0,
      fraccionesXp: 0,
      decimalesXp: 0,
      potenciasXp: 0,
      raicesXp: 0,
      updatedAt: serverTimestamp(),
    });
    hasWrites = true;
  }

  if (!hasWrites) return;

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function resetAllScoreboards(uids: string[]): Promise<void> {
  for (const uid of uids) {
    await resetStudentScoreboard(uid);
  }
}

export async function deleteStudentAccount(params: {
  uid?: string;
  rosterId?: string;
  accessKey?: string;
  email?: string;
}): Promise<void> {
  const refsToDelete: DocumentReference[] = [];

  if (params.uid) {
    try {
      const attSnap = await getDocs(
        query(collection(db, 'users', params.uid, 'attempts'), where('uid', '==', params.uid))
      );
      attSnap.forEach((d) => refsToDelete.push(d.ref));
      const weakSnap = await getDocs(
        query(collection(db, 'users', params.uid, 'weakConcepts'), where('uid', '==', params.uid))
      );
      weakSnap.forEach((d) => refsToDelete.push(d.ref));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${params.uid}/attempts`);
    }
    refsToDelete.push(doc(db, 'users', params.uid));
    refsToDelete.push(doc(db, 'leaderboard', params.uid));
  }

  if (params.rosterId) {
    refsToDelete.push(doc(db, 'roster', params.rosterId));
    refsToDelete.push(doc(db, 'studentMeta', params.rosterId));
  }

  if (params.accessKey && params.accessKey.trim()) {
    const keyHash = await accessKeyToHashId(params.accessKey);
    refsToDelete.push(doc(db, 'accessKeys', keyHash));
  }

  if (params.email && params.email.trim().includes('@')) {
    const emailHash = await emailToHashId(params.email);
    refsToDelete.push(doc(db, 'emailIndex', emailHash));
  }

  if (refsToDelete.length > 0) {
    await commitBatchedDeletes(refsToDelete);
  }
}

export interface AdminMistakeEntry extends AttemptRecord {
  studentId: string;
  studentName: string;
  studentEmail: string;
  createdAtMs: number;
}

export async function fetchAllStudentsMistakes(
  users: UserProfile[],
  roster: StudentRosterEntry[]
): Promise<AdminMistakeEntry[]> {
  const rosterById = new Map<string, StudentRosterEntry>();
  for (const r of roster) {
    rosterById.set(r.rosterId, r);
  }

  const activeUsers = users.filter((u) => u.totalAttempts > 0);
  const allMistakes: AdminMistakeEntry[] = [];

  await Promise.all(
    activeUsers.map(async (u) => {
      const rEntry = rosterById.get(u.uid);
      const studentName = u.displayName || rEntry?.displayName || 'Estudiante';
      const studentEmail = u.email || rEntry?.email || '';
      const q = query(
        collection(db, 'users', u.uid, 'attempts'),
        where('uid', '==', u.uid),
        limit(200)
      );
      try {
        const snap = await getDocs(q);
        snap.forEach((d) => {
          const raw = d.data() as AttemptRecord & { createdAt?: { toMillis?: () => number } };
          if (raw.isCorrect) return;
          allMistakes.push({
            ...raw,
            id: d.id,
            studentId: u.uid,
            studentName,
            studentEmail,
            createdAtMs: raw.createdAt?.toMillis ? raw.createdAt.toMillis() : Date.now(),
          });
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `users/${u.uid}/attempts`);
      }
    })
  );

  allMistakes.sort((a, b) => b.createdAtMs - a.createdAtMs);
  return allMistakes;
}
