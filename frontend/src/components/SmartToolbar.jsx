import React, { useState } from 'react';
import { Bold, Italic, Underline, List, ListOrdered, Table, Image, AlignLeft, AlignCenter, AlignRight, Search, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SmartToolbar = ({ onInsertSymbol, onInsertTable, onInsertTemplateBlock }) => {
  const [activeTab, setActiveTab] = useState('text');
  const { activeMathField, activeEditorElement, showToast } = useApp();

  const mathTemplates = [
    { label: 'Fraction', latex: '\\frac{#?}{#?}', display: '¹/₂' },
    { label: 'Sq. Root', latex: '\\sqrt{#?}', display: '√x' },
    { label: 'Power', latex: '{#?}^{#?}', display: 'xⁿ' },
    { label: 'Subscript', latex: '{#?}_{#?}', display: 'xₙ' },
    { label: 'Sum (Σ)', latex: '\\sum_{#?}^{#?}', display: 'Σ' },
    { label: 'Integral', latex: '\\int_{#?}^{#?}', display: '∫' },
    { label: 'Limit', latex: '\\lim_{#? \\to #?}', display: 'lim' },
    { label: 'sin', latex: '\\sin(#?)', display: 'sin' },
    { label: 'cos', latex: '\\cos(#?)', display: 'cos' }
  ];

  const scienceTemplates = [
    { label: '→', latex: '\\rightarrow', display: '→' },
    { label: '⇌', latex: '\\rightleftharpoons', display: '⇌' },
    { label: 'H2O', latex: '\\text{H}_2\\text{O}', display: 'H₂O' },
    { label: 'CO2', latex: '\\text{CO}_2', display: 'CO₂' },
    { label: 'Charge (+)', latex: '{#?}^+', display: 'X⁺' },
    { label: 'Ohm', latex: '\\Omega', display: 'Ω' },
    { label: 'Delta (Δ)', latex: '\\Delta', display: 'Δ' }
  ];

  const handleTextFormat = (command, value = null) => {
    // Check if standard text editor element is active
    if (!activeEditorElement) {
      showToast('⚠️ Click inside a text box first');
      return;
    }

    // Apply format using document execCommand (approximate fallback matching legacy text formatting)
    activeEditorElement.focus();
    document.execCommand(command, false, value);
    // Dispatch input to trigger autosave sync
    activeEditorElement.dispatchEvent(new Event('input', { bubbles: true }));
  };

  const handleSymbolClick = (latex) => {
    onInsertSymbol(latex);
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden no-print" style={{ marginBottom: '16px' }}>
      
      {/* Category Selection Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-1.5 gap-1 select-none">
        {[
          { id: 'text', label: '✍️ Formatting' },
          { id: 'math', label: '🧮 Math Templates' },
          { id: 'science', label: '🧪 Science Symbols' },
          { id: 'templates', label: '📋 Layout Blocks' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 bg-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Toolbar Options panels */}
      <div className="p-3 bg-white dark:bg-slate-900 min-h-[56px] flex items-center justify-start overflow-x-auto gap-2">
        
        {/* TEXT PANEL */}
        {activeTab === 'text' && (
          <div className="flex items-center gap-1.5 w-full min-w-max">
            <button
              onClick={() => handleTextFormat('bold')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg text-slate-700 bg-transparent border-0 cursor-pointer"
              title="Bold"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleTextFormat('italic')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-855 rounded-lg text-slate-700 bg-transparent border-0 cursor-pointer"
              title="Italic"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleTextFormat('underline')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-855 rounded-lg text-slate-700 bg-transparent border-0 cursor-pointer"
              title="Underline"
            >
              <Underline className="w-4 h-4" />
            </button>

            <div style={{ width: '1px', height: '16px', background: 'var(--border-color)', margin: '0 8px' }} />

            <button
              onClick={() => handleTextFormat('justifyLeft')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-855 rounded-lg text-slate-700 bg-transparent border-0 cursor-pointer"
              title="Align Left"
            >
              <AlignLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleTextFormat('justifyCenter')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-855 rounded-lg text-slate-700 bg-transparent border-0 cursor-pointer"
              title="Align Center"
            >
              <AlignCenter className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleTextFormat('justifyRight')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-855 rounded-lg text-slate-700 bg-transparent border-0 cursor-pointer"
              title="Align Right"
            >
              <AlignRight className="w-4 h-4" />
            </button>

            <div style={{ width: '1px', height: '16px', background: 'var(--border-color)', margin: '0 8px' }} />

            <button
              onClick={() => handleTextFormat('insertUnorderedList')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-855 rounded-lg text-slate-700 bg-transparent border-0 cursor-pointer"
              title="Bullet List"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleTextFormat('insertOrderedList')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-855 rounded-lg text-slate-700 bg-transparent border-0 cursor-pointer"
              title="Numbered List"
            >
              <ListOrdered className="w-4 h-4" />
            </button>

            <div style={{ width: '1px', height: '16px', background: 'var(--border-color)', margin: '0 8px' }} />

            <button
              onClick={onInsertTable}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-855 rounded-lg text-indigo-650 bg-transparent border-0 cursor-pointer flex items-center gap-1 text-xs font-bold"
              title="Create Table Matrix"
            >
              <Table className="w-4 h-4" />
              Table
            </button>
          </div>
        )}

        {/* MATH TEMPLATES PANEL */}
        {activeTab === 'math' && (
          <div className="flex items-center gap-2 w-full min-w-max">
            {mathTemplates.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleSymbolClick(item.latex)}
                className="flex flex-col items-center justify-center px-3 py-1 rounded bg-slate-50 border border-slate-200/50 hover:bg-indigo-50 hover:border-indigo-300 dark:bg-slate-850 dark:border-slate-800 text-center cursor-pointer transition-all"
                style={{ minWidth: '48px' }}
              >
                <span className="text-xs font-bold text-indigo-600 font-serif" style={{ fontSize: '13px' }}>{item.display}</span>
                <span className="text-[9px] text-slate-400 font-semibold">{item.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* SCIENCE SYMBOLS PANEL */}
        {activeTab === 'science' && (
          <div className="flex items-center gap-2 w-full min-w-max">
            {scienceTemplates.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleSymbolClick(item.latex)}
                className="flex flex-col items-center justify-center px-3 py-1 rounded bg-slate-50 border border-slate-200/50 hover:bg-indigo-50 hover:border-indigo-300 dark:bg-slate-850 dark:border-slate-800 text-center cursor-pointer transition-all"
                style={{ minWidth: '48px' }}
              >
                <span className="text-xs font-bold text-indigo-650 font-serif" style={{ fontSize: '13px' }}>{item.display}</span>
                <span className="text-[9px] text-slate-400 font-semibold">{item.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* LAYOUT BLOCKS PANEL */}
        {activeTab === 'templates' && (
          <div className="flex items-center gap-3 w-full min-w-max text-[11px] font-bold">
            <button
              onClick={() => onInsertTemplateBlock('passage')}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
            >
              📖 Reading Passage block
            </button>
            <button
              onClick={() => onInsertTemplateBlock('timeline')}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
            >
              ⏳ History Timeline Table
            </button>
            <button
              onClick={() => onInsertTemplateBlock('options')}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
            >
              🗳️ MCQ Option Fields (A, B, C, D)
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
