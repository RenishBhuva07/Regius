import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionSheetIOS,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Camera, Check, ShieldCheck } from 'lucide-react-native';
import Toast from 'react-native-toast-message';

import { Colors, withAlpha } from '../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';
import { ProfileAvatar } from '../../Common/ProfileAvatar';
import { StickyActionDock } from '../../Common/StickyActionDock';
import { StickyBottomButton } from '../../Common/StickyBottomButton';
import { SubScreenHeader } from '../../Common/SubScreenHeader';
import { useScrollReactiveHeader } from '../../Common/useScrollReactiveHeader';
import { AuthContext } from '../../Context/AuthContext';
import { ProfilePhotoService } from '../../Services/Profile/ProfilePhotoService';
import { Fonts } from '../../Theme/fonts';
import { useTheme } from '../../Theme/ThemeContext';
import {
  EMPTY_PROFILE_DATA,
  loadProfileData,
  ProfileData,
  saveProfileWithPhoto,
} from '../../Utils/profileStorage';
import { SettingsBackgroundSvg } from '../Settings/Components/SettingsBackgroundSvg';
import { ProfileCredentialsForm } from './Components';

export const EditProfileScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { isDarkMode, Colors: themeColors } = useTheme();
  const { isAuthenticated, user } = useContext(AuthContext);
  const { scrollY, isScrolled, handleScroll } = useScrollReactiveHeader();

  const [baseline, setBaseline] = useState<ProfileData>(EMPTY_PROFILE_DATA);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [role, setRole] = useState('');
  const [pendingStagedUri, setPendingStagedUri] = useState<string | null>(null);
  const [isPhotoRemoved, setIsPhotoRemoved] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const allowExitRef = useRef(false);
  const pendingStagedUriRef = useRef<string | null>(null);
  pendingStagedUriRef.current = pendingStagedUri;

  useEffect(() => {
    let mounted = true;
    loadProfileData().then(data => {
      if (!mounted) return;
      setBaseline(data);
      setName(data.name);
      setEmail(data.email);
      setBio(data.bio);
      setRole(data.role);
      setPendingStagedUri(null);
      setIsPhotoRemoved(false);
      setIsLoaded(true);
    });
    return () => {
      mounted = false;
      if (pendingStagedUriRef.current) {
        ProfilePhotoService.deleteFile(pendingStagedUriRef.current);
      }
    };
  }, []);

  const draftPhotoUri = useMemo(() => {
    if (pendingStagedUri) return pendingStagedUri;
    if (isPhotoRemoved) return undefined;
    return baseline.photoUri;
  }, [pendingStagedUri, isPhotoRemoved, baseline.photoUri]);

  const hasPhotoChange = useMemo(() => {
    if (!isLoaded) return false;
    return (
      Boolean(pendingStagedUri) ||
      (isPhotoRemoved && Boolean(baseline.photoRef || baseline.photoUri))
    );
  }, [isLoaded, pendingStagedUri, isPhotoRemoved, baseline.photoRef, baseline.photoUri]);

  const isDirty = useMemo(() => {
    if (!isLoaded) return false;
    return (
      name.trim() !== baseline.name ||
      email.trim() !== baseline.email ||
      bio.trim() !== baseline.bio ||
      role.trim() !== baseline.role ||
      hasPhotoChange
    );
  }, [isLoaded, name, email, bio, role, baseline, hasPhotoChange]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e: any) => {
      if (allowExitRef.current || !isDirty) {
        return;
      }
      e.preventDefault();
      Alert.alert(
        'Discard unsaved changes?',
        'You have unsaved edits to your profile. Discard them and go back?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => {
              allowExitRef.current = true;
              navigation.dispatch(e.data.action);
            },
          },
        ],
      );
    });
    return unsubscribe;
  }, [navigation, isDirty]);

  const handleChooseFromPhotos = useCallback(async () => {
    try {
      const pickedUri = await ProfilePhotoService.pickPhoto();
      if (!pickedUri) {
        return;
      }
      const previousStaged = pendingStagedUriRef.current;
      if (previousStaged && previousStaged !== pickedUri) {
        ProfilePhotoService.deleteFile(previousStaged);
      }
      setPendingStagedUri(pickedUri);
      setIsPhotoRemoved(false);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Photo Selection Failed',
        text2:
          error?.message || 'Could not open your photo library. Please try again.',
      });
    }
  }, []);

  const handleRemovePhoto = useCallback(() => {
    const previousStaged = pendingStagedUriRef.current;
    if (previousStaged) {
      ProfilePhotoService.deleteFile(previousStaged);
    }
    setPendingStagedUri(null);
    setIsPhotoRemoved(Boolean(baseline.photoRef || baseline.photoUri));
  }, [baseline.photoRef, baseline.photoUri]);

  const handleOpenPhotoOptions = useCallback(() => {
    const hasCustomPhoto = Boolean(draftPhotoUri);
    if (Platform.OS === 'ios') {
      const options = hasCustomPhoto
        ? ['Choose from Photos', 'Remove Photo', 'Cancel']
        : ['Choose from Photos', 'Cancel'];
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          destructiveButtonIndex: hasCustomPhoto ? 1 : undefined,
          cancelButtonIndex: hasCustomPhoto ? 2 : 1,
        },
        buttonIndex => {
          if (buttonIndex === 0) {
            handleChooseFromPhotos();
          } else if (hasCustomPhoto && buttonIndex === 1) {
            handleRemovePhoto();
          }
        },
      );
      return;
    }

    const buttons: Array<{
      text: string;
      style?: 'default' | 'cancel' | 'destructive';
      onPress?: () => void;
    }> = [
      {
        text: 'Choose from Photos',
        onPress: () => {
          handleChooseFromPhotos();
        },
      },
    ];
    if (hasCustomPhoto) {
      buttons.push({
        text: 'Remove Photo',
        style: 'destructive',
        onPress: handleRemovePhoto,
      });
    }
    buttons.push({ text: 'Cancel', style: 'cancel' });
    Alert.alert('Profile Photo', undefined, buttons);
  }, [draftPhotoUri, handleChooseFromPhotos, handleRemovePhoto]);

  const handleSave = async () => {
    if (!name.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Name Required',
        text2: 'Please enter your name before saving.',
      });
      return;
    }

    setIsSaving(true);
    try {
      const saved = await saveProfileWithPhoto({
        name,
        email,
        bio,
        role,
        previousPhotoRef: baseline.photoRef,
        pendingStagedUri,
        removePhoto: isPhotoRemoved,
      });
      pendingStagedUriRef.current = null;
      setPendingStagedUri(null);
      setIsPhotoRemoved(false);
      setBaseline(saved);
      allowExitRef.current = true;
      Toast.show({
        type: 'success',
        text1: 'Profile Saved',
        text2: 'Your profile changes have been updated.',
      });
      navigation.goBack();
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Save Failed',
        text2:
          error?.message ||
          'Could not save profile changes. Your draft has been kept.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const bgMain =
    themeColors.Background ||
    (isDarkMode ? Colors.DarkBackground : Colors.CreamBackground);
  const cardBg =
    themeColors.CardBackground ||
    (isDarkMode ? Colors.DarkCardBackground : Colors.PureWhite);
  const textPrimary =
    themeColors.PrimaryText ||
    (isDarkMode ? Colors.PureWhite : Colors.PureBlack);
  const textSecondary =
    themeColors.SecondaryText ||
    (isDarkMode ? Colors.SteelMist : Colors.SubtitleGray);
  const borderLight =
    themeColors.BorderLight ||
    (isDarkMode ? Colors.CarbonSlate : Colors.RingBorder);

  return (
    <View style={[styles.container, { backgroundColor: bgMain }]}>
      <SettingsBackgroundSvg />

      <SubScreenHeader
        title="Edit Profile"
        subtitle="Local Identity"
        scrollY={scrollY}
        isScrolled={isScrolled}
        isAbsolute={false}
        backAccessibilityLabel="Back to Profile"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.flex}>
          <ProfileFormScroll
            scrollContentPaddingBottom={insets.bottom + ResponsivePixels.size120}
            onScroll={handleScroll}
          >
            <View style={styles.photoEditorSection}>
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={handleOpenPhotoOptions}
                disabled={isSaving}
                style={styles.photoEditorControl}
                accessibilityRole="button"
                accessibilityLabel="Change photo"
                accessibilityHint="Opens options to choose or remove your profile photo"
              >
                <View style={styles.avatarFrame}>
                  <View style={styles.avatarGlowHalo}>
                    <View style={styles.avatarRing}>
                      <ProfileAvatar
                        photoUri={draftPhotoUri}
                        size={ResponsivePixels.size80}
                      />
                    </View>
                  </View>
                  <View
                    style={[
                      styles.cameraBadge,
                      { borderColor: bgMain },
                    ]}
                  >
                    <Camera
                      size={ResponsivePixels.size14}
                      color={Colors.AccentYellow}
                      strokeWidth={2.2}
                    />
                  </View>
                </View>
                <Text
                  style={[
                    styles.changePhotoText,
                    {
                      color: isDarkMode
                        ? Colors.AccentYellow
                        : Colors.Amber700,
                    },
                  ]}
                >
                  Change photo
                </Text>
              </TouchableOpacity>
            </View>

            {isAuthenticated && user?.email ? (
              <View
                style={[
                  styles.accountEmailCard,
                  { backgroundColor: cardBg, borderColor: borderLight },
                ]}
              >
                <View style={styles.accountEmailHeader}>
                  <ShieldCheck
                    size={ResponsivePixels.size15}
                    color={Colors.GreenGracious}
                    strokeWidth={2.2}
                  />
                  <Text style={[styles.accountEmailLabel, { color: textPrimary }]}>
                    Account Email
                  </Text>
                </View>
                <Text style={[styles.accountEmailValue, { color: textSecondary }]}>
                  {user.email}
                </Text>
              </View>
            ) : null}

            <ProfileCredentialsForm
              name={name}
              email={email}
              bio={bio}
              role={role}
              onChangeName={setName}
              onChangeEmail={setEmail}
              onChangeBio={setBio}
              onChangeRole={setRole}
              isDarkMode={isDarkMode}
            />
          </ProfileFormScroll>
        </View>
      </KeyboardAvoidingView>

      <StickyActionDock>
        <StickyBottomButton
          title="Save Changes"
          onPress={handleSave}
          loading={isSaving}
          accessibilityLabel="Save Changes"
          icon={
            <Check
              size={ResponsivePixels.size18}
              color={
                themeColors.ButtonText ||
                (isDarkMode ? Colors.DarkBackground : Colors.PureWhite)
              }
              strokeWidth={2.4}
            />
          }
        />
      </StickyActionDock>
    </View>
  );
};

