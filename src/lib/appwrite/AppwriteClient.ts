import { Client, Account, Databases, Functions } from 'appwrite';

const createAppwriteClient = (): Client => {
  const client = new Client();
  
  client
    .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT ?? '')
    .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID ?? '');
  
  return client;
};

// Singleton — one client instance for the app lifecycle
const AppwriteClient = createAppwriteClient();

export const AppwriteAccount = new Account(AppwriteClient);
export const AppwriteDatabase = new Databases(AppwriteClient);
export const AppwriteFunctions = new Functions(AppwriteClient);
export default AppwriteClient;