import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, useWindowDimensions } from 'react-native';
import { ChevronLeft, Bell } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { ModuleTabBar } from './ModuleTabBar';
import { useApp } from '../context/AppContext';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  showBell?: boolean;
  onBellPress?: () => void;
  rightElement?: React.ReactNode;
  centerTitle?: boolean;
  showModuleTabBar?: boolean;
}

export const Header = ({
  title,
  subtitle,
  showBack = true,
  onBack,
  showBell = false,
  onBellPress,
  rightElement,
  centerTitle = false,
  showModuleTabBar = true,
}: HeaderProps) => {
  const { deviceViewMode } = useApp();
  const { width: windowWidth } = useWindowDimensions();
  const isTablet = deviceViewMode === 'tablet' || (deviceViewMode === 'auto' && windowWidth >= 600);

  return (
    <View style={styles.headerWrapper}>
      <View style={[styles.container, isTablet && styles.containerTablet, centerTitle && styles.containerCompact]}>
        {showBack ? (
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBack}
            activeOpacity={0.7}
            testID="header-back-button"
            accessibilityLabel="Go back"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ChevronLeft size={24} color={colors.text} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backPlaceholder} />
        )}

        <View style={[styles.titleContainer, centerTitle && styles.titleContainerCenter]}>
          {title ? (
            <Text style={[styles.title, centerTitle && styles.titleCenter]} numberOfLines={1}>
              {title}
            </Text>
          ) : null}
          {subtitle ? (
            <Text style={[styles.subtitle, centerTitle && styles.subtitleCenter]} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.rightRow}>
          {rightElement}
          {showBell && (
            <TouchableOpacity
              style={styles.bellButton}
              onPress={onBellPress}
              activeOpacity={0.7}
            >
              <Bell size={22} color={colors.primary} />
              <View style={styles.bellBadge} />
            </TouchableOpacity>
          )}
          {!rightElement && !showBell && centerTitle && (
            <View style={styles.backPlaceholder} />
          )}
        </View>
      </View>
      {showModuleTabBar && <ModuleTabBar />}
    </View>
  );
};

const styles = StyleSheet.create({
  headerWrapper: {
    width: '100%',
    backgroundColor: '#FAF9F5',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E3DA',
    zIndex: 100,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FAF9F5',
    width: '100%',
    alignSelf: 'center',
  },
  containerTablet: {
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  containerCompact: {
    paddingVertical: 5,
  },
  backPlaceholder: {
    width: 36,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E6E3DA',
  },
  titleContainer: {
    flex: 1,
    paddingHorizontal: 8,
  },
  titleContainerCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.3,
  },
  titleCenter: {
    textAlign: 'center',
    fontSize: 19,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 2,
  },
  subtitleCenter: {
    textAlign: 'center',
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 36,
    justifyContent: 'flex-end',
  },
  bellButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#DF7836',
  },
});

