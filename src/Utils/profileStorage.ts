import AsyncStorage from '@react-native-async-storage/async-storage';
import { ProfilePhotoService } from '../Services/Profile/ProfilePhotoService';
import { ReminderVoiceScriptService } from '../Services/Reminders/ReminderVoiceScriptService';

export const PROFILE_STORAGE_KEY = '@regius_profile_data';

export interface ProfileData {
  name: string;
  email: string;
  bio: string;
  role: string;
  photoRef?: string;
  photoUri?: string;
}

export interface SaveProfileDraftInput {
  name: string;
  email: string;
  bio: string;
  role: string;
  previousPhotoRef?: string;
  pendingStagedUri?: string | null;
  removePhoto?: boolean;
}

export const EMPTY_PROFILE_DATA: ProfileData = {
  name: '',
  email: '',
  bio: '',
  role: '',
};

type ProfileListener = (profile: ProfileData) => void;
const profileListeners = new Set<ProfileListener>();

export function subscribeProfileUpdates(
  listener: ProfileListener,
): () => void {
  profileListeners.add(listener);
  return () => {
    profileListeners.delete(listener);
  };
}

function notifyProfileListeners(profile: ProfileData): void {
  profileListeners.forEach(listener => {
    try {
      listener(profile);
    } catch {
      // Ignore listener errors
    }
  });
}

export async function loadProfileData(): Promise<ProfileData> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { ...EMPTY_PROFILE_DATA };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { ...EMPTY_PROFILE_DATA };
    }

    const base: ProfileData = {
      name: typeof parsed.name === 'string' ? parsed.name.trim() : '',
      email: typeof parsed.email === 'string' ? parsed.email.trim() : '',
      bio: typeof parsed.bio === 'string' ? parsed.bio.trim() : '',
      role: typeof parsed.role === 'string' ? parsed.role.trim() : '',
    };

    const rawPhotoRef =
      typeof parsed.photoRef === 'string' ? parsed.photoRef.trim() : '';
    if (rawPhotoRef) {
      base.photoRef = rawPhotoRef;
      const resolvedUri = await ProfilePhotoService.resolvePhotoUri(rawPhotoRef);
      if (resolvedUri) {
        base.photoUri = resolvedUri;
      }
    }

    return base;
  } catch {
    return { ...EMPTY_PROFILE_DATA };
  }
}

export async function saveProfileData(data: ProfileData): Promise<ProfileData> {
  const persistedPayload: {
    name: string;
    email: string;
    bio: string;
    role: string;
    photoRef?: string;
  } = {
    name: data.name.trim(),
    email: data.email.trim(),
    bio: data.bio.trim(),
    role: data.role.trim(),
  };

  const trimmedPhotoRef = data.photoRef?.trim();
  if (trimmedPhotoRef) {
    persistedPayload.photoRef = trimmedPhotoRef;
  }

  await AsyncStorage.setItem(
    PROFILE_STORAGE_KEY,
    JSON.stringify(persistedPayload),
  );
  ReminderVoiceScriptService.invalidateNameCache();

  const result: ProfileData = {
    name: persistedPayload.name,
    email: persistedPayload.email,
    bio: persistedPayload.bio,
    role: persistedPayload.role,
  };

  if (persistedPayload.photoRef) {
    result.photoRef = persistedPayload.photoRef;
    if (data.photoUri) {
      result.photoUri = data.photoUri;
    } else {
      const resolved = await ProfilePhotoService.resolvePhotoUri(
        persistedPayload.photoRef,
      );
      if (resolved) {
        result.photoUri = resolved;
      }
    }
  }

  notifyProfileListeners(result);
  return result;
}

/**
 * Commits any staged photo into durable app-private storage, persists the
 * profile record, and cleans up superseded or temporary files only after save succeeds.
 */
export async function saveProfileWithPhoto(
  input: SaveProfileDraftInput,
): Promise<ProfileData> {
  const previousPhotoRef = input.previousPhotoRef?.trim() || undefined;
  const stagedUri = input.pendingStagedUri?.trim() || null;

  let nextPhotoRef = input.removePhoto ? undefined : previousPhotoRef;
  let nextPhotoUri: string | undefined;
  let newlyCommittedRef: string | undefined;

  if (stagedUri) {
    const committed = await ProfilePhotoService.commitPhoto(stagedUri);
    newlyCommittedRef = committed.fileName;
    nextPhotoRef = committed.fileName;
    nextPhotoUri = committed.uri;
  }

  try {
    const saved = await saveProfileData({
      name: input.name,
      email: input.email,
      bio: input.bio,
      role: input.role,
      photoRef: nextPhotoRef,
      photoUri: nextPhotoUri,
    });

    if (stagedUri) {
      await ProfilePhotoService.deleteFile(stagedUri);
    }
    if (
      previousPhotoRef &&
      (input.removePhoto || (newlyCommittedRef && newlyCommittedRef !== previousPhotoRef))
    ) {
      await ProfilePhotoService.deleteFile(previousPhotoRef);
    }

    return saved;
  } catch (error) {
    if (newlyCommittedRef) {
      await ProfilePhotoService.deleteFile(newlyCommittedRef);
    }
    throw error;
  }
}
