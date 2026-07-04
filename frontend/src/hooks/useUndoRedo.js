import { useState, useCallback } from 'react';

export const useUndoRedo = (initialPresent) => {
  const [past, setPast] = useState([]);
  const [present, setPresent] = useState(initialPresent);
  const [future, setFuture] = useState([]);

  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  const undo = useCallback(() => {
    if (!canUndo) return null;

    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);

    setPast(newPast);
    setFuture([present, ...future]);
    setPresent(previous);
    return previous;
  }, [canUndo, past, present, future]);

  const redo = useCallback(() => {
    if (!canRedo) return null;

    const next = future[0];
    const newFuture = future.slice(1);

    setPast([...past, present]);
    setFuture(newFuture);
    setPresent(next);
    return next;
  }, [canRedo, future, past, present]);

  const set = useCallback((newPresent) => {
    // Avoid duplicate states
    if (JSON.stringify(newPresent) === JSON.stringify(present)) return;

    setPast([...past, present]);
    setPresent(newPresent);
    setFuture([]);
  }, [past, present]);

  const reset = useCallback((newPresent) => {
    setPast([]);
    setPresent(newPresent);
    setFuture([]);
  }, []);

  return { state: present, set, reset, undo, redo, canUndo, canRedo };
};
