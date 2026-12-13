import { NativeModules } from 'react-native';

interface RegiusProfilePhotoNative {
  pickPhoto: () => Promise<{ uri: string } | null>;
  commitPhoto: (stagedUri: string) => Promise<{ fileName: string; uri: string }>;
  resolvePhotoUri: (reference: string) => Promise<string | null>;
  deleteFile: (filePathOrRef: string) => Promise<void>;
}

const getNativeModule = (): RegiusProfilePhotoNative | undefined =>
  NativeModules.RegiusProfilePhoto as RegiusProfilePhotoNative | undefined;

export const ProfilePhotoService = {
  async pickPhoto(): Promise<string | null> {
    const native = getNativeModule();
    if (!native?.pickPhoto) {
      throw new Error('System photo picker is unavailable on this device.');
    }
    const result = await native.pickPhoto();
    return result?.uri ?? null;
  },

  async commitPhoto(
    stagedUri: string,
  ): Promise<{ fileName: string; uri: string }> {
    const native = getNativeModule();
    if (!native?.commitPhoto) {
      throw new Error('Local photo storage is unavailable on this device.');
    }
    return native.commitPhoto(stagedUri);
  },

  async resolvePhotoUri(reference?: string | null): Promise<string | null> {
    const trimmed = reference?.trim();
    if (!trimmed) {
      return null;
    }
    const native = getNativeModule();
    if (!native?.resolvePhotoUri) {
      return trimmed.startsWith('file://') || trimmed.startsWith('/')
        ? trimmed
        : null;
    }
    try {
      return await native.resolvePhotoUri(trimmed);
    } catch {
      return null;
    }
  },

  async deleteFile(filePathOrRef?: string | null): Promise<void> {
    const trimmed = filePathOrRef?.trim();
    if (!trimmed) {
      return;
    }
    const native = getNativeModule();
    if (!native?.deleteFile) {
      return;
    }
    try {
      await native.deleteFile(trimmed);
    } catch {
      // Ignore cleanup errors for missing or already-deleted files
    }
  },
};
