import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { KNOWLEDGE_BASE_VERSION } from '@/features/screening/data/knowledgeBase';
import {
  getKnowledgeBaseMeta,
  type KnowledgeBaseMeta,
} from '@/shared/database/repositories/screeningRepository';

/** Shows the version/source actually cached on the device. */
export function useKnowledgeBaseMeta(): KnowledgeBaseMeta {
  const db = useSQLiteContext();
  const [meta, setMeta] = useState<KnowledgeBaseMeta>({
    version: KNOWLEDGE_BASE_VERSION,
    source: 'bundled',
    instrumentMetadata: null,
  });

  useEffect(() => {
    let isActive = true;
    getKnowledgeBaseMeta(db)
      .then((value) => {
        if (isActive) {
          setMeta(value);
        }
      })
      .catch(() => {
        // Keep the bundled fallback when metadata cannot be read.
      });
    return () => {
      isActive = false;
    };
  }, [db]);

  return meta;
}
