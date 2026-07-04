import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { SmartToolbar } from './components/SmartToolbar';
import { EditorCore } from './components/EditorCore';
import { LivePrintPreview } from './components/LivePrintPreview';
import { MathKeyboard } from './components/MathKeyboard';
import { MathSandbox } from './components/MathSandbox';
import { DrawingCanvas } from './components/DrawingCanvas';
import { QuestionBankModal } from './components/QuestionBankModal';
import { Palette, Sparkles, AlertCircle } from 'lucide-react';

import './styles/app.css';
import './styles/editor.css';
import './styles/preview.css';
import './styles/keyboard.css';
import './App.css';

const MainAppContent = () => {
  const {
    activePaper,
    viewMode,
    activeMathField,
    activeEditorElement,
    toastMsg,
    autosaveStatus,
    showToast,
    syncActivePaper
  } = useApp();

  const [isSandboxOpen, setIsSandboxOpen] = useState(false);
  const [isDrawingOpen, setIsDrawingOpen] = useState(false);
  const [isQuestionBankOpen, setIsQuestionBankOpen] = useState(false);

  // ─── Document Symbol / Node Insertions ───
  const handleInsertSymbol = (latex, unicode) => {
    if (activeMathField) {
      activeMathField.insert(latex, { focus: true });
      activeMathField.focus();
      
      // Dispatch input change event to parent contenteditable
      const editor = activeMathField.closest('.contenteditable-editor');
      if (editor) {
        editor.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } else if (activeEditorElement) {
      const sel = window.getSelection();
      if (sel.rangeCount) {
        const range = sel.getRangeAt(0);
        range.deleteContents();

        // Check if complex MathLive LaTeX equation is needed
        if (latex.includes('\\') || latex.includes('^') || latex.includes('_')) {
          const mf = document.createElement('math-field');
          mf.setAttribute('contenteditable', 'false');
          mf.classList.add('inline-math');
          mf.value = latex;

          range.insertNode(mf);
          range.setStartAfter(mf);
          range.setEndAfter(mf);

          setTimeout(() => {
            mf.focus();
          }, 100);
        } else {
          // Plain unicode characters
          const node = document.createTextNode(unicode || latex);
          range.insertNode(node);
          range.setStartAfter(node);
          range.setEndAfter(node);
        }

        sel.removeAllRanges();
        sel.addRange(range);
        
        // Dispatch input to notify React state changes
        activeEditorElement.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } else {
      showToast('⚠️ Click inside a text box or equation first');
    }
  };

  const handleInsertTable = () => {
    if (!activeEditorElement) {
      showToast('⚠️ Click inside a text box first');
      return;
    }
    const cols = parseInt(prompt('Enter number of columns:', '3')) || 3;
    const rows = parseInt(prompt('Enter number of rows:', '2')) || 2;

    let tableHtml = '<table style="border-collapse:collapse; width:100%; border:1px solid #94a3b8; margin:8px 0;"><tbody>';
    for (let r = 0; r < rows; r++) {
      tableHtml += '<tr>';
      for (let c = 0; c < cols; c++) {
        tableHtml += '<td style="border:1px solid #94a3b8; padding:6px; min-width:50px;">&nbsp;</td>';
      }
      tableHtml += '</tr>';
    }
    tableHtml += '</tbody></table>';

    const sel = window.getSelection();
    if (sel.rangeCount) {
      const range = sel.getRangeAt(0);
      range.deleteContents();

      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = tableHtml;
      const tableNode = tempDiv.firstChild;

      range.insertNode(tableNode);
      range.setStartAfter(tableNode);
      range.setEndAfter(tableNode);
      
      sel.removeAllRanges();
      sel.addRange(range);

      activeEditorElement.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const handleInsertTemplateBlock = (type) => {
    if (!activeEditorElement) {
      showToast('⚠️ Click inside a text box first');
      return;
    }

    let blockHtml = '';
    if (type === 'passage') {
      blockHtml = '<div style="border-left:3px solid var(--primary); padding-left:12px; margin:8px 0; font-style:italic;">Read the following passage and answer the questions:<br/>"..."</div>';
    } else if (type === 'timeline') {
      blockHtml = '<table style="border-collapse:collapse; width:100%; border:1px solid #ccc; font-size:12px;"><thead><tr style="background:#f1f5f9;"><th style="border:1px solid #ccc; padding:4px;">Year</th><th style="border:1px solid #ccc; padding:4px;">Historical Event Description</th></tr></thead><tbody><tr><td style="border:1px solid #ccc; padding:4px;">1914</td><td style="border:1px solid #ccc; padding:4px;">Outbreak of World War I</td></tr><tr><td style="border:1px solid #ccc; padding:4px;">1939</td><td style="border:1px solid #ccc; padding:4px;">Outbreak of World War II</td></tr></tbody></table>';
    } else if (type === 'options') {
      blockHtml = '<div style="margin:4px 0;">(A) Choice A &nbsp;&nbsp;&nbsp;&nbsp; (B) Choice B &nbsp;&nbsp;&nbsp;&nbsp; (C) Choice C &nbsp;&nbsp;&nbsp;&nbsp; (D) Choice D</div>';
    }

    const sel = window.getSelection();
    if (sel.rangeCount) {
      const range = sel.getRangeAt(0);
      range.deleteContents();

      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = blockHtml;
      const blockNode = tempDiv.firstChild;

      range.insertNode(blockNode);
      range.setStartAfter(blockNode);
      range.setEndAfter(blockNode);

      sel.removeAllRanges();
      sel.addRange(range);

      activeEditorElement.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const handleInsertDrawingImage = (base64Png) => {
    if (activeEditorElement) {
      const img = document.createElement('img');
      img.src = base64Png;
      img.style.maxHeight = '180px';
      img.style.display = 'block';
      img.style.margin = '8px 0';
      
      const sel = window.getSelection();
      if (sel.rangeCount) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(img);
        range.setStartAfter(img);
        range.setEndAfter(img);
        sel.removeAllRanges();
        sel.addRange(range);
        activeEditorElement.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } else {
      showToast('⚠️ Click inside a text box first to insert drawing');
    }
  };

  return (
    <div className="app-container">
      
      {/* Toast status alert overlay */}
      {toastMsg && (
        <div
          className="no-print"
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: '#0f172a',
            color: 'white',
            padding: '10px 18px',
            borderRadius: '8px',
            zIndex: 999,
            fontSize: '12px',
            fontWeight: 'bold',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          {toastMsg}
        </div>
      )}

      {/* Split view workspace layout */}
      {viewMode === 'edit' ? (
        <>
          <Sidebar />

          <div className="workspace-pane">
            
            {/* Top Workspace Bar (Autosave Status, Drawing Pad Launcher) */}
            <div className="no-print" style={{ height: '48px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 24px', background: 'white' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>
                <span>Autosave:</span>
                <span
                  style={{
                    color: autosaveStatus === 'Saved' ? '#10b981' : '#64748b',
                    transition: 'color 0.2s ease'
                  }}
                >
                  {autosaveStatus}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setIsDrawingOpen(true)}
                  className="toolbar-action-btn btn-primary-outline"
                  style={{
                    padding: '4px 10px',
                    fontSize: '11.5px',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Palette className="w-3.5 h-3.5" /> Diagram Pad
                </button>
              </div>
            </div>

            {/* Main Area */}
            <div className="workspace-scroll-area">
              <SmartToolbar
                onInsertSymbol={handleInsertSymbol}
                onInsertTable={handleInsertTable}
                onInsertTemplateBlock={handleInsertTemplateBlock}
              />
              <EditorCore
                onOpenSandbox={() => setIsSandboxOpen(true)}
                onOpenQuestionBank={() => setIsQuestionBankOpen(true)}
              />
            </div>
          </div>
        </>
      ) : (
        <LivePrintPreview />
      )}

      {/* Keyboard panel anchored at bottom */}
      <MathKeyboard onInsertSymbol={handleInsertSymbol} />

      {/* Modal Overlays */}
      {isSandboxOpen && <MathSandbox onClose={() => setIsSandboxOpen(false)} />}
      
      {isDrawingOpen && (
        <DrawingCanvas
          onInsertImage={handleInsertDrawingImage}
          onClose={() => setIsDrawingOpen(false)}
        />
      )}

      {isQuestionBankOpen && (
        <QuestionBankModal onClose={() => setIsQuestionBankOpen(false)} />
      )}

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
