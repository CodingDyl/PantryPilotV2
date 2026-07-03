import { ID } from 'appwrite';
import { AppwriteAccount } from './AppwriteClient';
import type { Models } from 'appwrite';

export interface AuthServiceRegisterParams {
  email: string;
  password: string;
  name: string;
}

export interface AuthServiceLoginParams {
  email: string;
  password: string;
}

export const AppwriteAuthService = {
  async registerUser({ email, password, name }: AuthServiceRegisterParams): Promise<Models.User<Models.Preferences>> {
    await AppwriteAccount.create(ID.unique(), email, password, name);
    await AppwriteAccount.createEmailPasswordSession(email, password);
    return AppwriteAccount.get();
  },

  async loginUser({ email, password }: AuthServiceLoginParams): Promise<Models.Session> {
    return AppwriteAccount.createEmailPasswordSession(email, password);
  },

  async getCurrentSession(): Promise<Models.User<Models.Preferences> | null> {
    try {
      return await AppwriteAccount.get();
    } catch {
      return null;
    }
  },

  async logoutUser(): Promise<void> {
    await AppwriteAccount.deleteSession('current');
  },
};
