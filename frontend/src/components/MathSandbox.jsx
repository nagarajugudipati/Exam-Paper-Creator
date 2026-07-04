import React, { useState } from 'react';
import { MathField } from './MathField';
import { Copy, Check, Info, ArrowRight, CornerDownRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const MathSandbox = ({ onClose }) => {
  const { showToast } = useApp();
  const [value, setValue] = useState('x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}');
  const [evaluation, setEvaluation] = useState('');
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast('📋 Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEvaluate = () => {
    try {
      let clean = value
        .replace(/\\pi/g, Math.PI.toString())
        .replace(/e/g, Math.E.toString())
        .replace(/\\times/g, '*')
        .replace(/\\div/g, '/')
        .replace(/\\left\(/g, '(')
        .replace(/\\right\)/g, ')')
        .replace(/\\frac{([^}]+)}{([^}]+)}/g, '($1)/($2)')
        .replace(/\^2/g, '**2')
        .replace(/\^3/g, '**3');

      // Strip letters to prevent script execution
      const executionSafe = clean.replace(/[a-zA-Z]/g, '');
      const result = new Function(`return ${executionSafe}`)();
      
      if (typeof result === 'number' && !isNaN(result)) {
        setEvaluation(result.toString());
      } else {
        setEvaluation('Cannot compute expression');
      }
    } catch (e) {
      setEvaluation('Equation syntax not evaluable');
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15,23,42,0.4)',
        backdropFilter: 'blur(3px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '600px',
          padding: '24px',
          background: 'white',
          borderRadius: '16px',
          boxShadow: 'var(--shadow-xl)',
          border: '1px solid var(--border-color)',
          textAlign: 'left',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold' }}>🧮 Math Sandbox Playground</h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>
              Test formulas, copy LaTeX code, or evaluate calculations.
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            ✕
          </button>
        </div>

        {/* Math Field Editor */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>Equation Input</label>
          <MathField value={value} onChange={setValue} style={{ minHeight: '64px', fontSize: '18px' }} />
        </div>

        {/* Results Panels */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          
          {/* LaTeX code copy */}
          <div
            style={{
              background: 'var(--bg-light)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              position: 'relative'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                LaTeX Code
              </span>
              <button
                onClick={() => copyToClipboard(value)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '2px' }}
                title="Copy LaTeX"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              </button>
            </div>
            <code
              style={{
                fontSize: '11px',
                background: 'white',
                padding: '6px 8px',
                borderRadius: '4px',
                border: '1px solid var(--border-color)',
                fontFamily: 'monospace',
                overflowX: 'auto',
                whiteSpace: 'nowrap',
                display: 'block'
              }}
            >
              {value || '0'}
            </code>
          </div>

          {/* Arithmetic Evaluation */}
          <div
            style={{
              background: 'var(--bg-light)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '2px' }}>
                <Info className="w-3 h-3" /> Arithmetic value
              </span>
              {value && (
                <button
                  onClick={handleEvaluate}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    color: 'var(--primary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px'
                  }}
                >
                  Compute <CornerDownRight className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
            <div
              style={{
                fontSize: '11px',
                background: 'white',
                padding: '6px 8px',
                borderRadius: '4px',
                border: '1px solid var(--border-color)',
                fontWeight: 'bold',
                minHeight: '26px',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              {evaluation ? (
                <span className="text-emerald-500" style={{ fontFamily: 'monospace' }}>{evaluation}</span>
              ) : (
                <span style={{ color: 'var(--text-muted)', fontSize: '10px', fontWeight: 'normal' }}>Click Compute for evaluation</span>
              )}
            </div>
          </div>

        </div>

        <div style={{ display: 'flex', justifyContent: 'end', marginTop: '4px' }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              fontSize: '12px',
              border: 'none',
              borderRadius: '8px',
              background: 'var(--primary)',
              color: 'white',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Close Sandbox
          </button>
        </div>

      </div>
    </div>
  );
};
