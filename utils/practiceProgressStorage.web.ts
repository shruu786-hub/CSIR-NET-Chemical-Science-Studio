const WEB_STORAGE_PREFIX = '@csir_net_exam_progress_v1';

function getWebStorage(): Storage {
  if (typeof globalThis.localStorage === 'undefined') {
    throw new Error('Browser local storage is unavailable.');
  }
  return globalThis.localStorage;
}

function getWebStorageKey(examId: string): string {
  return `${WEB_STORAGE_PREFIX}:${examId}`;
}

export async function loadPracticeProgress(
  examId: string,
  legacyStorageKey: string
): Promise<string | null> {
  const storage = getWebStorage();
  const storageKey = getWebStorageKey(examId);
  const current = storage.getItem(storageKey);
  if (current !== null) return current;

  const legacy = storage.getItem(legacyStorageKey);
  if (legacy !== null) storage.setItem(storageKey, legacy);
  return legacy;
}

export async function savePracticeProgress(
  examId: string,
  _legacyStorageKey: string,
  progress: string
): Promise<void> {
  getWebStorage().setItem(getWebStorageKey(examId), progress);
}

export async function removePracticeProgress(
  examId: string,
  legacyStorageKey: string
): Promise<void> {
  const storage = getWebStorage();
  storage.removeItem(legacyStorageKey);
  storage.removeItem(getWebStorageKey(examId));
}
