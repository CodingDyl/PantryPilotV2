import { ExecutionMethod } from 'appwrite';
import { AppwriteFunctions } from '@/lib/appwrite/AppwriteClient';
import { MealSchema, type ValidatedMeal } from '@/lib/validation/MenuResponseSchema';
import type { UserPreferences } from '@/types/UserPreferences.types';

const FUNCTION_ID = process.env.EXPO_PUBLIC_APPWRITE_FUNCTION_GENERATE_MENU ?? '';

const POLL_INTERVAL_MS = 3000;
const MAX_POLLS = 60; // 60 × 3s = 3 min max

async function pollExecution(
  executionId: string,
): Promise<{ responseStatusCode: number; responseBody: string }> {
  for (let i = 0; i < MAX_POLLS; i++) {
    await new Promise<void>((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));

    let result;
    try {
      result = await AppwriteFunctions.getExecution(FUNCTION_ID, executionId);
    } catch (err) {
      throw new Error('Failed to check generation status. Please try again.');
    }

    if (result.status === 'completed' || result.status === 'failed') {
      if (result.status === 'failed') {
        throw new Error(`Function execution failed. errors: ${result.errors || '(none)'}`);
      }

      return {
        responseStatusCode: result.responseStatusCode ?? 200,
        responseBody: result.responseBody?.trim() ?? '',
      };
    }
    // 'waiting' | 'processing' — keep polling
  }

  throw new Error('Menu generation timed out after 3 minutes. Please try again.');
}

function extractErrorFromBody(body: string): string | null {
  if (!body) return null;
  try {
    const parsed = JSON.parse(body) as Record<string, unknown>;
    if (parsed.error) return String(parsed.error);
  } catch {
    // not JSON — ignore
  }
  return null;
}

export const ClaudeMenuService = {
  /**
   * Triggers the Appwrite Function which generates the menu with Claude AND saves it
   * directly to Appwrite DB. Returns void — caller should fetch the menu from DB after.
   *
   * @param forceRegenerate When true, the owner is explicitly replacing this week's
   * menu (e.g. after a preference change). The Function bypasses the weekly
   * rate-limit and deletes the existing menu first. Defaults to false.
   */
  async generateMenu(preferences: UserPreferences, forceRegenerate = false): Promise<void> {
    if (!FUNCTION_ID) {
      throw new Error('Menu service is not configured. Please contact support.');
    }

    let execution;
    try {
      execution = await AppwriteFunctions.createExecution(
        FUNCTION_ID,
        JSON.stringify({ preferences, forceRegenerate }),
        true, // async — avoids the 30s synchronous hard cap
        '/',
        ExecutionMethod.POST,
      );
    } catch (err) {
      throw new Error('Could not reach the menu generation service. Check your connection.');
    }

    const { responseStatusCode, responseBody } = await pollExecution(execution.$id);

    if (responseStatusCode >= 400) {
      const serverError = extractErrorFromBody(responseBody);
      const message =
        serverError ??
        (responseStatusCode === 429
          ? 'A menu has already been generated for this week.'
          : `Menu generation failed (${responseStatusCode}). Please try again.`);
      throw new Error(message);
    }

    // Check for error field even on 2xx (e.g. if responseBody is populated)
    if (responseBody) {
      const serverError = extractErrorFromBody(responseBody);
      if (serverError) {
        throw new Error(serverError);
      }
    }

    // Function has saved the menu to Appwrite DB — caller should now fetch it
  },

  async swapMeal(dayOfWeek: string, mealId: string): Promise<ValidatedMeal> {
    if (!FUNCTION_ID) {
      throw new Error('Meal swap service is not configured. Please contact support.');
    }

    let execution;
    try {
      execution = await AppwriteFunctions.createExecution(
        FUNCTION_ID,
        JSON.stringify({ mealSlotToSwap: { dayOfWeek, mealId } }),
        true, // async
        '/',
        ExecutionMethod.POST,
      );
    } catch (err) {
      throw new Error('Could not reach the meal swap service. Check your connection.');
    }

    const { responseStatusCode, responseBody } = await pollExecution(execution.$id);

    if (responseStatusCode >= 400) {
      const serverError = extractErrorFromBody(responseBody);
      throw new Error(serverError ?? `Meal swap failed (${responseStatusCode}). Please try again.`);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(responseBody);
    } catch (err) {
      throw new Error('Invalid response from meal swap service.');
    }

    const body = parsed as Record<string, unknown>;
    if (body.error) {
      throw new Error(String(body.error));
    }

    let mealJson: unknown;
    try {
      mealJson = JSON.parse(String(body.mealData));
    } catch (err) {
      throw new Error('Meal data could not be parsed.');
    }

    const result = MealSchema.safeParse(mealJson);
    if (!result.success) {
      throw new Error('Swapped meal did not match expected format. Please try again.');
    }

    return result.data;
  },
};
