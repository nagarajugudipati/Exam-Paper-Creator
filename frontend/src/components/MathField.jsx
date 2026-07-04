import React, { useEffect, useRef } from 'react';
import 'mathlive';
import { useApp } from '../context/AppContext';

export const MathField = ({ value, onChange, style = {} }) => {
  const mfRef = useRef(null);
  const { setActiveMathField, setActiveEditorElement } = useApp();

  useEffect(() => {
    const mf = mfRef.current;
    if (!mf) return;

    // Use our custom visual MathKeyboard instead of default virtual keyboard popup
    mf.mathVirtualKeyboardPolicy = 'manual';

    const handleInput = (e) => {
      onChange(e.target.value);
    };

    const handleFocus = () => {
      setActiveMathField(mf);
      setActiveEditorElement(null); // Clear plain text focus since math is active
    };

    mf.addEventListener('input', handleInput);
    mf.addEventListener('focusin', handleFocus);

    return () => {
      mf.removeEventListener('input', handleInput);
      mf.removeEventListener('focusin', handleFocus);
    };
  }, [onChange, setActiveMathField, setActiveEditorElement]);

  // Synchronize external value updates
  useEffect(() => {
    const mf = mfRef.current;
    if (mf && mf.value !== value) {
      mf.value = value;
    }
  }, [value]);

  return (
    <math-field
      ref={mfRef}
      style={{
        width: '100%',
        minHeight: '32px',
        padding: '4px 8px',
        border: '1px solid var(--border-color)',
        borderRadius: '6px',
        background: 'var(--bg-light)',
        fontSize: '15px',
        color: 'var(--text-main)',
        outline: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        ...style
      }}
    />
  );
};
