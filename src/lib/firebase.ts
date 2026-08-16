/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  projectId: "quick-garden-ppt51",
  appId: "1:586085697236:web:191f5cb070695097e25d41",
  apiKey: "AIzaSyBAmcixtANVOUOQwyhsUSG1m3zv3gYS2XE",
  authDomain: "quick-garden-ppt51.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-examcorrectionpo-323c3490-e5dc-4e4f-b227-96a7e84840a5",
  storageBucket: "quick-garden-ppt51.firebasestorage.app",
  messagingSenderId: "586085697236",
  measurementId: "",
  oAuthClientId: "586085697236-fggj6fobmos42tb7bl1mlq8upgmohfa4.apps.googleusercontent.com"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export default app;
