import { useState, useCallback } from 'react';
import { collection, addDoc, serverTimestamp, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errCode =
    typeof error === 'object' && error !== null && 'code' in error && typeof (error as { code?: unknown }).code === 'string'
      ? (error as { code: string }).code
      : null;
  const rawMessage = error instanceof Error ? error.message : String(error);
  const sanitizedError = errCode || rawMessage.slice(0, 160);

  const isPermissionError =
    sanitizedError.toLowerCase().includes('permission') ||
    sanitizedError.toLowerCase().includes('insufficient');

  // Privacy-by-design: log only non-PII diagnostic fields (never user emails, UIDs, or provider data)
  const errInfo: FirestoreErrorInfo = {
    error: sanitizedError,
    operationType,
    path,
  };

  if (isPermissionError) {
    console.warn('Firestore operation rejected by security rules:', JSON.stringify(errInfo));
  } else {
    console.error('Firestore diagnostic error:', JSON.stringify(errInfo));
  }
}

// Use this for recording visitor analytics / feature usage
export function useAnalytics() {
  const recordEvent = useCallback(async (eventName: string, metadata?: Record<string, any>) => {
    if (!db) {
      console.warn('Firebase DB not initialized. Skipping analytics log:', eventName);
      return;
    }
    
    try {
      const docData: any = {
        event: eventName,
        userAgent: navigator.userAgent.substring(0, 300),
        timestamp: serverTimestamp(),
      };
      if (metadata) {
        docData.metadata = metadata;
      }

      await addDoc(collection(db, 'analytics'), docData);
    } catch (error) {
      console.warn('Failed to log analytics (could be insufficient permissions). Tracking error:');
      handleFirestoreError(error, OperationType.CREATE, 'analytics');
    }
  }, []);

  return { recordEvent };
}

// Use this for submitting contact requests (matches exact firestore.rules schema)
export function useContact() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitContact = useCallback(async (email: string, message: string): Promise<boolean> => {
    setIsSubmitting(true);
    setError(null);
    setSuccess(false);

    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!db) {
      setIsSubmitting(false);
      return false;
    }

    try {
      if (
        trimmedEmail.length < 5 ||
        trimmedEmail.length > 200 ||
        !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmedEmail)
      ) {
        throw new Error('Please enter a valid email address.');
      }
      if (!trimmedMessage) {
        throw new Error('Please enter a message before sending.');
      }

      await addDoc(collection(db, 'contacts'), {
        email: trimmedEmail,
        message: trimmedMessage.substring(0, 5000),
        createdAt: serverTimestamp(),
      });
      setSuccess(true);
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to archive message in Cloud Firestore.');
      handleFirestoreError(err, OperationType.CREATE, 'contacts');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return { submitContact, isSubmitting, success, error };
}

// Hook to pull dynamic configuration
export function useFeatureFlags() {
  // In a real app, you might use onSnapshot to stay up to date.
  // We provide a stub that just fetches the current config.
  const [flags, setFlags] = useState<Record<string, boolean>>({
    enableMiniBrain: true,
    enableScan: true,
  });

  const loadFlags = useCallback(async () => {
    if (!db) return;
    try {
      // Just an example. Our rules allow reading featureFlags. 
      const snap = await getDocs(query(collection(db, 'featureFlags'), limit(1)));
      if (!snap.empty) {
        setFlags(snap.docs[0].data() as Record<string, boolean>);
      }
    } catch (error) {
      console.error('Error fetching feature flags:', error);
      handleFirestoreError(error, OperationType.LIST, 'featureFlags');
    }
  }, []);

  return { flags, loadFlags };
}

export function useScanLog() {
  const recordScan = useCallback(async (mode: string, resultData: string) => {
    if (!db) return;
    try {
        await addDoc(collection(db, 'scans'), {
            mode,
            scanResult: resultData.substring(0, 2000),
            createdAt: serverTimestamp(),
        });
    } catch (err) {
        console.error('Error saving scan result:', err);
        handleFirestoreError(err, OperationType.CREATE, 'scans');
    }
  }, []);

  return { recordScan };
}

