export const CollectionIds = {
    USER_PREFERENCES: process.env.EXPO_PUBLIC_COLLECTION_USER_PREFERENCES ?? '',
    WEEKLY_MENUS: process.env.EXPO_PUBLIC_COLLECTION_WEEKLY_MENUS ?? '',
    MEALS: process.env.EXPO_PUBLIC_COLLECTION_MEALS ?? '',
  } as const;
  
  export const DatabaseId = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID ?? '';