import { auth, db, storage } from './firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User
} from 'firebase/auth';
import { 
  collection, 
  query, 
  onSnapshot, 
  addDoc, 
  doc, 
  setDoc, 
  getDoc,
  deleteDoc,
  serverTimestamp,
  orderBy
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { JournalEntry, UserProfile, HelpQuery, Idea } from '../types';

export const AuthService = {
  onAuthStateChange: (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, callback);
  },

  signIn: (email: string, pass: string) => signInWithEmailAndPassword(auth, email, pass),
  
  signUp: async (email: string, pass: string, name: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    await setDoc(doc(db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      name,
      email,
      streak: 0,
      totalEntries: 0,
      joinedAt: new Date().toISOString()
    });
    return cred;
  },

  signOut: () => signOut(auth),
};

export const StorageService = {
  getProfile: async (uid: string) => {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? snap.data() as UserProfile : null;
  },

  subscribeToProfile: (uid: string, callback: (profile: UserProfile | null) => void, onError?: (error: any) => void) => {
    return onSnapshot(doc(db, 'users', uid), (snap) => {
      callback(snap.exists() ? snap.data() as UserProfile : null);
    }, onError);
  },

  updateProfile: async (uid: string, data: Partial<UserProfile>) => {
    return await setDoc(doc(db, 'users', uid), data, { merge: true });
  },

  uploadImage: async (uid: string, file: File): Promise<string> => {
    const storageRef = ref(storage, `users/${uid}/images/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  },

  saveEntry: async (uid: string, entry: Omit<JournalEntry, 'id' | 'createdAt'>) => {
    return await addDoc(collection(db, `users/${uid}/entries`), {
      ...entry,
      createdAt: serverTimestamp(),
    });
  },

  getEntries: (uid: string, callback: (entries: JournalEntry[]) => void, onError?: (error: any) => void) => {
    const q = query(
      collection(db, `users/${uid}/entries`),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snap) => {
      const entries = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()?.toISOString() || new Date().toISOString()
      })) as JournalEntry[];
      callback(entries);
    }, onError);
  },

  saveHelpQuery: async (uid: string, helpQuery: Omit<HelpQuery, 'id' | 'createdAt'>) => {
    return await addDoc(collection(db, `users/${uid}/help_queries`), {
      ...helpQuery,
      createdAt: serverTimestamp(),
    });
  },

  saveIdea: async (uid: string, idea: Omit<Idea, 'id' | 'createdAt'>) => {
    return await addDoc(collection(db, `users/${uid}/ideas`), {
      ...idea,
      createdAt: serverTimestamp(),
    });
  },

  getIdeas: (uid: string, callback: (ideas: Idea[]) => void, onError?: (error: any) => void) => {
    const q = query(
      collection(db, `users/${uid}/ideas`),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snap) => {
      const ideas = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()?.toISOString() || new Date().toISOString()
      })) as Idea[];
      callback(ideas);
    }, onError);
  },

  deleteIdea: async (uid: string, ideaId: string) => {
    return await deleteDoc(doc(db, `users/${uid}/ideas`, ideaId));
  }
};
