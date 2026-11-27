import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import { getScreeningHistoryDetail } from '@/shared/database/repositories/screeningRepository';
import type { ScreeningHistoryDetail } from '@/shared/types/domain';
import { getErrorMessage } from '@/shared/utils/errors';

type HistoryDetailState =
  | { status: 'loading'; data: null; error: null }
  | { status: 'error'; data: null; error: string }
  | { status: 'success'; data: ScreeningHistoryDetail; error: null };

export function useHistoryDetail(historyId: number | null) {
  const db = useSQLiteContext();
  const [state, setState] = useState<HistoryDetailState>({
    status: 'loading',
    data: null,
    error: null,
  });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let isActive = true;

    if (historyId === null) {
      return () => {
        isActive = false;
      };
    }

    getScreeningHistoryDetail(db, historyId)
      .then((detail) => {
        if (!isActive) {
          return;
        }

        if (!detail) {
          setState({
            status: 'error',
            data: null,
            error: 'Riwayat identifikasi tidak ditemukan.',
          });
          return;
        }

        setState({ status: 'success', data: detail, error: null });
      })
      .catch((error: unknown) => {
        if (isActive) {
          setState({ status: 'error', data: null, error: getErrorMessage(error) });
        }
      });

    return () => {
      isActive = false;
    };
  }, [db, historyId, reloadToken]);

  const reload = useCallback(() => {
    setState({ status: 'loading', data: null, error: null });
    setReloadToken((token) => token + 1);
  }, []);

  if (historyId === null) {
    return {
      status: 'error' as const,
      data: null,
      error: 'ID riwayat tidak valid.',
      reload,
    };
  }

  return { ...state, reload };
}
