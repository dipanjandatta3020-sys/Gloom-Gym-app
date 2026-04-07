/* ============================================================
   GLOOM GYM APP — Firestore Data Layer (db.js)
   All Firestore CRUD operations. Clean, modular, async/await.
   ============================================================ */

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import {
  getFirestore,
  doc,
  setDoc,
  addDoc,
  getDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  collection,
  query,
  where,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBEJa-qUwWdawRbmcNiOMS_s_4CxR-E1gM",
  authDomain: "trainers-by-gloom.firebaseapp.com",
  projectId: "trainers-by-gloom",
  storageBucket: "trainers-by-gloom.firebasestorage.app",
  messagingSenderId: "567951662724",
  appId: "1:567951662724:web:df69a1f4086b02cc062cd1",
  measurementId: "G-XMQQDHZC6K"
};

let fbApp;
try { fbApp = initializeApp(firebaseConfig); } catch (e) {
  const { getApp } = await import("https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js");
  fbApp = getApp();
}
const db = getFirestore(fbApp);


// ═══════════════════════════════════════════════════════════════
//  USER PROFILE
// ═══════════════════════════════════════════════════════════════
export async function saveUserProfile(uid, email) {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { email, createdAt: serverTimestamp() });
  }
}

export async function updateDoc_generic(uid, fields) {
  await updateDoc(doc(db, 'users', uid), fields);
}


// ═══════════════════════════════════════════════════════════════
//  CLIENTS
// ═══════════════════════════════════════════════════════════════

export async function addClient(uid, { name, gender, age, goal, phone, photo, notes }) {
  const ref = collection(db, 'users', uid, 'clients');
  const docRef = await addDoc(ref, {
    name: name,
    gender: gender || '',
    age: age || '',
    goal: goal || '',
    phone: phone || '',
    photo: photo || '',
    notes: notes || '',
    pinned: false,
    archived: false,
    createdAt: serverTimestamp()
  });
  return { id: docRef.id };
}

export async function getClients(uid) {
  const ref = collection(db, 'users', uid, 'clients');
  const q = query(ref, orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateClient(uid, clientId, fields) {
  await updateDoc(doc(db, 'users', uid, 'clients', clientId), fields);
}

export async function deleteClient(uid, clientId) {
  await deleteDoc(doc(db, 'users', uid, 'clients', clientId));
}


// ═══════════════════════════════════════════════════════════════
//  WORKOUTS
// ═══════════════════════════════════════════════════════════════

export async function addWorkout(uid, { clientId, title, data }) {
  const ref = collection(db, 'users', uid, 'workouts');
  const docRef = await addDoc(ref, {
    clientId: clientId,
    title: title,
    data: data || {},
    createdAt: serverTimestamp()
  });
  return { id: docRef.id };
}

export async function getWorkouts(uid) {
  const ref = collection(db, 'users', uid, 'workouts');
  const q = query(ref, orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getWorkoutsForClient(uid, clientId) {
  const ref = collection(db, 'users', uid, 'workouts');
  const q = query(ref, where('clientId', '==', clientId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function deleteWorkout(uid, workoutId) {
  await deleteDoc(doc(db, 'users', uid, 'workouts', workoutId));
}


// ═══════════════════════════════════════════════════════════════
//  DIETS
// ═══════════════════════════════════════════════════════════════

export async function addDiet(uid, { clientId, title, data }) {
  const ref = collection(db, 'users', uid, 'diets');
  const docRef = await addDoc(ref, {
    clientId: clientId,
    title: title,
    data: data || {},
    createdAt: serverTimestamp()
  });
  return { id: docRef.id };
}

export async function getDiets(uid) {
  const ref = collection(db, 'users', uid, 'diets');
  const q = query(ref, orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getDietsForClient(uid, clientId) {
  const ref = collection(db, 'users', uid, 'diets');
  const q = query(ref, where('clientId', '==', clientId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function deleteDiet(uid, dietId) {
  await deleteDoc(doc(db, 'users', uid, 'diets', dietId));
}
