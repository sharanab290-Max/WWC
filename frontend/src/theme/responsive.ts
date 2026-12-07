import { useWindowDimensions } from 'react-native';
import { useApp } from '../context/AppContext';

export const BREAKPOINTS = {
  mobileMax: 767,
  tabletMin: 768,
  tabletMax: 1023,
  desktopMin: 1024,
} as const;

export type DeviceBreakpoint = 'mobile' | 'tablet' | 'desktop';

export interface ResponsiveLayout {
  width: number;
  height: number;
  breakpoint: DeviceBreakpoint;
  isMobile: boolean;
  isSmallMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isWide: boolean;
  isLandscape: boolean;
  columns: 1 | 2 | 3;
  horizontalPadding: number;
  cardGap: number;
}

/**
 * Shared responsive hook for WWC across Mobile (320-767), Tablet (768-1023), and Desktop (1024+).
 * Respects the desktop toolbar's deviceViewMode ('mobile' | 'tablet' | 'auto') so Mobile (414)
 * preview renders true single-column mobile layouts even on wide desktop screens.
 */
export function useResponsive(): ResponsiveLayout {
  const { width: windowWidth, height } = useWindowDimensions();
  const { deviceViewMode } = useApp();

  const width =
    deviceViewMode === 'mobile' ? Math.min(windowWidth, 414) : windowWidth;

  const isMobile = deviceViewMode === 'mobile' || width < BREAKPOINTS.tabletMin;
  const isSmallMobile = width < 380;
  const isTablet =
    !isMobile &&
    (deviceViewMode === 'tablet'
      ? width < BREAKPOINTS.desktopMin
      : width >= BREAKPOINTS.tabletMin && width < BREAKPOINTS.desktopMin);
  const isDesktop = !isMobile && width >= BREAKPOINTS.desktopMin;
  const isWide = !isMobile && width >= BREAKPOINTS.tabletMin;
  const isLandscape = !isMobile && width > height;

  const breakpoint: DeviceBreakpoint = isDesktop
    ? 'desktop'
    : isTablet
      ? 'tablet'
      : 'mobile';

  const columns: 1 | 2 | 3 = isDesktop && width >= 1280 ? 3 : isWide ? 2 : 1;
  const horizontalPadding = isDesktop ? 24 : isTablet ? 20 : isSmallMobile ? 12 : 16;
  const cardGap = isDesktop ? 16 : isTablet ? 14 : 12;

  return {
    width,
    height,
    breakpoint,
    isMobile,
    isSmallMobile,
    isTablet,
    isDesktop,
    isWide,
    isLandscape,
    columns,
    horizontalPadding,
    cardGap,
  };
}

/**
 * Computes percentage card width for flex-wrap grids given column count and gap.
 */
export function getGridItemBasis(columns: number): string {
  if (columns <= 1) return '100%';
  if (columns === 2) return '48.8%';
  return '32.2%';
}
