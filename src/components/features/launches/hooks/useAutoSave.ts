/**
 * Custom hook for auto-saving form data
 *
 * Provides optimized auto-save functionality with debouncing, deduplication,
 * and proper cleanup to prevent memory leaks.
 */

import { useEffect, useRef, useCallback } from 'react';
import { UseFormReturn, FieldValues } from 'react-hook-form';

/**
 * Options for auto-save behavior
 */
export interface UseAutoSaveOptions<T extends FieldValues> {
  /**
   * React Hook Form instance
   */
  form: UseFormReturn<T>;

  /**
   * Callback function to save data
   * Should be memoized with useCallback to prevent unnecessary re-subscriptions
   */
  onSave: (data: T) => void | Promise<void>;

  /**
   * Debounce delay in milliseconds
   * @default 2000
   */
  debounceMs?: number;

  /**
   * Whether auto-save is enabled
   * @default true
   */
  enabled?: boolean;

  /**
   * Only save if form is valid
   * @default false
   */
  validateBeforeSave?: boolean;

  /**
   * Custom equality function to determine if data changed
   * If not provided, uses JSON.stringify comparison
   *
   * @param prev - Previous form values
   * @param curr - Current form values
   * @returns true if values are equal (no save needed)
   */
  isEqual?: (prev: T, curr: T) => boolean;

  /**
   * Callback when save starts
   */
  onSaveStart?: () => void;

  /**
   * Callback when save completes successfully
   */
  onSaveSuccess?: () => void;

  /**
   * Callback when save fails
   */
  onSaveError?: (error: unknown) => void;
}

/**
 * Default equality checker using JSON serialization
 */
function defaultIsEqual<T>(prev: T, curr: T): boolean {
  try {
    return JSON.stringify(prev) === JSON.stringify(curr);
  } catch {
    // Fallback to reference equality if serialization fails
    return prev === curr;
  }
}

/**
 * Custom hook for auto-saving form data with debouncing and deduplication
 *
 * Features:
 * - Automatic debouncing to reduce save frequency
 * - Deduplication to prevent saving unchanged data
 * - Proper cleanup to prevent memory leaks
 * - Optional validation before save
 * - Type-safe with React Hook Form
 *
 * @example
 * ```tsx
 * function MyForm() {
 *   const form = useForm<FormData>();
 *   const { updateDraft } = useLaunchWizardStore();
 *
 *   useAutoSave({
 *     form,
 *     onSave: useCallback((data) => {
 *       updateDraft({ basics: data });
 *     }, [updateDraft]),
 *     debounceMs: 2000,
 *     validateBeforeSave: true,
 *   });
 *
 *   return <form>...</form>;
 * }
 * ```
 */
export function useAutoSave<T extends FieldValues>(
  options: UseAutoSaveOptions<T>
): void {
  const {
    form,
    onSave,
    debounceMs = 2000,
    enabled = true,
    validateBeforeSave = false,
    isEqual = defaultIsEqual,
    onSaveStart,
    onSaveSuccess,
    onSaveError,
  } = options;

  // Store timeout ID for cleanup
  const timeoutRef = useRef<NodeJS.Timeout>();

  // Store previous values to detect changes
  const previousValuesRef = useRef<T | null>(null);

  // Store isSaving state to prevent concurrent saves
  const isSavingRef = useRef(false);

  /**
   * Perform the save operation
   */
  const performSave = useCallback(
    async (data: T) => {
      // Prevent concurrent saves
      if (isSavingRef.current) {
        return;
      }

      // Check if data actually changed
      if (previousValuesRef.current !== null && isEqual(previousValuesRef.current, data)) {
        return;
      }

      // Validate if required
      if (validateBeforeSave && !form.formState.isValid) {
        return;
      }

      try {
        isSavingRef.current = true;
        onSaveStart?.();

        await onSave(data);

        // Update previous values after successful save
        previousValuesRef.current = data;
        onSaveSuccess?.();
      } catch (error) {
        onSaveError?.(error);
        console.error('Auto-save failed:', error);
      } finally {
        isSavingRef.current = false;
      }
    },
    [form.formState.isValid, isEqual, onSave, onSaveError, onSaveStart, onSaveSuccess, validateBeforeSave]
  );

  /**
   * Schedule a save operation with debouncing
   */
  const scheduleSave = useCallback(
    (data: T) => {
      // Clear existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Schedule new save
      timeoutRef.current = setTimeout(() => {
        performSave(data);
      }, debounceMs);
    },
    [debounceMs, performSave]
  );

  /**
   * Watch form changes and trigger auto-save
   */
  useEffect(() => {
    if (!enabled) {
      return;
    }

    // Subscribe to form changes
    const subscription = form.watch((data) => {
      // Type assertion needed because watch returns DeepPartial<T>
      // but we know it's the full form data
      scheduleSave(data as T);
    });

    // Cleanup function
    return () => {
      subscription.unsubscribe();

      // Clear pending timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [enabled, form, scheduleSave]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      // Final cleanup
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Reset refs
      isSavingRef.current = false;
      previousValuesRef.current = null;
    };
  }, []);
}

/**
 * Convenience hook that returns save status
 *
 * @example
 * ```tsx
 * function MyForm() {
 *   const form = useForm();
 *   const { isSaving, lastSaved } = useAutoSaveWithStatus({
 *     form,
 *     onSave: (data) => { ... }
 *   });
 *
 *   return (
 *     <div>
 *       {isSaving && <Spinner />}
 *       {lastSaved && <span>Last saved: {lastSaved.toLocaleTimeString()}</span>}
 *     </div>
 *   );
 * }
 * ```
 */
export function useAutoSaveWithStatus<T extends FieldValues>(
  options: Omit<UseAutoSaveOptions<T>, 'onSaveStart' | 'onSaveSuccess' | 'onSaveError'>
) {
  const isSavingRef = useRef(false);
  const lastSavedRef = useRef<Date | null>(null);

  useAutoSave({
    ...options,
    onSaveStart: () => {
      isSavingRef.current = true;
    },
    onSaveSuccess: () => {
      isSavingRef.current = false;
      lastSavedRef.current = new Date();
    },
    onSaveError: () => {
      isSavingRef.current = false;
    },
  });

  return {
    isSaving: isSavingRef.current,
    lastSaved: lastSavedRef.current,
  };
}

/**
 * Default export
 */
export default useAutoSave;
