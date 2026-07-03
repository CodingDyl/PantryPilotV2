import type { ReactNode } from 'react';

export interface SettingsSectionGroupProps {
  /** Uppercase section label, e.g. "YOUR PREFERENCES". */
  title: string;
  children: ReactNode;
}
