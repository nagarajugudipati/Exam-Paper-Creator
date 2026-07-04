import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Calculator, Star } from 'lucide-react';

const SYMBOLS_POOL = [
  { label: '√□', latex: '\\sqrt{#?}', unicode: '√', keywords: ['root', 'square root', 'sqrt', 'radical'] },
  { label: '∛□', latex: '\\sqrt[3]{#?}', unicode: '∛', keywords: ['cube root', 'root', 'cbrt'] },
  { label: '□/□', latex: '\\frac{#?}{#?}', unicode: '÷', keywords: ['fraction', 'divide', 'frac', 'over', 'slash'] },
  { label: 'Mixed Fraction', latex: '{#?}\\frac{#?}{#?}', unicode: '½', keywords: ['fraction', 'mixed fraction', 'half'] },
  { label: '□²', latex: '{#?}^2', unicode: '²', keywords: ['power', 'square', 'exponent', 'superscript'] },
  { label: '□³', latex: '{#?}^3', unicode: '³', keywords: ['power', 'cube', 'exponent', 'superscript'] },
  { label: '□ⁿ', latex: '{#?}^{#?}', unicode: '^', keywords: ['power', 'exponent', 'superscript', 'pow'] },
  { label: '□ₙ', latex: '{#?}_{#?}', unicode: '_', keywords: ['subscript', 'sub', 'index'] },
  { label: 'π', latex: '\\pi', unicode: 'π', keywords: ['pi', 'greek', 'circle', 'constant'] },
  { label: 'θ', latex: '\\theta', unicode: 'θ', keywords: ['theta', 'angle', 'greek', 'trig'] },
  { label: 'α', latex: '\\alpha', unicode: 'α', keywords: ['alpha', 'greek'] },
  { label: 'β', latex: '\\beta', unicode: 'β', keywords: ['beta', 'greek'] },
  { label: '∠', latex: '\\angle', unicode: '∠', keywords: ['angle', 'geometry', 'corner'] },
  { label: '°', latex: '^{\\circ}', unicode: '°', keywords: ['degree', 'angle', 'deg', 'temperature'] },
  { label: '×', latex: '\\times', unicode: '×', keywords: ['multiply', 'times', 'star', 'cross'] },
  { label: '÷', latex: '\\div', unicode: '÷', keywords: ['divide', 'div', 'slash'] },
  { label: 'log(□)', latex: '\\log({#?})', unicode: 'log', keywords: ['log', 'logarithm'] },
  { label: 'ln(□)', latex: '\\ln({#?})', unicode: 'ln', keywords: ['ln', 'natural logarithm', 'log'] },
  { label: 'sin(□)', latex: '\\sin({#?})', unicode: 'sin', keywords: ['sin', 'sine', 'trigonometry', 'trig'] },
  { label: 'cos(□)', latex: '\\cos({#?})', unicode: 'cos', keywords: ['cos', 'cosine', 'trigonometry', 'trig'] },
  { label: 'tan(□)', latex: '\\tan({#?})', unicode: 'tan', keywords: ['tan', 'tangent', 'trigonometry', 'trig'] },
  { label: '△', latex: '\\triangle', unicode: '△', keywords: ['triangle', 'delta', 'geometry'] },
  { label: '○', latex: '\\bigcirc', unicode: '○', keywords: ['circle', 'ring', 'geometry'] },
  { label: '±', latex: '\\pm', unicode: '±', keywords: ['plus minus', 'pm'] },
  { label: '≠', latex: '\\neq', unicode: '≠', keywords: ['not equal', 'neq'] },
  { label: '≤', latex: '\\le', unicode: '≤', keywords: ['less equal', 'le'] },
  { label: '≥', latex: '\\ge', unicode: '≥', keywords: ['greater equal', 'ge'] },
  { label: 'Σ', latex: '\\sum_{#?}^{#?}', unicode: 'Σ', keywords: ['sum', 'sigma', 'summation'] },
  { label: '∞', latex: '\\infty', unicode: '∞', keywords: ['infinity', 'inf'] }
];

