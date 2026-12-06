import AsyncStorage from '@react-native-async-storage/async-storage';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

const DATABASE_NAME = 'csir-net-progress.db';

let databasePromise: Promise<SQLiteDatabase> | undefined;

async function getNativeDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync(DATABASE_NAME);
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
  await saveNativeProgress(examId, progress);
  await AsyncStorage.removeItem(legacyStorageKey);
}

export async function removePracticeProgress(
  examId: string,
  legacyStorageKey: string
): Promise<void> {
  await AsyncStorage.removeItem(legacyStorageKey);
  const database = await getNativeDatabase();
  await database.runAsync('DELETE FROM exam_progress WHERE exam_id = ?', examId);
}
