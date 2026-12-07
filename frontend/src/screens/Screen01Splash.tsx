import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
  useWindowDimensions,
  LayoutChangeEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ShieldCheck, LogIn, ArrowRight, Leaf } from 'lucide-react-native';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { TeaLeavesTopRight } from '../components/DecorativeLeaves';

export const Screen01Splash = () => {
  const { navigateTo } = useApp();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  const [layoutSize, setLayoutSize] = useState({
    width: windowWidth,
    height: windowHeight,
  });

  const onContainerLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setLayoutSize({ width, height });
    }
  };

  const containerW = layoutSize.width || windowWidth;
  const containerH = layoutSize.height || windowHeight;

  // Explicit 3-tier device breakpoints: Mobile (<768), Tablet (768-1023), Desktop (1024+)
  const isMobile = containerW < 768;
  const isTablet = containerW >= 768 && containerW < 1024;
  const isDesktop = containerW >= 1024;
  const isLargeDesktop = containerW >= 1440 && containerH >= 900;
  const isLandscape = containerW > containerH;
  const isSmallMobile = isMobile && (containerW < 380 || containerH < 700);
  const isShortViewport = containerH < 840;
  const isMobileLandscape = isMobile && isLandscape;

  // Device-specific proportional typography & layout metrics
  const logoSize = isMobileLandscape
    ? 48
    : isMobile
      ? isSmallMobile
        ? 70
        : 82
      : isTablet
        ? isLandscape
          ? 78
          : 96
        : isLargeDesktop
          ? 116
          : isShortViewport
            ? 82
            : 98;

  const titleSize = isMobileLandscape
    ? 22
    : isMobile
      ? isSmallMobile
        ? 28
        : 32
      : isTablet
        ? isLandscape
          ? 32
          : 38
        : isLargeDesktop
          ? 48
          : isShortViewport
            ? 34
            : 40;

  const taglineSize = isMobileLandscape
    ? 17
    : isMobile
      ? isSmallMobile
        ? 22
        : 25
      : isTablet
        ? isLandscape
          ? 24
          : 30
        : isLargeDesktop
          ? 34
          : isShortViewport
            ? 25
            : 30;

  const subtitleSize = isMobileLandscape
    ? 13
    : isMobile
      ? isSmallMobile
        ? 14.5
        : 16
      : isTablet
        ? isLandscape
          ? 15.5
          : 18
        : isLargeDesktop
          ? 20
          : isShortViewport
            ? 16
            : 18;

  const btnWidth = isMobile
    ? Math.min(containerW - 44, 320)
    : isTablet
      ? 320
      : isLargeDesktop
        ? 360
        : 320;

  const btnHeight = isMobileLandscape
    ? 44
    : isMobile
      ? isSmallMobile
        ? 50
        : 54
      : isTablet
        ? isLandscape
          ? 52
          : 58
        : isLargeDesktop
          ? 62
          : isShortViewport
            ? 52
            : 58;

  const overlayPaddingTop = isMobileLandscape
    ? 44
    : isMobile
      ? isSmallMobile
        ? 60
        : 72
      : isTablet
        ? isLandscape
          ? 50
          : 78
        : isLargeDesktop
          ? 84
          : isShortViewport
            ? 56
            : 72;

  const overlayPaddingBottom = isMobileLandscape
    ? 14
    : isMobile
      ? isSmallMobile
        ? 22
        : 28
      : isTablet
        ? isLandscape
          ? 22
          : 36
        : isLargeDesktop
          ? 34
          : isShortViewport
            ? 22
            : 34;

  const heroTopOffset = isMobile && !isLandscape
    ? Math.round(containerH * 0.025)
    : isTablet && !isLandscape
      ? Math.round(containerH * 0.03)
      : isLargeDesktop
        ? 12
        : 0;

  return (
    <ScreenWrapper scrollable={false} hideFloatingNav={true} fullBleed={true}>
      <View
        style={styles.container}
        onLayout={onContainerLayout}
        testID={isMobile ? 'splash-mobile-view' : isTablet ? 'splash-tablet-view' : 'splash-desktop-view'}
      >
        {/* Top Header Bar: Sign In (top-left) & Admin Login (top-right) */}
        <View
          style={[
            styles.topControlsContainer,
            isTablet && styles.topControlsWide,
            isDesktop && styles.topControlsDesktop,
          ]}
        >
          <TouchableOpacity
            style={styles.topSignInBtn}
            onPress={() => navigateTo('Screen03Login')}
            activeOpacity={0.8}
            testID="btn-splash-sign-in"
            accessibilityRole="button"
            accessibilityLabel="Customer Sign In"
          >
            <LogIn size={13} color="#D1FAE5" strokeWidth={2.4} />
            <Text style={styles.topSignInText}>Sign In</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.adminAccessBtn}
            onPress={() => navigateTo('ScreenAdminLogin')}
            activeOpacity={0.8}
            testID="btn-splash-admin-login"
            accessibilityRole="button"
            accessibilityLabel="Super Admin Login"
          >
            <ShieldCheck size={14} color="#86EFAC" strokeWidth={2.4} />
            <Text style={styles.adminAccessText}>Admin Login</Text>
          </TouchableOpacity>
        </View>

        {/* Full-Viewport Background & Responsive Content */}
        <View style={styles.wideViewportRoot} testID="splash-wide-viewport">
          <Image
            source={isLandscape ? images.welcomeMeditationBgWide : images.welcomeMeditationBg}
            style={styles.wideBackgroundImage}
            resizeMode="cover"
          />

          {/* Mobile portrait corner leaf framing (restores corner leaves cropped on narrow screens) */}
          {isMobile && !isLandscape && (
            <>
              <View
                style={{ position: 'absolute', top: 0, left: 0, transform: [{ scaleX: -1 }], zIndex: 10 }}
                pointerEvents="none"
              >
                <TeaLeavesTopRight size={92} opacity={0.82} />
              </View>
              <TeaLeavesTopRight size={92} opacity={0.82} />
            </>
          )}

          {/* Subtle top sky readability veil */}
          <LinearGradient
            colors={[
              'rgba(244, 249, 240, 0.58)',
              'rgba(244, 249, 240, 0.28)',
              'rgba(244, 249, 240, 0)',
            ]}
            locations={[0, 0.45, 0.68]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          {/* Subtle bottom contrast veil so Get Started stands out cleanly on Mobile & Tablet */}
          <LinearGradient
            colors={['rgba(10, 41, 16, 0)', 'rgba(10, 41, 16, 0.48)']}
            locations={[0.78, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          <View
            style={[
              styles.wideContentOverlay,
              {
                paddingHorizontal: isMobile ? 20 : isTablet ? 28 : 32,
                paddingTop: overlayPaddingTop,
                paddingBottom: overlayPaddingBottom,
              },
            ]}
          >
            {/* Hero Block: Logo, Title, Tagline & Description */}
            <View
              style={[
                styles.wideHeroBlock,
                { marginTop: heroTopOffset },
                isLargeDesktop && { maxWidth: 820 },
              ]}
            >
              <View
                style={[
                  styles.wideLogoFrame,
                  {
                    width: logoSize,
                    height: logoSize,
                    borderRadius: logoSize * 0.24,
                  },
                ]}
              >
                <Image
                  source={images.wwcLogo}
                  style={styles.wideLogoImage}
                  resizeMode="cover"
                />
              </View>

              <Text
                style={[
                  styles.wideTitleText,
                  {
                    fontSize: titleSize,
                    lineHeight: titleSize * 1.14,
                    marginTop: isMobileLandscape ? 6 : isMobile ? 10 : isShortViewport ? 10 : 14,
                  },
                ]}
              >
                {'Well-Being\nWellness Center'}
              </Text>

              {/* Leaf Divider */}
              <View
                style={[
                  styles.dividerRow,
                  isMobile && { width: 170, marginVertical: isMobileLandscape ? 4 : 8 },
                ]}
              >
                <View style={styles.dividerLine} />
                <Leaf size={16} color="#4B8329" fill="#6AA83E" strokeWidth={1.8} />
                <View style={styles.dividerLine} />
              </View>

              <Text
                style={[
                  styles.wideTaglineText,
                  {
                    fontSize: taglineSize,
                    lineHeight: taglineSize * 1.24,
                  },
                ]}
              >
                {'“A Healthier You,\nA '}
                <Text style={styles.wideTaglineHighlight}>Happier</Text>
                {' You”'}
              </Text>

              {!isMobileLandscape && (
                <>
                  <Text
                    style={[
                      styles.wideSubtitleText,
                      {
                        fontSize: subtitleSize,
                        lineHeight: subtitleSize * 1.38,
                        marginTop: isMobile ? 8 : isShortViewport ? 8 : 12,
                      },
                    ]}
                  >
                    {'Small steps today...\nlead to a healthier tomorrow.'}
                  </Text>
                  <View style={styles.subtitleAccentCurve} />
                </>
              )}
            </View>

            {/* Center Spacer: Keeps meditating figure, sunrise, mountains & birds unobstructed */}
            <View style={styles.wideCenterSpacer} />

            {/* Bottom CTA: Glowing Green Get Started Pill Button */}
            <View style={styles.wideCtaWrapper}>
              <TouchableOpacity
                style={[
                  styles.wideGetStartedBtn,
                  {
                    width: btnWidth,
                    height: btnHeight,
                  },
                ]}
                onPress={() => navigateTo('Screen04CreateAccount')}
                activeOpacity={0.85}
                testID="btn-splash-get-started"
                accessibilityRole="button"
                accessibilityLabel="Get Started"
              >
                <LinearGradient
                  colors={['#1E5B2A', '#13401C', '#0A2910']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.wideGetStartedGradient}
                >
                  <Text style={[styles.wideGetStartedText, isMobile && { fontSize: 17 }]}>
                    Get Started
                  </Text>
                  <ArrowRight size={20} color="#ECFDF5" strokeWidth={2.4} />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EBF4E4',
    position: 'relative',
    overflow: 'hidden',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ambientBackdrop: {
    ...StyleSheet.absoluteFill,
    width: '112%',
    height: '112%',
    left: '-6%',
    top: '-6%',
    opacity: 0.55,
  },
  topControlsContainer: {
    position: 'absolute',
    top: Platform.OS === 'web' ? 14 : 36,
    left: 0,
    right: 0,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 90,
  },
  topControlsWide: {
    paddingHorizontal: 28,
    top: 18,
  },
  topControlsDesktop: {
    paddingHorizontal: 40,
    top: 22,
  },
  topSignInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(7, 36, 13, 0.78)',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(134, 239, 172, 0.4)',
    cursor: Platform.OS === 'web' ? 'pointer' : 'auto',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
  } as any,
  topSignInText: {
    color: '#D1FAE5',
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  adminAccessBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(7, 36, 13, 0.84)',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(134, 239, 172, 0.45)',
    cursor: Platform.OS === 'web' ? 'pointer' : 'auto',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
  } as any,
  adminAccessText: {
    color: '#ECFDF5',
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  artworkContainer: {
    position: 'relative',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroArtwork: {
    width: '100%',
    height: '100%',
  },
  builtInButtonTouchArea: {
    position: 'absolute',
    borderRadius: 36,
    zIndex: 60,
    backgroundColor: 'transparent',
    cursor: Platform.OS === 'web' ? 'pointer' : 'auto',
  } as any,
  wideViewportRoot: {
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  wideBackgroundImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  wideContentOverlay: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    zIndex: 20,
  },
  wideHeroBlock: {
    alignItems: 'center',
    maxWidth: 680,
    width: '100%',
  },
  wideLogoFrame: {
    overflow: 'hidden',
    backgroundColor: '#1E5B2A',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.72)',
    shadowColor: '#0A2910',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 6,
  },
  wideLogoImage: {
    width: '100%',
    height: '100%',
  },
  wideTitleText: {
    fontFamily: Platform.OS === 'web' ? 'Georgia, "Times New Roman", serif' : undefined,
    fontWeight: '600',
    color: '#1E311E',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 10,
    width: 210,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(42, 74, 38, 0.28)',
  },
  wideTaglineText: {
    fontFamily: Platform.OS === 'web' ? 'Georgia, "Times New Roman", serif' : undefined,
    fontWeight: '400',
    color: '#1A2D1A',
    textAlign: 'center',
  },
  wideTaglineHighlight: {
    color: '#3D7A1F',
    fontStyle: 'italic',
    fontWeight: '600',
  },
  wideSubtitleText: {
    color: '#2B3F2B',
    fontWeight: '500',
    textAlign: 'center',
    letterSpacing: 0.15,
  },
  subtitleAccentCurve: {
    width: 150,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(61, 122, 31, 0.55)',
    marginTop: 8,
  },
  wideCenterSpacer: {
    flex: 1,
    minHeight: 40,
  },
  wideCtaWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  wideGetStartedBtn: {
    borderRadius: 999,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(134, 239, 172, 0.52)',
    shadowColor: '#051A09',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.36,
    shadowRadius: 16,
    elevation: 8,
    cursor: Platform.OS === 'web' ? 'pointer' : 'auto',
  } as any,
  wideGetStartedGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 28,
  },
  wideGetStartedText: {
    color: '#F0FDF4',
    fontSize: 18.5,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