export const MathKeyboard = ({ onInsertSymbol }) => {
  const { activeMathField, activeEditorElement } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [showKeyboard, setShowKeyboard] = useState(false);

  // Monitor document focus changes to automatically toggle keyboard panel (matching legacy keyboard focus listeners)
  useEffect(() => {
    const handleFocusIn = () => {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'MATH-FIELD' || activeEl.closest('.contenteditable-editor'))) {
        setShowKeyboard(true);
      }
    };

    const handleFocusOut = () => {
      setTimeout(() => {
        const activeEl = document.activeElement;
        if (
          !activeEl || 
          (activeEl.tagName !== 'MATH-FIELD' && !activeEl.closest('.math-calculator-panel') && !activeEl.closest('.contenteditable-editor'))
        ) {
          setShowKeyboard(false);
        }
      }, 150);
    };

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);

    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  const filteredSymbols = SYMBOLS_POOL.filter(s => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return true;
    return s.label.toLowerCase().includes(query) || s.keywords.some(k => k.includes(query));
  });

  const calcKeys = [
    // Variables
    { label: 'x', latex: 'x', type: 'var' },
    { label: 'y', latex: 'y', type: 'var' },
    { label: 'n', latex: 'n', type: 'var' },
    { label: 'a', latex: 'a', type: 'var' },
    // Math Standard
    { label: 'π', latex: '\\pi', type: 'sym' },
    { label: 'θ', latex: '\\theta', type: 'sym' },
    { label: 'α', latex: '\\alpha', type: 'sym' },
    { label: 'β', latex: '\\beta', type: 'sym' },
    { label: '∠', latex: '\\angle', type: 'sym' },
    { label: '°', latex: '^{\\circ}', type: 'sym' },
    // Brackets & Basic Ops
    { label: '(', latex: '(', type: 'op' },
    { label: ')', latex: ')', type: 'op' },
    { label: '+', latex: '+', type: 'op' },
    { label: '-', latex: '-', type: 'op' },
    { label: '×', latex: '\\times', type: 'op' },
    { label: '÷', latex: '\\div', type: 'op' },
    { label: '=', latex: '=', type: 'op' },
    { label: '<', latex: '<', type: 'op' },
    { label: '>', latex: '>', type: 'op' },
    { label: '≤', latex: '\\le', type: 'op' },
    { label: '≥', latex: '\\ge', type: 'op' },
    { label: '±', latex: '\\pm', type: 'op' },
    { label: '≠', latex: '\\neq', type: 'op' },
    // Complex functions
    { label: 'Σ', latex: '\\sum_{#?}^{#?}', type: 'fn' },
    { label: '√x', latex: '\\sqrt{#?}', type: 'fn' },
    { label: '∛x', latex: '\\sqrt[3]{#?}', type: 'fn' },
    { label: 'x/y', latex: '\\frac{#?}{#?}', type: 'fn' },
    { label: 'x²', latex: '{#?}^2', type: 'fn' },
    { label: 'x³', latex: '{#?}^3', type: 'fn' },
    { label: 'xⁿ', latex: '{#?}^{#?}', type: 'fn' },
    { label: 'xₙ', latex: '{#?}_{#?}', type: 'fn' },
    { label: '∞', latex: '\\infty', type: 'fn' },
    // Digits
    { label: '7', latex: '7', type: 'num' },
    { label: '8', latex: '8', type: 'num' },
    { label: '9', latex: '9', type: 'num' },
    { label: '4', latex: '4', type: 'num' },
    { label: '5', latex: '5', type: 'num' },
    { label: '6', latex: '6', type: 'num' },
    { label: '1', latex: '1', type: 'num' },
    { label: '2', latex: '2', type: 'num' },
    { label: '3', latex: '3', type: 'num' },
    { label: '0', latex: '0', type: 'num' },
    { label: '.', latex: '.', type: 'num' },
    // Functions
    { label: 'sin', latex: '\\sin({#?})', type: 'fn' },
    { label: 'cos', latex: '\\cos({#?})', type: 'fn' },
    { label: 'tan', latex: '\\tan({#?})', type: 'fn' },
    { label: 'log', latex: '\\log({#?})', type: 'fn' },
    { label: 'ln', latex: '\\ln({#?})', type: 'fn' },
    { label: '△', latex: '\\triangle', type: 'fn' },
    { label: '○', latex: '\\bigcirc', type: 'fn' }
  ];

  if (!showKeyboard) return null;

  return (
    <div
      className="math-calculator-panel no-print"
      style={{
        position: 'fixed',
        bottom: 0,
        left: '260px', // Matches sidebar width spacer
        right: 0,
        background: 'var(--bg-card)',
        borderTop: '1px solid var(--border-color)',
        boxShadow: '0 -4px 12px rgba(0,0,0,0.05)',
        zIndex: 50,
        padding: '12px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        userSelect: 'none'
      }}
    >
      {/* Upper search panel */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <div style={{ position: 'relative', width: '220px' }}>
          <input
            type="text"
            placeholder="Search symbols (e.g. root)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: '6px 12px 6px 28px',
              fontSize: '12px',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              width: '100%',
              outline: 'none',
              background: 'var(--bg-light)',
              color: 'var(--text-main)'
            }}
          />
          <Search className="w-3.5 h-3.5 text-slate-400" style={{ position: 'absolute', left: '8px', top: '8px' }} />
        </div>

        {/* Horizontal scroll of search results */}
        <div
          className="symbol-search-results"
          style={{
            display: 'flex',
            gap: '6px',
            overflowX: 'auto',
            flex: 1,
            padding: '2px 0'
          }}
        >
          {filteredSymbols.length === 0 ? (
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
              No matches found for "{searchTerm}"
            </span>
          ) : (
            filteredSymbols.map((sym, idx) => (
              <button
                key={idx}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onInsertSymbol(sym.latex, sym.unicode);
                }}
                className="symbol-chip"
                style={{
                  padding: '4px 10px',
                  fontSize: '12px',
                  border: '1px solid var(--border-color)',
                  borderRadius: '16px',
                  background: 'var(--bg-card)',
                  cursor: 'pointer',
                  fontWeight: '600',
                  color: 'var(--text-main)',
                  whiteSpace: 'nowrap',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                {sym.label}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Grid of keys */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(12, 1fr)',
          gap: '6px',
          maxHeight: '120px',
          overflowY: 'auto'
        }}
      >
        {calcKeys.map((key, idx) => {
          let btnBg = 'var(--bg-card)';
          let fontColor = 'var(--text-main)';

          if (key.type === 'num') {
            btnBg = '#ffffff';
          } else if (key.type === 'op') {
            btnBg = 'var(--primary-light)';
            fontColor = 'var(--primary)';
          } else if (key.type === 'var') {
            btnBg = 'rgba(245, 158, 11, 0.08)';
            fontColor = '#b45309';
          } else if (key.type === 'fn') {
            btnBg = 'rgba(16, 185, 129, 0.08)';
            fontColor = '#047857';
          }

          return (
            <button
              key={idx}
              onMouseDown={(e) => {
                e.preventDefault();
                onInsertSymbol(key.latex);
              }}
              style={{
                background: btnBg,
                color: fontColor,
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                padding: '6px 2px',
                fontSize: '12px',
                fontWeight: 'bold',
                cursor: 'pointer',
                textAlign: 'center',
                boxShadow: 'var(--shadow-sm)',
                fontFamily: key.type === 'var' || key.type === 'fn' ? 'Georgia, serif' : 'inherit'
              }}
            >
              {key.label}
            </button>
          );
        })}
      </div>

    </div>
  );
};
