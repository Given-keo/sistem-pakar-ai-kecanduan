import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import { getErrorMessage } from '@/shared/utils/errors';
import { loadScreeningBundle } from '@/shared/database/repositories/screeningRepository';
import type { ScreeningBundle } from '@/shared/types/domain';

type ScreeningDataState =
  | { status: 'loading'; data: null; error: null }
  | { status: 'error'; data: null; error: string }
  | { status: 'success'; data: ScreeningBundle; error: null };

export function useScreeningData() {
  const db = useSQLiteContext();
  const [state, setState] = useState<ScreeningDataState>({
    status: 'loading',
    data: null,
    error: null,
  });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let isActive = true;

    loadScreeningBundle(db)
      .then((data) => {
        if (isActive) {
          setState({ status: 'success', data, error: null });
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setState({ status: 'error', data: null, error: getErrorMessage(error) });
        }
      });

    return () => {
      isActive = false;
    };
  }, [db, reloadToken]);

  const reload = useCallback(() => {
    setState({ status: 'loading', data: null, error: null });
    setReloadToken((token) => token + 1);
  }, []);

  return { ...state, reload };
}
