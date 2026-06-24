import { useCallback, useEffect, useState } from 'react';
import { ArmsDatabase, database } from '../services/database';

export const useDatabase = () => {
  const [db, setDb] = useState<ArmsDatabase>(() => database.getDb());

  useEffect(() => {
    return database.subscribe(() => setDb(database.getDb()));
  }, []);

  const refresh = useCallback(() => {
    database.refresh();
    setDb(database.getDb());
  }, []);

  return { db, refresh };
};
