import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { listScreeningHistory } from '@/shared/database/repositories/screeningRepository';
import type { ScreeningHistorySummary } from '@/shared/types/domain';
import { getErrorMessage } from '@/shared/utils/errors';

export function useHistoryList() {
  const db = useSQLiteContext();
  const [items, setItems] = useState<ScreeningHistorySummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (mode: 'focus' | 'refresh') => {
      if (mode === 'refresh') {
        setRefreshing(true);
      }

      try {
        const history = await listScreeningHistory(db);
        setItems(history);
        setError(null);
      } catch (loadError: unknown) {
        // Do not keep showing a stale list that no longer matches the failed read.
        setItems(null);
        setError(getErrorMessage(loadError));
      } finally {
        if (mode === 'refresh') {
          setRefreshing(false);
        }
      }
    },
    [db],
  );

  useFocusEffect(
    useCallback(() => {
      void load('focus');
    }, [load]),
  );

  const refresh = useCallback(() => {
    void load('refresh');
  }, [load]);

  const retry = useCallback(() => {
    void load('focus');
  }, [load]);

  return { items, error, refreshing, refresh, retry };
}
