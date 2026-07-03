import { AppwriteAccount } from './AppwriteClient';
import type { Models } from 'appwrite';

/**
 * Credential mutations for the currently authenticated account.
 *
 * Deliberately SEPARATE from AppwriteAuthService (login/logout/session): this file
 * is the authentication-surface write path and carries different review
 * requirements. Do not merge the two.
 *
 * Every method surfaces Appwrite's own errors verbatim to the caller — a wrong
 * password or an email-already-taken must reach the UI, never be swallowed here.
 * These calls use the session established at login; no API key is involved.
 */

export interface UpdateNameParams {
  name: string;
}
export interface UpdateEmailParams {
  email: string;
  currentPassword: string;
}
export interface UpdatePasswordParams {
  newPassword: string;
  currentPassword: string;
}

export const AppwriteAccountService = {
  /** Low-risk: a name change requires no re-authentication. */
  async updateUserName({ name }: UpdateNameParams): Promise<Models.User<Models.Preferences>> {
    return AppwriteAccount.updateName(name);
  },

  /**
   * High-risk: Appwrite REQUIRES the current password.
   * May invalidate other active sessions and trigger re-verification depending
   * on project config — callers must refresh the local session afterwards.
   */
  async updateUserEmail({
    email,
    currentPassword,
  }: UpdateEmailParams): Promise<Models.User<Models.Preferences>> {
    return AppwriteAccount.updateEmail(email, currentPassword);
  },

  /** High-risk: Appwrite REQUIRES the old password as the second argument. */
  async updateUserPassword({
    newPassword,
    currentPassword,
  }: UpdatePasswordParams): Promise<Models.User<Models.Preferences>> {
    return AppwriteAccount.updatePassword(newPassword, currentPassword);
  },
};
