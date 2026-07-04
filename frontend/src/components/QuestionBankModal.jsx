import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export const QuestionBankModal = ({ onClose }) => {
  const { papers, activePaper, syncActivePaper, showToast } = useApp();

  const otherPapers = papers.filter(p => p.id !== activePaper?.id);
  const [selectedSourceId, setSelectedSourceId] = useState(otherPapers[0]?.id || '');
  const [selectedDestSecId, setSelectedDestSecId] = useState(activePaper?.sections[0]?.id || '');
  const [checkedKeys, setCheckedKeys] = useState({}); // Stores key "secId:qId" -> boolean

  useEffect(() => {
    if (otherPapers.length > 0 && !selectedSourceId) {
      setSelectedSourceId(otherPapers[0].id);
    }
    if (activePaper?.sections.length > 0 && !selectedDestSecId) {
      setSelectedDestSecId(activePaper.sections[0].id);
    }
  }, [papers, activePaper]);

  const handleCheckboxChange = (secId, qId, val) => {
    const key = `${secId}:${qId}`;
    setCheckedKeys(prev => ({
      ...prev,
      [key]: val
    }));
  };

  const handleApply = () => {
    if (!activePaper || !selectedSourceId || !selectedDestSecId) {
      showToast('⚠️ Make sure sections and source paper are selected');
      return;
    }

    const sourcePaper = papers.find(p => p.id === selectedSourceId);
    if (!sourcePaper) return;

    const selectedKeys = Object.keys(checkedKeys).filter(k => !!checkedKeys[k]);
    if (selectedKeys.length === 0) {
      showToast('⚠️ Please select at least one question to reuse');
      return;
    }

    let importedQuestions = [];
    selectedKeys.forEach(key => {
      const [srcSecId, qId] = key.split(':');
      const srcSec = sourcePaper.sections.find(s => s.id === srcSecId);
      if (!srcSec) return;

      const q = srcSec.questions.find(item => item.id === qId);
      if (q) {
        // Deep copy question and assign fresh unique IDs
        const copy = JSON.parse(JSON.stringify(q));
        copy.id = 'q_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
        if (copy.options) {
          copy.options.forEach(o => {
            o.id = 'opt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
          });
        }
        importedQuestions.push(copy);
      }
    });

    const updatedSections = activePaper.sections.map(s => {
      if (s.id === selectedDestSecId) {
        return {
          ...s,
          questions: [...s.questions, ...importedQuestions]
        };
      }
      return s;
    });

    syncActivePaper({ ...activePaper, sections: updatedSections });
    showToast(`🔄 Successfully imported ${importedQuestions.length} question(s)!`);
    onClose();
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
          maxWidth: '560px',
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
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold' }}>🔄 Reuse Questions Panel</h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>
              Select questions from other papers to copy into your current sections.
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            ✕
          </button>
        </div>

        {/* Paper Selectors */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>Source Paper</label>
            <select
              value={selectedSourceId}
              onChange={(e) => {
                setSelectedSourceId(e.target.value);
                setCheckedKeys({});
              }}
              style={{ padding: '8px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '12.5px', background: 'var(--bg-light)' }}
            >
              {otherPapers.length === 0 ? (
                <option value="">(No other papers available)</option>
              ) : (
                otherPapers.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))
              )}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>Destination Section</label>
            <select
              value={selectedDestSecId}
              onChange={(e) => setSelectedDestSecId(e.target.value)}
              style={{ padding: '8px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '12.5px', background: 'var(--bg-light)' }}
            >
              {activePaper?.sections.length === 0 ? (
                <option value="">(Create a section first)</option>
              ) : (
                activePaper?.sections.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))
              )}
            </select>
          </div>
        </div>

        {/* Source Paper Questions checkboxes list */}
        <div
          style={{
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            padding: '12px',
            maxHeight: '180px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            background: 'var(--bg-light)'
          }}
        >
          {(() => {
            const srcPaper = papers.find(p => p.id === selectedSourceId);
            if (!srcPaper) {
              return (
                <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', padding: '12px' }}>
                  No source paper selected.
                </div>
              );
            }

            let questions = [];
            srcPaper.sections.forEach(sec => {
              sec.questions.forEach(q => {
                questions.push({ q, secId: sec.id });
              });
            });

            if (questions.length === 0) {
              return (
                <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', padding: '12px' }}>
                  This paper is empty.
                </div>
              );
            }

            return questions.map(({ q, secId }) => {
              const cleanText = q.text.replace(/<[^>]*>/g, '').trim() || `(Question Text - Empty)`;
              const key = `${secId}:${q.id}`;
              return (
                <label
                  key={q.id}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', cursor: 'pointer', userSelect: 'none' }}
                >
                  <input
                    type="checkbox"
                    checked={!!checkedKeys[key]}
                    onChange={(e) => handleCheckboxChange(secId, q.id, e.target.checked)}
                    style={{ marginTop: '3px' }}
                  />
                  <div>
                    <strong>Q.</strong> {cleanText}
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', marginTop: '1px' }}>
                      Type: {q.type} | Marks: {q.marks}
                    </span>
                  </div>
                </label>
              );
            });
          })()}
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', justifyContent: 'end', gap: '8px', marginTop: '4px' }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 14px',
              fontSize: '12px',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              background: 'none',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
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
            Apply Import
          </button>
        </div>

      </div>
    </div>
  );
};
