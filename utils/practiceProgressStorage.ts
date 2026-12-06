import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';

declare const require: (moduleName: 'expo-sqlite') => typeof import('expo-sqlite');

const WEB_STORAGE_PREFIX = '@csir_net_exam_progress_v1';
const DATABASE_NAME = 'csir-net-progress.db';

let databasePromise: Promise<SQLiteDatabase> | undefined;

async function getNativeDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = Promise.resolve().then(() =>
      require('expo-sqlite').openDatabaseAsync(DATABASE_NAME)
    );
  }

  try {
    const database = await databasePromise;
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS exam_progress (
        exam_id TEXT PRIMARY KEY NOT NULL,
        progress_json TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `);
    return database;
  } catch (error) {
    databasePromise = undefined;
    throw error;
  }
}

function getWebStorage(): Storage {
  if (typeof globalThis.localStorage === 'undefined') {
    throw new Error('Browser local storage is unavailable.');
  }
  return globalThis.localStorage;
}

function getWebStorageKey(examId: string): string {
  return `${WEB_STORAGE_PREFIX}:${examId}`;
}

async function saveNativeProgress(examId: string, progressJson: string): Promise<void> {
  const database = await getNativeDatabase();
  await database.runAsync(
    `INSERT INTO exam_progress (exam_id, progress_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(exam_id) DO UPDATE SET
       progress_json = excluded.progress_json,
       updated_at = excluded.updated_at`,
    examId,
    progressJson,
    Date.now()
  );
}

export async function loadPracticeProgress(
  examId: string,
  legacyStorageKey: string
): Promise<string | null> {
  if (Platform.OS === 'web') {
    const storage = getWebStorage();
    const storageKey = getWebStorageKey(examId);
    const current = storage.getItem(storageKey);
    if (current !== null) return current;

    const legacy = await AsyncStorage.getItem(legacyStorageKey);
    if (legacy !== null) storage.setItem(storageKey, legacy);
    return legacy;
  }

  const database = await getNativeDatabase();
  const row = await database.getFirstAsync<{ progress_json: string }>(
    'SELECT progress_json FROM exam_progress WHERE exam_id = ?',
    examId
  );
  if (row) return row.progress_json;

  const legacy = await AsyncStorage.getItem(legacyStorageKey);
  if (legacy !== null) {
    await saveNativeProgress(examId, legacy);
    await AsyncStorage.removeItem(legacyStorageKey);
  }
  return legacy;
}

export async function savePracticeProgress(
  examId: string,
  legacyStorageKey: string,
  progress: string
): Promise<void> {
  if (Platform.OS === 'web') {
    getWebStorage().setItem(getWebStorageKey(examId), progress);
    return;
  }

  await saveNativeProgress(examId, progress);
  await AsyncStorage.removeItem(legacyStorageKey);
}

export async function removePracticeProgress(
  examId: string,
  legacyStorageKey: string
): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(legacyStorageKey);
    getWebStorage().removeItem(getWebStorageKey(examId));
    return;
  }

  await AsyncStorage.removeItem(legacyStorageKey);
  const database = await getNativeDatabase();
  await database.runAsync('DELETE FROM exam_progress WHERE exam_id = ?', examId);
}
