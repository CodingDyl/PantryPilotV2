export interface DangerZoneRowProps {
  /** Called after the session is cleared so the app can re-evaluate auth state. */
  onLogoutSuccess: () => void;
}
