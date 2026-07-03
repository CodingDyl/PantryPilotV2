import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';
import { colors } from '@/constants/Theme';
import type { IconName, IconProps } from './Icon.types';

/**
 * A small, cohesive stroke-based icon set (feather/lucide style) used across the
 * app in place of emoji. Icons share a 24×24 grid, round caps/joins and a
 * single stroke colour so they read as one deliberate system.
 */
export default function Icon({ name, size = 24, color = colors.ink, strokeWidth = 2 }: IconProps) {
  const s = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {renderPaths(name, color, s)}
    </Svg>
  );
}

type StrokeProps = ReturnType<() => {
  stroke: string;
  strokeWidth: number;
  strokeLinecap: 'round';
  strokeLinejoin: 'round';
  fill: 'none';
}>;

function renderPaths(name: IconName, color: string, s: StrokeProps) {
  switch (name) {
    case 'calendar':
      return (
        <>
          <Rect x={3} y={4.5} width={18} height={16.5} rx={2.5} {...s} />
          <Line x1={3} y1={9} x2={21} y2={9} {...s} />
          <Line x1={8} y1={2.5} x2={8} y2={6} {...s} />
          <Line x1={16} y1={2.5} x2={16} y2={6} {...s} />
        </>
      );
    case 'sliders':
      return (
        <>
          <Line x1={4} y1={8} x2={12.6} y2={8} {...s} />
          <Line x1={17.4} y1={8} x2={20} y2={8} {...s} />
          <Circle cx={15} cy={8} r={2.4} {...s} />
          <Line x1={4} y1={16} x2={6.6} y2={16} {...s} />
          <Line x1={11.4} y1={16} x2={20} y2={16} {...s} />
          <Circle cx={9} cy={16} r={2.4} {...s} />
        </>
      );
    case 'clock':
      return (
        <>
          <Circle cx={12} cy={12} r={9} {...s} />
          <Polyline points="12,7 12,12 15.5,14" {...s} />
        </>
      );
    case 'flame':
      return (
        <Path
          d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"
          {...s}
        />
      );
    case 'users':
      return (
        <>
          <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" {...s} />
          <Circle cx={9} cy={7} r={4} {...s} />
          <Path d="M22 21v-2a4 4 0 0 0-3-3.87" {...s} />
          <Path d="M16 3.13a4 4 0 0 1 0 7.75" {...s} />
        </>
      );
    case 'user':
      return (
        <>
          <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" {...s} />
          <Circle cx={12} cy={7} r={4.2} {...s} />
        </>
      );
    case 'plate':
      return (
        <>
          <Circle cx={12} cy={12} r={9} {...s} />
          <Circle cx={12} cy={12} r={3.6} {...s} />
        </>
      );
    case 'bag':
      return (
        <>
          <Path d="M6 2 3 6.5V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.5L18 2z" {...s} />
          <Line x1={3} y1={6.5} x2={21} y2={6.5} {...s} />
          <Path d="M16 10a4 4 0 0 1-8 0" {...s} />
        </>
      );
    case 'swap':
      return (
        <>
          <Path d="M3 12a9 9 0 0 1 15-6.7L21 8" {...s} />
          <Polyline points="21,3 21,8 16,8" {...s} />
          <Path d="M21 12a9 9 0 0 1-15 6.7L3 16" {...s} />
          <Polyline points="3,21 3,16 8,16" {...s} />
        </>
      );
    case 'chevron-right':
      return <Polyline points="9,5 16,12 9,19" {...s} />;
    case 'chevron-left':
      return <Polyline points="15,5 8,12 15,19" {...s} />;
    case 'arrow-right':
      return (
        <>
          <Line x1={4} y1={12} x2={20} y2={12} {...s} />
          <Polyline points="13,5 20,12 13,19" {...s} />
        </>
      );
    case 'arrow-left':
      return (
        <>
          <Line x1={20} y1={12} x2={4} y2={12} {...s} />
          <Polyline points="11,5 4,12 11,19" {...s} />
        </>
      );
    case 'check':
      return <Polyline points="20,6 9,17 4,12" {...s} />;
    case 'x':
      return (
        <>
          <Line x1={18} y1={6} x2={6} y2={18} {...s} />
          <Line x1={6} y1={6} x2={18} y2={18} {...s} />
        </>
      );
    case 'plus':
      return (
        <>
          <Line x1={12} y1={5} x2={12} y2={19} {...s} />
          <Line x1={5} y1={12} x2={19} y2={12} {...s} />
        </>
      );
    case 'eye':
      return (
        <>
          <Path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" {...s} />
          <Circle cx={12} cy={12} r={3} {...s} />
        </>
      );
    case 'eye-off':
      return (
        <>
          <Path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" {...s} />
          <Circle cx={12} cy={12} r={3} {...s} />
          <Line x1={3} y1={3} x2={21} y2={21} {...s} />
        </>
      );
    case 'alert':
      return (
        <>
          <Circle cx={12} cy={12} r={9} {...s} />
          <Line x1={12} y1={7.5} x2={12} y2={13} {...s} />
          <Circle cx={12} cy={16.5} r={0.6} fill={color} stroke="none" />
        </>
      );
    case 'sparkle':
      return (
        <>
          <Path d="M12 3l1.9 4.9L18.8 10l-4.9 1.9L12 17l-1.9-5.1L5.2 10l4.9-2.1z" {...s} />
          <Path d="M18.5 15l.8 2.1 2.2.9-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.9z" {...s} />
        </>
      );
    case 'logout':
      return (
        <>
          <Path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" {...s} />
          <Polyline points="9,16 4,12 9,8" {...s} />
          <Line x1={4} y1={12} x2={15} y2={12} {...s} />
        </>
      );
    case 'leaf':
      return (
        <>
          <Path
            d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"
            {...s}
          />
          <Path d="M2 21c0-3 1.85-5.36 5.08-6" {...s} />
        </>
      );
    case 'lock':
      return (
        <>
          <Rect x={3} y={11} width={18} height={11} rx={2} {...s} />
          <Path d="M7 11V7a5 5 0 0 1 10 0v4" {...s} />
        </>
      );
    case 'shield':
      return (
        <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" {...s} />
      );
    case 'settings':
      return (
        <>
          <Circle cx={12} cy={12} r={3} {...s} />
          <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" {...s} />
        </>
      );
    default:
      return null;
  }
}
