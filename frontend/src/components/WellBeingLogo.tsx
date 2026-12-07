import React from 'react';
import { View, Text, StyleSheet, Platform, Image } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { images } from '../theme/images';

export const LotusEmblem: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <Svg width={size} height={size * 0.72} viewBox="0 0 100 72" fill="none">
    <Defs>
      <LinearGradient id="lotusGradCenter" x1="0%" y1="0%" x2="0%" y2="100%">
        <Stop offset="0%" stopColor="#D4F159" />
        <Stop offset="40%" stopColor="#87C434" />
        <Stop offset="100%" stopColor="#1E6523" />
      </LinearGradient>
      <LinearGradient id="lotusGradMid" x1="0%" y1="0%" x2="0%" y2="100%">
        <Stop offset="0%" stopColor="#E2F774" />
        <Stop offset="45%" stopColor="#7FB82D" />
        <Stop offset="100%" stopColor="#18561E" />
      </LinearGradient>
      <LinearGradient id="lotusGradOuter" x1="0%" y1="0%" x2="0%" y2="100%">
        <Stop offset="0%" stopColor="#ECFA8C" />
        <Stop offset="50%" stopColor="#6DA426" />
        <Stop offset="100%" stopColor="#134718" />
      </LinearGradient>
    </Defs>
    {/* Center main upright petal */}
    <Path
      d="M 50 3 C 43 17, 43 36, 50 56 C 57 36, 57 17, 50 3 Z"
      fill="url(#lotusGradCenter)"
      stroke="#1E6523"
      strokeWidth="1.2"
    />
    {/* Inner left petal */}
    <Path
      d="M 50 14 C 36 21, 27 36, 32 54 C 40 45, 46 32, 50 14 Z"
      fill="url(#lotusGradMid)"
      stroke="#18561E"
      strokeWidth="1.1"
    />
    {/* Inner right petal */}
    <Path
      d="M 50 14 C 64 21, 73 36, 68 54 C 60 45, 54 32, 50 14 Z"
      fill="url(#lotusGradMid)"
      stroke="#18561E"
      strokeWidth="1.1"
    />
    {/* Outer left spreading petal */}
    <Path
      d="M 45 25 C 23 30, 9 46, 15 62 C 26 56, 35 45, 45 25 Z"
      fill="url(#lotusGradOuter)"
      stroke="#134718"
      strokeWidth="1"
    />
    {/* Outer right spreading petal */}
    <Path
      d="M 55 25 C 77 30, 91 46, 85 62 C 74 56, 65 45, 55 25 Z"
      fill="url(#lotusGradOuter)"
      stroke="#134718"
      strokeWidth="1"
    />
    {/* Bottom cradle base leaves */}
    <Path
      d="M 50 54 C 34 56, 21 62, 19 67 C 32 69, 44 64, 50 54 Z"
      fill="#1A6123"
    />
    <Path
      d="M 50 54 C 66 56, 79 62, 81 67 C 68 69, 56 64, 50 54 Z"
      fill="#1A6123"
    />
  </Svg>
);

interface WellBeingLogoProps {
  size?: 'small' | 'medium' | 'large';
  showSubtitle?: boolean;
  showFlourish?: boolean;
  useOfficialLogo?: boolean;
}

export const WellBeingLogo: React.FC<WellBeingLogoProps> = ({
  size = 'medium',
  showSubtitle = true,
  showFlourish = false,
  useOfficialLogo = false,
}) => {
  const isLarge = size === 'large';
  const isSmall = size === 'small';

  const iconDim = isLarge ? 82 : isSmall ? 40 : 58;
  const officialDim = isLarge ? 94 : isSmall ? 48 : 58;
  const officialRadius = isLarge ? 22 : isSmall ? 11 : 14;
  const brandFontSize = isLarge ? 22 : isSmall ? 14 : 17;

  return (
    <View style={styles.container}>
      {/* Brand Emblem: Exact Uploaded Official WWC Logo or Lotus Emblem */}
      {useOfficialLogo ? (
        <View style={styles.officialLogoWrap}>
          <Image
            source={images.wwcOfficialLogo}
            style={[styles.officialLogoImg, { width: officialDim, height: officialDim, borderRadius: officialRadius }]}
            resizeMode="contain"
          />
        </View>
      ) : (
        <View style={styles.emblemWrap}>
          <LotusEmblem size={iconDim} />
        </View>
      )}

      {/* Brand Title: Well-Being */}
      <Text style={[styles.brandTitle, { fontSize: brandFontSize }]}>Well-Being</Text>

      {/* Brand Subtitle: Wellness Center (same font style and font size) */}
      {showSubtitle && (
        <Text style={[styles.brandSub, { fontSize: brandFontSize }]}>Wellness Center</Text>
      )}

      {/* Subtle curved arc underline flourish */}
      {showFlourish && (
        <View style={styles.flourishWrap}>
          <Svg width={46} height={6} viewBox="0 0 50 6" fill="none">
            <Path
              d="M 2 3 C 15 5.5, 35 5.5, 48 3"
              stroke="#234733"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </Svg>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemWrap: {
    marginBottom: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  officialLogoWrap: {
    marginBottom: 6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1C2B22',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  officialLogoImg: {
    overflow: 'hidden',
  },
  brandTitle: {
    fontWeight: '800',
    color: '#1C2B22',
    letterSpacing: -0.2,
    fontFamily: Platform.OS === 'web' ? 'Georgia, "Times New Roman", serif' : 'serif',
    textAlign: 'center',
  },
  brandSub: {
    fontWeight: '800',
    color: '#1C2B22',
    letterSpacing: -0.2,
    fontFamily: Platform.OS === 'web' ? 'Georgia, "Times New Roman", serif' : 'serif',
    textAlign: 'center',
    marginTop: 2,
  },
  flourishWrap: {
    marginTop: 5,
    alignItems: 'center',
  },
});
