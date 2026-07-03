import { ID, Query } from 'appwrite';
import { AppwriteDatabase } from './AppwriteClient';
import { CollectionIds, DatabaseId } from './AppwriteCollectionIds';
import type { UserPreferences } from '@/types/UserPreferences.types';

export const AppwritePreferencesService = {
  async savePreferences(
    preferences: Omit<UserPreferences, '$id' | '$createdAt' | '$updatedAt'>,
  ): Promise<UserPreferences> {
    const existing = await this.getPreferencesByUserId(preferences.userId);

    if (existing) {
      return AppwriteDatabase.updateDocument(
        DatabaseId,
        CollectionIds.USER_PREFERENCES,
        existing.$id!,
        preferences,
      ) as unknown as Promise<UserPreferences>;
    }

    return AppwriteDatabase.createDocument(
      DatabaseId,
      CollectionIds.USER_PREFERENCES,
      ID.unique(),
      preferences,
    ) as unknown as Promise<UserPreferences>;
  },

  async getPreferencesByUserId(userId: string): Promise<UserPreferences | null> {
    try {
      const result = await AppwriteDatabase.listDocuments(
        DatabaseId,
        CollectionIds.USER_PREFERENCES,
        [Query.equal('userId', userId)],
      );
      if (result.total === 0) {
        return null;
      }
      return result.documents[0] as unknown as UserPreferences;
    } catch (err) {
      return null;
    }
  },
};
