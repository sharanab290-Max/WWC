import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, G } from 'react-native-svg';

export const TeaLeavesTopRight: React.FC<{ size?: number; opacity?: number }> = ({ size = 90, opacity = 0.9 }) => (
  <View style={[styles.topRight, { opacity }]} pointerEvents="none">
    <Svg width={size} height={size * 0.9} viewBox="0 0 100 90" fill="none">
      <Defs>
        <LinearGradient id="leafGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#8FC243" />
          <Stop offset="70%" stopColor="#4D8C1D" />
          <Stop offset="100%" stopColor="#2A610C" />
        </LinearGradient>
        <LinearGradient id="leafGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#AEDC5C" />
          <Stop offset="100%" stopColor="#5E9A24" />
        </LinearGradient>
      </Defs>

      {/* Main curved branch stem */}
      <Path
        d="M 100 0 Q 70 30 35 48"
        stroke="#447317"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Leaf 1 (Top) */}
      <Path
        d="M 90 8 C 75 4, 60 12, 54 20 C 62 26, 78 22, 90 8 Z"
        fill="url(#leafGrad2)"
      />
      <Path d="M 90 8 Q 72 16 54 20" stroke="#3D6814" strokeWidth="0.8" />

      {/* Leaf 2 (Mid Left pointing down) */}
      <Path
        d="M 68 28 C 48 30, 32 44, 28 56 C 40 58, 56 46, 68 28 Z"
        fill="url(#leafGrad1)"
      />
      <Path d="M 68 28 Q 48 44 28 56" stroke="#254B0B" strokeWidth="0.8" />

      {/* Leaf 3 (Small Tip leaf) */}
      <Path
        d="M 40 45 C 24 50, 10 65, 8 78 C 22 75, 34 62, 40 45 Z"
        fill="url(#leafGrad2)"
      />
      <Path d="M 40 45 Q 22 64 8 78" stroke="#385F12" strokeWidth="0.8" />

      {/* Leaf 4 (Upper accent) */}
      <Path
        d="M 78 20 C 70 34, 66 48, 62 55 C 72 50, 80 36, 78 20 Z"
        fill="url(#leafGrad1)"
      />
    </Svg>
  </View>
);

export const TeaLeavesBottomLeft: React.FC<{ size?: number; opacity?: number }> = ({ size = 110, opacity = 0.9 }) => (
  <View style={[styles.bottomLeft, { opacity }]} pointerEvents="none">
    <Svg width={size} height={size * 1.1} viewBox="0 0 110 120" fill="none">
      <Defs>
        <LinearGradient id="leafGradBL" x1="0%" y1="100%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor="#306910" />
          <Stop offset="50%" stopColor="#5E9F24" />
          <Stop offset="100%" stopColor="#9CD04A" />
        </LinearGradient>
      </Defs>

      {/* Main branch rising up */}
      <Path
        d="M 0 120 Q 30 85 55 45"
        stroke="#3D6A14"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Big Leaf rising */}
      <Path
        d="M 15 100 C 20 70, 38 45, 60 20 C 58 45, 42 75, 15 100 Z"
        fill="url(#leafGradBL)"
      />
      <Path d="M 15 100 Q 38 60 60 20" stroke="#264D0B" strokeWidth="0.8" />

      {/* Upper Sprouting leaf */}
      <Path
        d="M 45 55 C 55 35, 75 18, 92 8 C 84 28, 68 45, 45 55 Z"
        fill="url(#leafGradBL)"
      />
      <Path d="M 45 55 Q 70 30 92 8" stroke="#264D0B" strokeWidth="0.8" />

      {/* Side Leaf */}
      <Path
        d="M 28 85 C 45 80, 68 85, 82 92 C 68 98, 45 96, 28 85 Z"
        fill="url(#leafGradBL)"
      />
    </Svg>
  </View>
);

export const RollingHillsLandscape: React.FC<{ width?: number | string; height?: number }> = ({
  width = '100%',
  height = 160,
}) => (
  <View style={styles.landscapeWrap} pointerEvents="none">
    <Svg width="100%" height={height} viewBox="0 0 400 160" preserveAspectRatio="none" fill="none">
      <Defs>
        <LinearGradient id="hillGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#C9E6C3" stopOpacity={0.6} />
          <Stop offset="100%" stopColor="#E2F2DE" stopOpacity={0.9} />
        </LinearGradient>
        <LinearGradient id="hillGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#A8D6A0" stopOpacity={0.7} />
          <Stop offset="100%" stopColor="#C5E6BD" stopOpacity={0.95} />
        </LinearGradient>
        <LinearGradient id="hillGrad3" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#7FBE74" stopOpacity={0.8} />
          <Stop offset="100%" stopColor="#9ECC92" stopOpacity={1} />
        </LinearGradient>
      </Defs>

      {/* Far distant misty mountains */}
      <Path
        d="M 0 60 Q 90 20 200 45 T 400 30 L 400 160 L 0 160 Z"
        fill="url(#hillGrad1)"
      />

      {/* Mid rolling hills */}
      <Path
        d="M 0 85 Q 110 50 220 75 T 400 55 L 400 160 L 0 160 Z"
        fill="url(#hillGrad2)"
      />

      {/* Foreground tea garden contour */}
      <Path
        d="M 0 115 Q 120 80 250 105 T 400 90 L 400 160 L 0 160 Z"
        fill="url(#hillGrad3)"
      />

      {/* Soft gradient wash overlay fading down to white */}
      <Path
        d="M 0 120 L 400 120 L 400 160 L 0 160 Z"
        fill="#FFFFFF"
        opacity={0.4}
      />
    </Svg>
  </View>
);

const styles = StyleSheet.create({
  topRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 2,
  },
  bottomLeft: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    zIndex: 2,
  },
  landscapeWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    zIndex: 1,
  },
});