const ProfileFormScroll: React.FC<{
  children: React.ReactNode;
  scrollContentPaddingBottom: number;
  onScroll: any;
}> = ({ children, scrollContentPaddingBottom, onScroll }) => (
  <Animated.ScrollView
    style={styles.scrollView}
    contentContainerStyle={[
      styles.scrollContent,
      { paddingBottom: scrollContentPaddingBottom },
    ]}
    keyboardShouldPersistTaps="handled"
    showsVerticalScrollIndicator={false}
    onScroll={onScroll}
    scrollEventThrottle={16}
  >
    {children}
  </Animated.ScrollView>
);

export default EditProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: ResponsivePixels.size16,
  },
  photoEditorSection: {
    alignItems: 'center',
    paddingTop: ResponsivePixels.size4,
    paddingBottom: ResponsivePixels.size20,
  },
  photoEditorControl: {
    alignItems: 'center',
    gap: ResponsivePixels.size10,
  },
  avatarFrame: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarGlowHalo: {
    padding: ResponsivePixels.size4,
    borderRadius: ResponsivePixels.size52,
    backgroundColor: withAlpha(Colors.AccentYellow, 0.22),
  },
  avatarRing: {
    width: ResponsivePixels.size88,
    height: ResponsivePixels.size88,
    borderRadius: ResponsivePixels.size44,
    borderWidth: 2.5,
    borderColor: Colors.AccentYellow,
    backgroundColor: Colors.NeroBlack,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: ResponsivePixels.size2,
    right: ResponsivePixels.size2,
    width: ResponsivePixels.size28,
    height: ResponsivePixels.size28,
    borderRadius: ResponsivePixels.size14,
    backgroundColor: Colors.NeroBlack,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  changePhotoText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
    lineHeight: ResponsivePixels.size18,
  },
  accountEmailCard: {
    marginHorizontal: ResponsivePixels.size16,
    marginBottom: ResponsivePixels.size16,
    borderRadius: ResponsivePixels.size16,
    borderWidth: 1,
    padding: ResponsivePixels.size14,
    gap: ResponsivePixels.size4,
  },
  accountEmailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  accountEmailLabel: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12_5,
  },
  accountEmailValue: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12_5,
  },
});
