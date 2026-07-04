import React, { useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Trash2, Copy, Image as ImageIcon } from 'lucide-react';

export const QuestionCard = ({ question, index, sectionId }) => {
  const {
    activePaper,
    updateQuestion,
    deleteQuestion,
    duplicatePaper, // Wait, duplicate question or duplicate paper? Let's check how we handle duplicate question.
    syncActivePaper,
    setActiveEditorElement,
    setActiveMathField
  } = useApp();

  const cardRef = useRef(null);

  const handleTypeChange = (val) => {
    const updates = {
      type: val,
      options: val === 'MCQ' || val === 'True/False' ? [
        { id: 'opt_1_' + Date.now(), text: 'Option A', isCorrect: false },
        { id: 'opt_2_' + Date.now(), text: 'Option B', isCorrect: false },
        { id: 'opt_3_' + Date.now(), text: 'Option C', isCorrect: false },
        { id: 'opt_4_' + Date.now(), text: 'Option D', isCorrect: false }
      ] : [],
      matches: val === 'Match' ? [
        { id: 'm1_' + Date.now(), leftText: 'Column A Item 1', rightText: 'Column B Match 1' },
        { id: 'm2_' + Date.now(), leftText: 'Column A Item 2', rightText: 'Column B Match 2' }
      ] : []
    };
    updateQuestion(activePaper.id, sectionId, question.id, updates);
  };

  const handleDuplicate = () => {
    const section = activePaper.sections.find(s => s.id === sectionId);
    if (!section) return;

    const copy = JSON.parse(JSON.stringify(question));
    copy.id = 'q_' + Date.now();
    
    const updatedSections = activePaper.sections.map(s => {
      if (s.id === sectionId) {
        return { ...s, questions: [...s.questions, copy] };
      }
      return s;
    });

    syncActivePaper({ ...activePaper, sections: updatedSections });
  };

  const handlePasteImage = (e) => {
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (let index in items) {
      const item = items[index];
      if (item.kind === 'file') {
        const blob = item.getAsFile();
        const reader = new FileReader();
        reader.onload = (event) => {
          updateQuestion(activePaper.id, sectionId, question.id, { image: event.target.result });
        };
        reader.readAsDataURL(blob);
      }
    }
  };

  const triggerImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          updateQuestion(activePaper.id, sectionId, question.id, { image: event.target.result });
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  // MCQ handlers
  const handleUpdateOption = (oIdx, text) => {
    const nextOpts = [...question.options];
    nextOpts[oIdx] = { ...nextOpts[oIdx], text };
    updateQuestion(activePaper.id, sectionId, question.id, { options: nextOpts });
  };

  const handleOptionCorrectness = (oIdx) => {
    const nextOpts = question.options.map((opt, i) => ({
      ...opt,
      isCorrect: i === oIdx
    }));
    updateQuestion(activePaper.id, sectionId, question.id, { options: nextOpts });
  };

  const handleDeleteOption = (oIdx) => {
    if (question.options.length <= 2) return;
    const nextOpts = question.options.filter((_, i) => i !== oIdx);
    updateQuestion(activePaper.id, sectionId, question.id, { options: nextOpts });
  };

  const handleAddOption = () => {
    const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
    const nextLabel = labels[question.options.length] || 'Option';
    const nextOpts = [...question.options, { id: 'opt_' + Date.now(), text: `Option ${nextLabel}`, isCorrect: false }];
    updateQuestion(activePaper.id, sectionId, question.id, { options: nextOpts });
  };

  // Match Pair handlers
  const handleUpdateMatch = (mIdx, field, text) => {
    const nextPairs = [...question.matches];
    nextPairs[mIdx] = { ...nextPairs[mIdx], [field]: text };
    updateQuestion(activePaper.id, sectionId, question.id, { matches: nextPairs });
  };

  const handleAddMatchPair = () => {
    const nextPairs = [...question.matches, { id: 'm_' + Date.now(), leftText: '', rightText: '' }];
    updateQuestion(activePaper.id, sectionId, question.id, { matches: nextPairs });
  };

  const handleDeleteMatchPair = (mIdx) => {
    if (question.matches.length <= 1) return;
    const nextPairs = question.matches.filter((_, i) => i !== mIdx);
    updateQuestion(activePaper.id, sectionId, question.id, { matches: nextPairs });
  };

  // Clean raw HTML paste checks inside editor
  const handleEditorFocus = (e) => {
    setActiveEditorElement(e.target);
    setActiveMathField(null);
  };

  return (
    <div className="editor-q-card" ref={cardRef}>
      
      {/* Question Card Header controls */}
      <div className="editor-q-header">
        <div className="q-meta-inputs">
          <span className="q-drag-handle">⋮⋮</span>
          <select
            value={question.type}
            onChange={(e) => handleTypeChange(e.target.value)}
          >
            {['MCQ', 'True/False', 'Fill in the Blank', 'Match', 'Short Answer', 'Long Answer'].map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <input
            type="number"
            value={question.marks}
            style={{ width: '48px' }}
            onChange={(e) => updateQuestion(activePaper.id, sectionId, question.id, { marks: parseInt(e.target.value) || 1 })}
            min="0"
          />
          <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>Marks</span>
          <select
            value={question.difficulty}
            onChange={(e) => updateQuestion(activePaper.id, sectionId, question.id, { difficulty: e.target.value })}
          >
            {['Easy', 'Medium', 'Hard'].map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div className="editor-q-actions">
          <button className="icon-action-btn" onClick={handleDuplicate} title="Duplicate Question">
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button className="icon-action-btn btn-danger-hover" onClick={() => deleteQuestion(activePaper.id, sectionId, question.id)} title="Remove Question">
            ✕
          </button>
        </div>
      </div>

      {/* Question Card Body */}
      <div className="editor-q-body-row">
        <div className="q-number-col">{index + 1}.</div>
        <div className="q-editor-col text-left">
          
          {/* Main Question Rich Area */}
          <div
            className="contenteditable-editor q-text-editor"
            contentEditable={true}
            suppressContentEditableWarning={true}
            onFocus={handleEditorFocus}
            onInput={(e) => updateQuestion(activePaper.id, sectionId, question.id, { text: e.target.innerHTML })}
            onPaste={handlePasteImage}
            dangerouslySetInnerHTML={{ __html: question.text || '' }}
            style={{
              outline: 'none',
              minHeight: '48px',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '10px',
              background: 'var(--bg-light)',
              color: 'var(--text-main)',
              fontSize: '13px',
              fontWeight: '550',
              lineHeight: '1.6'
            }}
          />

          <button
            onClick={triggerImageUpload}
            className="paste-image-hint-btn"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              fontSize: '11px',
              fontWeight: 'bold',
              cursor: 'pointer',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <ImageIcon className="w-3.5 h-3.5" /> Insert image
          </button>

          {/* Attached image preview */}
          {question.image && (
            <div className="q-image-editor-section" style={{ marginTop: '8px' }}>
              <div className="q-image-preview-block" style={{ position: 'relative', display: 'inline-block' }}>
                <img
                  src={question.image}
                  alt="Question graphic"
                  style={{ maxHeight: '160px', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                />
                <button
                  onClick={() => updateQuestion(activePaper.id, sectionId, question.id, { image: '' })}
                  style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-6px',
                    background: 'var(--danger)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '18px',
                    height: '18px',
                    cursor: 'pointer',
                    fontSize: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* MCQ sub-options editor */}
          {(question.type === 'MCQ' || question.type === 'True/False') && question.options && (
            <div className={`options-list-editor ${question.layout || 'row'}`} style={{ marginTop: '12px' }}>
              {question.options.map((opt, oIdx) => {
                const label = String.fromCharCode(65 + oIdx);
                return (
                  <div key={opt.id} className="option-editor-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '6px 0' }}>
                    <span className="opt-drag-handle">⋮⋮</span>
                    <span className="option-label-indicator" style={{ fontSize: '11px', fontWeight: 'bold' }}>{label}.</span>
                    
                    <div
                      className="contenteditable-editor"
                      contentEditable={true}
                      suppressContentEditableWarning={true}
                      onFocus={handleEditorFocus}
                      onInput={(e) => handleUpdateOption(oIdx, e.target.innerHTML)}
                      dangerouslySetInnerHTML={{ __html: opt.text || '' }}
                      style={{
                        flex: 1,
                        outline: 'none',
                        border: '1px solid var(--border-color)',
                        borderRadius: '6px',
                        padding: '6px 10px',
                        background: 'white',
                        fontSize: '12px',
                        fontWeight: '500'
                      }}
                    />

                    <input
                      type="radio"
                      name={`correct_radio_${question.id}`}
                      checked={!!opt.isCorrect}
                      onChange={() => handleOptionCorrectness(oIdx)}
                      title="Mark correct answer"
                    />

                    {question.type === 'MCQ' && (
                      <button
                        className="btn-opt-del"
                        onClick={() => handleDeleteOption(oIdx)}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}

              {question.type === 'MCQ' && (
                <div className="options-editor-footer-row" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
                  <button className="opt-add-btn" onClick={handleAddOption}>+ Add Option Choice</button>
                  
                  {/* Option Layout selectors */}
                  <div className="layout-toggle-radios" style={{ display: 'flex', gap: '8px', fontSize: '11px', fontWeight: '600' }}>
                    {[
                      { label: '1×4 Row', val: 'row' },
                      { label: '2×2 Grid', val: 'grid2' },
                      { label: '4×1 Column', val: 'column' }
                    ].map(lay => (
                      <label key={lay.val} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '2px' }}>
                        <input
                          type="radio"
                          name={`layout_radio_${question.id}`}
                          value={lay.val}
                          checked={question.layout === lay.val}
                          onChange={() => updateQuestion(activePaper.id, sectionId, question.id, { layout: lay.val })}
                        />
                        {lay.label}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Column Match sub-editor */}
          {question.type === 'Match' && question.matches && (
            <div className="match-list-editor" style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {question.matches.map((pair, mIdx) => (
                <div key={pair.id} className="match-pair-row" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 'bold', minWidth: '14px' }}>{mIdx + 1}.</span>
                  
                  {/* Left Column Item */}
                  <div
                    className="contenteditable-editor"
                    contentEditable={true}
                    suppressContentEditableWarning={true}
                    onFocus={handleEditorFocus}
                    onInput={(e) => handleUpdateMatch(mIdx, 'leftText', e.target.innerHTML)}
                    dangerouslySetInnerHTML={{ __html: pair.leftText || '' }}
                    style={{
                      flex: 1,
                      outline: 'none',
                      border: '1px solid var(--border-color)',
                      borderRadius: '6px',
                      padding: '6px 10px',
                      background: 'white',
                      fontSize: '12px'
                    }}
                  />
                  
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>matches</span>
                  
                  {/* Right Column Matching Key */}
                  <div
                    className="contenteditable-editor"
                    contentEditable={true}
                    suppressContentEditableWarning={true}
                    onFocus={handleEditorFocus}
                    onInput={(e) => handleUpdateMatch(mIdx, 'rightText', e.target.innerHTML)}
                    dangerouslySetInnerHTML={{ __html: pair.rightText || '' }}
                    style={{
                      flex: 1,
                      outline: 'none',
                      border: '1px solid var(--border-color)',
                      borderRadius: '6px',
                      padding: '6px 10px',
                      background: 'white',
                      fontSize: '12px'
                    }}
                  />

                  <button
                    className="btn-opt-del"
                    onClick={() => handleDeleteMatchPair(mIdx)}
                    style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                  >
                    ✕
                  </button>
                </div>
              ))}

              <div style={{ marginTop: '6px' }}>
                <button className="opt-add-btn" onClick={handleAddMatchPair}>+ Add Matching Pair</button>
              </div>
            </div>
          )}

          {/* Short / Long / Blank simple answer rubrics */}
          {(question.type === 'Short Answer' || question.type === 'Long Answer' || question.type === 'Fill in the Blank') && (
            <div style={{ marginTop: '12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Answer Rubric Key:</span>
              <input
                type="text"
                placeholder="Enter sample correct answer rubric guide..."
                value={question.answer || ''}
                onChange={(e) => updateQuestion(activePaper.id, sectionId, question.id, { answer: e.target.value })}
                style={{
                  width: '100%',
                  padding: '6px 10px',
                  fontSize: '12px',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  outline: 'none',
                  background: 'white'
                }}
              />
            </div>
          )}

        </div>
      </div>

    </div>
  );
};
