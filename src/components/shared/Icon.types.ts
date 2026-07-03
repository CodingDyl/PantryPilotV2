export type IconName =
  | 'calendar'
  | 'sliders'
  | 'clock'
  | 'flame'
  | 'users'
  | 'user'
  | 'plate'
  | 'bag'
  | 'swap'
  | 'chevron-right'
  | 'chevron-left'
  | 'arrow-right'
  | 'arrow-left'
  | 'check'
  | 'x'
  | 'plus'
  | 'eye'
  | 'eye-off'
  | 'alert'
  | 'sparkle'
  | 'logout'
  | 'leaf'
  | 'lock'
  | 'shield'
  | 'settings';

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  /** Stroke weight. Defaults to 2. */
  strokeWidth?: number;
}
