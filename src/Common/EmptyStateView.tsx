import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { Typography } from '../Theme/Typographys';
import { useAppTheme } from '../Theme/useAppTheme';
import ResponsivePixels from '../Assets/StyleUtilities/ResponsivePixels';
import { OrnateAddButton } from './OrnateAddButton';

export interface EmptyStateAction {
  label: string;
  onPress: () => void;
  icon?: React.ReactNode;
  accessibilityLabel?: string;
}

export interface EmptyStateViewProps {
  illustration?: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: EmptyStateAction;
  containerStyle?: StyleProp<ViewStyle>;
}

export const EmptyStateView: React.FC<EmptyStateViewProps> = React.memo(
  ({ illustration, title, subtitle, action, containerStyle }) => {
    const { textPrimary, textSecondary } = useAppTheme();

    return (
      <View style={[styles.emptyContainer, containerStyle]}>
        {illustration && (
          <View
            style={styles.illustrationWrapper}
            pointerEvents="none"
            accessible={false}
            accessibilityElementsHidden={true}
            importantForAccessibility="no-hide-descendants"
          >
            {illustration}
          </View>
        )}

        <Text style={[styles.emptyTitle, { color: textPrimary }]}>{title}</Text>

        {subtitle && (
          <Text style={[styles.emptySubtitle, { color: textSecondary }]}>
            {subtitle}
          </Text>
        )}

        {action && (
          <OrnateAddButton
            shape="pill"
            label={action.label}
            icon={action.icon}
            onPress={action.onPress}
            accessibilityLabel={action.accessibilityLabel || action.label}
            containerStyle={styles.actionBtn}
          />
        )}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: ResponsivePixels.size40,
    paddingHorizontal: ResponsivePixels.size20,
    gap: ResponsivePixels.size8,
  },
  illustrationWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    ...Typography.bodyMediumPoppinsSemiBold,
    fontSize: ResponsivePixels.size15,
    textAlign: 'center',
    marginTop: ResponsivePixels.size6,
  },
  emptySubtitle: {
    ...Typography.bodySmallPoppinsRegular,
    textAlign: 'center',
    paddingHorizontal: ResponsivePixels.size20,
    lineHeight: ResponsivePixels.size18,
    maxWidth: ResponsivePixels.size300,
  },
  actionBtn: {
    marginTop: ResponsivePixels.size12,
  },
});

export default EmptyStateView;
