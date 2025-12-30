import { useState, useCallback, useEffect } from 'react';
import { 
  ConditioningType, 
  getConditioningTypeForDay, 
  getNonLiftingDays 
} from '@/lib/conditioningTemplates';

export interface ConditioningLog {
  id: string;
  day_index: number;
  conditioning_type: ConditioningType;
  status: 'completed' | 'skipped';
  duration_minutes?: number;
  notes?: string;
  logged_at: string;
  week_start_date: string;
}

const STORAGE_KEY_SWAPS = 'conditioning_swaps';
const STORAGE_KEY_LOGS = 'conditioning_logs';

export function useConditioningData(trainingDays: number[], crossfitDays: number[] = []) {
  // Non-conditioning days = lifting days + crossfit days (both are "strength" days)
  const occupiedDays = [...new Set([...trainingDays, ...crossfitDays])];
  const nonLiftingDays = getNonLiftingDays(occupiedDays);

  // Load swapped types from localStorage
  const [swappedTypes, setSwappedTypes] = useState<Record<string, ConditioningType>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SWAPS);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Persist swaps to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SWAPS, JSON.stringify(swappedTypes));
  }, [swappedTypes]);

  /**
   * Get the current week's start date (Sunday)
   */
  const getWeekStartDate = useCallback((): string => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - dayOfWeek);
    return sunday.toISOString().split('T')[0];
  }, []);

  /**
   * Check if a day is a conditioning day
   */
  const isConditioningDay = useCallback((dayIndex: number): boolean => {
    return nonLiftingDays.includes(dayIndex);
  }, [nonLiftingDays]);

  /**
   * Get the conditioning type for a specific day (with swap override)
   */
  const getConditioningForDay = useCallback((dayIndex: number): ConditioningType | null => {
    if (!nonLiftingDays.includes(dayIndex)) return null;
    
    const weekStart = getWeekStartDate();
    const swapKey = `${weekStart}-${dayIndex}`;
    
    if (swappedTypes[swapKey]) {
      return swappedTypes[swapKey];
    }
    
    return getConditioningTypeForDay(nonLiftingDays, dayIndex);
  }, [nonLiftingDays, swappedTypes, getWeekStartDate]);

  /**
   * Swap the conditioning type for a specific day (persists to localStorage per week)
   */
  const swapConditioningType = useCallback((dayIndex: number, newType: ConditioningType) => {
    const weekStart = getWeekStartDate();
    const swapKey = `${weekStart}-${dayIndex}`;
    setSwappedTypes(prev => ({ ...prev, [swapKey]: newType }));
  }, [getWeekStartDate]);

  /**
   * Log a conditioning mission (complete or skip) - uses localStorage
   */
  const logConditioningMission = useCallback(async (
    dayIndex: number,
    conditioningType: ConditioningType,
    status: 'completed' | 'skipped',
    durationMinutes?: number,
    notes?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const weekStartDate = getWeekStartDate();
      const logId = `${weekStartDate}-${dayIndex}`;

      const newLog: ConditioningLog = {
        id: logId,
        day_index: dayIndex,
        conditioning_type: conditioningType,
        status,
        duration_minutes: durationMinutes,
        notes,
        logged_at: new Date().toISOString(),
        week_start_date: weekStartDate,
      };

      // Get existing logs from localStorage
      const existingLogs: ConditioningLog[] = JSON.parse(
        localStorage.getItem(STORAGE_KEY_LOGS) || '[]'
      );
      
      // Remove any existing log for this week/day combo
      const filteredLogs = existingLogs.filter(log => log.id !== logId);
      filteredLogs.push(newLog);
      
      localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(filteredLogs));
      return { success: true };
    } catch (error) {
      console.error('Error logging conditioning mission:', error);
      return { success: false, error: 'Failed to save log' };
    }
  }, [getWeekStartDate]);

  /**
   * Get conditioning log for a specific day this week
   */
  const getConditioningLogForDay = useCallback((dayIndex: number): ConditioningLog | null => {
    try {
      const weekStartDate = getWeekStartDate();
      const logId = `${weekStartDate}-${dayIndex}`;

      const logs: ConditioningLog[] = JSON.parse(
        localStorage.getItem(STORAGE_KEY_LOGS) || '[]'
      );
      
      return logs.find(log => log.id === logId) || null;
    } catch {
      return null;
    }
  }, [getWeekStartDate]);

  return {
    nonLiftingDays,
    getConditioningForDay,
    swapConditioningType,
    isConditioningDay,
    logConditioningMission,
    getConditioningLogForDay,
    swappedTypes
  };
}
