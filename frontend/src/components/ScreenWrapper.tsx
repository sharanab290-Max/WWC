import React, { ReactNode } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  Platform,
  useWindowDimensions,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Text,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Smartphone, Tablet, Monitor, Layers, WifiOff, RefreshCw } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { BottomNav } from './BottomNav';
import { Header } from './Header';
import { useApp } from '../context/AppContext';

interface ScreenWrapperProps {
  children: ReactNode;
  header?: ReactNode;
  showBottomNav?: boolean;
  scrollable?: boolean;
  contentContainerStyle?: any;
  hideFloatingNav?: boolean;
  stickyHeader?: boolean;
  fullBleed?: boolean;
}

export const ScreenWrapper = ({
  children,
  header,
  showBottomNav = false,
  scrollable = true,
  contentContainerStyle,
  hideFloatingNav = false,
  stickyHeader = false,
  fullBleed = false,
}: ScreenWrapperProps) => {
  const { openModal, deviceViewMode, setDeviceViewMode, networkError, isOffline, isSyncing, retrySync } = useApp();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  // Determine effective max width and layout type
  let effectiveMaxWidth: number | string = '100%';
  let isTablet = false;

  if (fullBleed) {
    effectiveMaxWidth = '100%';
    isTablet = windowWidth >= 600;
  } else if (deviceViewMode === 'mobile') {
    effectiveMaxWidth = 414;
    isTablet = false;
  } else if (deviceViewMode === 'tablet') {
    effectiveMaxWidth = '100%';
    isTablet = true;
  } else {
    // 'auto' responsive detection — always occupy 100% full width
    effectiveMaxWidth = '100%';
    isTablet = windowWidth >= 600;
  }

  const isEdgeToEdge = fullBleed || deviceViewMode !== 'mobile';
  const showDesktopTopBar = !fullBleed && Platform.OS === 'web' && windowWidth >= 1024;

  // Extract fixed header if provided explicitly or as first child of children
  let fixedHeader: ReactNode = header;
  let scrollableChildren: ReactNode = children;

  if (!fixedHeader) {
    const childArray = React.Children.toArray(children);
    if (childArray.length > 0) {
      const firstChild = childArray[0];
      const firstProps = React.isValidElement(firstChild)
        ? (firstChild.props as Record<string, any>)
        : null;
      const isHeaderComponent =
        React.isValidElement(firstChild) &&
        (firstChild.type === Header ||
          (firstChild.type as any)?.name === 'Header' ||
          Boolean(
            firstProps &&
              (firstProps.onBack !== undefined ||
                firstProps.title !== undefined ||
                firstProps.showModuleTabBar !== undefined ||
                firstProps.showBack !== undefined)
          ));

      if (isHeaderComponent) {
        fixedHeader = firstChild;
        scrollableChildren = childArray.slice(1);
      }
    }
  }

  const innerContent = scrollable ? (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: 28 },
        isTablet ? styles.scrollContentTablet : null,
        contentContainerStyle,
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {scrollableChildren}
    </ScrollView>
  ) : (
    <View style={[styles.flexOne, contentContainerStyle]}>{scrollableChildren}</View>
  );

  return (
    <View
      style={[
        styles.outerContainer,
        isEdgeToEdge && styles.outerContainerFull,
        Platform.OS === 'web' && windowHeight > 0 ? { height: windowHeight, maxHeight: windowHeight, minHeight: 0 } : null,
      ]}
    >
      <StatusBar barStyle="dark-content" />

      {/* Top Device Toolbar (Normal Layout Flow - Never Overlaps Content!) */}
      {showDesktopTopBar && (
        <View style={styles.desktopTopBar}>
          <View style={styles.topBarLeft}>
            <Image source={images.wwcLogo} style={styles.topBarLogo} resizeMode="contain" />
            <Text style={styles.topBarBrand}>Well-Being Wellness Center</Text>
          </View>

          <View style={styles.deviceSwitcherPill}>
            <TouchableOpacity
              style={[styles.switchOption, deviceViewMode === 'mobile' && styles.switchOptionActive]}
              onPress={() => setDeviceViewMode('mobile')}
              activeOpacity={0.8}
            >
              <Smartphone size={13} color={deviceViewMode === 'mobile' ? '#FFFFFF' : '#14532D'} />
              <Text style={[styles.switchOptionText, deviceViewMode === 'mobile' && styles.switchOptionTextActive]}>
                Mobile (414)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.switchOption, deviceViewMode === 'tablet' && styles.switchOptionActive]}
              onPress={() => setDeviceViewMode('tablet')}
              activeOpacity={0.8}
            >
              <Tablet size={13} color={deviceViewMode === 'tablet' ? '#FFFFFF' : '#14532D'} />
              <Text style={[styles.switchOptionText, deviceViewMode === 'tablet' && styles.switchOptionTextActive]}>
                Tablet (768)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.switchOption, deviceViewMode === 'auto' && styles.switchOptionActive]}
              onPress={() => setDeviceViewMode('auto')}
              activeOpacity={0.8}
            >
              <Monitor size={13} color={deviceViewMode === 'auto' ? '#FFFFFF' : '#14532D'} />
              <Text style={[styles.switchOptionText, deviceViewMode === 'auto' && styles.switchOptionTextActive]}>
                Auto ({isTablet ? 'Tab' : 'Mob'})
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.allScreensTopBtn}
            onPress={() => openModal('QuickNavigator')}
            activeOpacity={0.8}
          >
            <Layers size={13} color="#FFFFFF" />
            <Text style={styles.allScreensTopText}>All 21 Screens</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Main Screen Application Frame */}
      <SafeAreaView
        style={[
          styles.safeArea,
          { maxWidth: effectiveMaxWidth },
          isEdgeToEdge ? styles.safeAreaFull : styles.safeAreaFramed,
        ]}
      >
        <View
          style={[
            styles.appContainer,
            isEdgeToEdge ? styles.appContainerFull : styles.appContainerFramed,
          ]}
        >
          {/* Truly Fixed Top Header - Always Pinned Outside ScrollView */}
          {fixedHeader && (
            <View style={styles.fixedHeaderContainer}>
              {fixedHeader}
            </View>
          )}

          {/* Live Network Error / Offline Retry Banner */}
          {(isOffline || networkError) && (
            <View style={styles.networkBanner} testID="network-status-banner">
              <View style={styles.networkBannerLeft}>
                <WifiOff size={15} color="#B45309" />
                <Text style={styles.networkBannerText} numberOfLines={2}>
                  {networkError || 'Network disconnected. Reconnect and tap Retry.'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.networkRetryBtn}
                onPress={retrySync}
                disabled={isSyncing}
                activeOpacity={0.8}
                testID="btn-network-retry"
              >
                {isSyncing ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <RefreshCw size={12} color="#FFFFFF" />
                    <Text style={styles.networkRetryText}>Retry</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Floating Navigator Pill inside app frame for mobile review */}
          {!hideFloatingNav && !showDesktopTopBar && (
            <TouchableOpacity
              style={[
                styles.floatingNavBtn,
                { bottom: showBottomNav ? 76 : 24 },
              ]}
              onPress={() => openModal('QuickNavigator')}
              activeOpacity={0.8}
            >
              <Image source={images.wwcLogo} style={styles.floatingLogoIcon} resizeMode="contain" />
              <Text style={styles.floatingNavText}>All 21</Text>
            </TouchableOpacity>
          )}

          {/* Main Scrollable Content Area */}
          <View style={styles.mainContent}>{innerContent}</View>

          {/* Truly Fixed Bottom Footer (BottomNav) - Outside ScrollView */}
          {showBottomNav && (
            <View style={styles.fixedFooterContainer}>
              <BottomNav />
            </View>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#F7F6F1',
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? { minHeight: '100dvh', maxHeight: '100dvh' } : {}),
  } as any,
  outerContainerFull: {
    backgroundColor: colors.background,
  },
  desktopTopBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E3DA',
    shadowColor: '#1C2B22',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    zIndex: 100,
    flexShrink: 0,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topBarLogo: {
    width: 24,
    height: 24,
    borderRadius: 6,
  },
  topBarBrand: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C2B22',
  },
  deviceSwitcherPill: {
    flexDirection: 'row',
    backgroundColor: '#F0F8F1',
    borderRadius: 20,
    padding: 3,
    gap: 4,
    borderWidth: 1,
    borderColor: '#D4EBD6',
  },
  switchOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    gap: 5,
  },
  switchOptionActive: {
    backgroundColor: '#234733',
  },
  switchOptionText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#14532D',
  },
  switchOptionTextActive: {
    color: '#FFFFFF',
  },
  allScreensTopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.darkGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 18,
    gap: 6,
  },
  allScreensTopText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    height: '100%',
    maxHeight: '100%',
    backgroundColor: colors.background,
    alignSelf: 'center',
    marginHorizontal: 'auto',
    overflow: 'hidden',
  },
  safeAreaFull: {
    maxWidth: '100%',
    padding: 0,
  },
  safeAreaFramed: {
    paddingVertical: 12,
  },
  appContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    maxHeight: '100%',
    backgroundColor: colors.background,
    overflow: 'hidden',
    position: 'relative',
    flexDirection: 'column',
  },
  appContainerFull: {
    height: '100%',
  },
  appContainerFramed: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    shadowColor: '#193626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 8,
  },
  fixedHeaderContainer: {
    width: '100%',
    zIndex: 100,
    backgroundColor: '#FFFFFF',
    flexShrink: 0,
  },
  fixedFooterContainer: {
    width: '100%',
    zIndex: 200,
    elevation: 12,
    backgroundColor: '#FFFFFF',
    flexShrink: 0,
  },
  mainContent: {
    flex: 1,
    width: '100%',
    minHeight: 0,
    overflow: 'hidden',
  },
  scrollView: {
    flex: 1,
    width: '100%',
    minHeight: 0,
  },
  scrollContent: {
    flexGrow: 1,
  },
  scrollContentTablet: {
    paddingHorizontal: 0,
  },
  flexOne: {
    flex: 1,
    width: '100%',
    minHeight: 0,
    overflow: 'hidden',
  },
  floatingNavBtn: {
    position: 'absolute',
    bottom: 74,
    right: 14,
    zIndex: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.darkGreen,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 18,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
  },
  floatingNavText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  floatingLogoIcon: {
    width: 17,
    height: 17,
    borderRadius: 4,
  },
  networkBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEF3C7',
    borderBottomWidth: 1,
    borderBottomColor: '#FDE68A',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 10,
    flexShrink: 0,
  },
  networkBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  networkBannerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
    flex: 1,
  },
  networkRetryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#DF7836',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 14,
  },
  networkRetryText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
