'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { Auth, getAuth, signInWithEmailAndPassword as firebaseSignInWithEmailAndPassword } from 'firebase/auth';
import { Firestore, getFirestore, setDoc, addDoc, updateDoc, deleteDoc, CollectionReference, DocumentReference, SetOptions } from 'firebase/firestore';
import { FirebaseProvider, useAuth, useFirestore, useFirebaseApp, useMemoFirebase, useUser } from './provider';
import { FirebaseClientProvider } from './client-provider';
import { useCollection } from './firestore/use-collection';
import { useDoc } from './firestore/use-doc';
import { errorEmitter } from './error-emitter';
import { FirestorePermissionError } from './errors';


// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase(): { firebaseApp: FirebaseApp | null, auth: Auth | null, firestore: Firestore | null } {
  if (getApps().length) {
    const app = getApp();
    return getSdks(app);
  }

  // Firebase App Hosting integrates with initializeApp() to provide environment variables.
  // It's critical to attempt initialization without arguments first.
  try {
    const app = initializeApp();
    return getSdks(app);
  } catch (e) {
    if (process.env.NODE_ENV === "production") {
      console.warn('Automatic initialization failed. Falling back to firebaseConfig.', e);
    }
  }

  // Fallback for local dev or if auto-init fails
  if (!firebaseConfig.apiKey) {
    console.error("Firebase config is missing API key. Firebase will not be initialized.");
    return { firebaseApp: null, auth: null, firestore: null };
  }
  try {
    const app = initializeApp(firebaseConfig);
    return getSdks(app);
  } catch(e) {
    console.error("Failed to initialize Firebase with provided config.", e);
    return { firebaseApp: null, auth: null, firestore: null };
  }
}

export function getSdks(firebaseApp: FirebaseApp) {
  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: getFirestore(firebaseApp)
  };
}

// Non-blocking Firestore operations with centralized error handling.
export function setDocumentNonBlocking(docRef: DocumentReference, data: any, options?: SetOptions) {
  setDoc(docRef, data, options || {}).catch(error => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: docRef.path,
        operation: 'write',
        requestResourceData: data,
      })
    )
  })
}

export function addDocumentNonBlocking(colRef: CollectionReference, data: any) {
  const promise = addDoc(colRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data,
        })
      )
    });
  return promise;
}

export function updateDocumentNonBlocking(docRef: DocumentReference, data: any) {
  updateDoc(docRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data,
        })
      )
    });
}

export function deleteDocumentNonBlocking(docRef: DocumentReference) {
  deleteDoc(docRef)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        })
      )
    });
}

// Non-blocking sign-in to avoid awaiting and let the onAuthStateChanged listener handle the result.
export function signInWithEmailAndPassword(auth: any, email: string, password: string) {
    firebaseSignInWithEmailAndPassword(auth, email, password).catch(err => {
        // Errors are caught by the auth listener, but you can add specific logging here if needed.
        console.error("Sign-in error:", err.code);
    });
}


export {
    FirebaseProvider,
    FirebaseClientProvider,
    useCollection,
    useDoc,
    useUser,
    useFirebaseApp,
    useFirestore,
    useAuth,
    useMemoFirebase,
    FirestorePermissionError,
    errorEmitter
};
