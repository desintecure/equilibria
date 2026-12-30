import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInAnonymously, signInWithPopup, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserSettings, WeekData } from '../types';
import { defaultSettings, AppState } from './storage';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Initialize anonymous auth or ensure session for cloud sync
export async function initCloudAuth(): Promise<string> {
  if (auth.currentUser) return auth.currentUser.uid;
  try {
    const cred = await signInAnonymously(auth);
    return cred.user.uid;
  } catch (e) {
    console.warn('Auth anônima falhou:', e);
    return 'anon-user';
  }
}

const USER_DOC_ID = 'main_user_data';

export async function loadCloudState(): Promise<AppState | null> {
  try {
    await initCloudAuth();
    const userDocRef = doc(db, 'equilibra_userData', USER_DOC_ID);
    const userSnap = await getDoc(userDocRef);

    let settings: UserSettings = defaultSettings;
    if (userSnap.exists()) {
      settings = { ...defaultSettings, ...(userSnap.data() as Partial<UserSettings>) };
    }

    const weeksSnap = await getDocs(collection(db, 'equilibra_weeks'));
    const weeksData: Record<string, WeekData> = {};
    weeksSnap.forEach((d) => {
      const data = d.data() as WeekData;
      if (data && data.weekStartDate) {
        weeksData[data.weekStartDate] = data;
      }
    });

    if (!userSnap.exists() && weeksSnap.empty) {
      return null; // No cloud data found, fallback to localStorage
    }

    return { settings, weeksData };
  } catch (e) {
    console.error('Erro ao carregar do Firestore:', e);
    return null;
  }
}

export async function saveCloudState(state: AppState): Promise<void> {
  try {
    await initCloudAuth();
    const userDocRef = doc(db, 'equilibra_userData', USER_DOC_ID);
    await setDoc(userDocRef, {
      ...state.settings,
      updatedAt: new Date().toISOString(),
    }, { merge: true });

    // Save weeks
    for (const [weekKey, weekObj] of Object.entries(state.weeksData)) {
      const weekRef = doc(db, 'equilibra_weeks', weekKey);
      await setDoc(weekRef, weekObj, { merge: true });
    }
  } catch (e) {
    console.error('Erro ao salvar no Firestore:', e);
  }
}
