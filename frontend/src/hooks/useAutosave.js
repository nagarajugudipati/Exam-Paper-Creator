import { useEffect, useRef, useState, useCallback } from 'react';

export const useAutosave = (saveCallback, delay = 1200) => {
  const [status, setStatus] = useState('Saved');
  const timerRef = useRef(null);
  const savedCallback = useRef(saveCallback);

  useEffect(() => {
    savedCallback.current = saveCallback;
  }, [saveCallback]);

  const trigger = useCallback(() => {
    setStatus('Saving...');
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      savedCallback.current();
      setStatus('Saved');
    }, delay);
  }, [delay]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return { status, trigger, setStatus };
};
