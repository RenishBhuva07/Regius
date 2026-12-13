import React, { useEffect, useState } from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';

import { SVGS } from '../Assets/Images';
import {
  loadProfileData,
  subscribeProfileUpdates,
} from '../Utils/profileStorage';

export interface ProfileAvatarProps {
  photoUri?: string | null;
  size: number;
  style?: StyleProp<ImageStyle>;
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = React.memo(
  ({ photoUri, size, style }) => {
    const [hasLoadError, setHasLoadError] = useState(false);

    useEffect(() => {
      setHasLoadError(false);
    }, [photoUri]);

    if (photoUri && !hasLoadError) {
      return (
        <Image
          source={{ uri: photoUri }}
          style={[
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            },
            style,
          ]}
          resizeMode="cover"
          onError={() => setHasLoadError(true)}
        />
      );
    }

    return <SVGS.RegiusAvatar width={size} height={size} />;
  },
);

export function useProfilePhoto(): string | undefined {
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);

  useEffect(() => {
    let mounted = true;
    loadProfileData().then(data => {
      if (mounted) {
        setPhotoUri(data.photoUri);
      }
    });

    const unsubscribe = subscribeProfileUpdates(updated => {
      if (mounted) {
        setPhotoUri(updated.photoUri);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return photoUri;
}
