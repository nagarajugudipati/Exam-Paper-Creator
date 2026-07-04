import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { QuestionCard } from './QuestionCard';
import { Settings, ChevronDown, ChevronUp, Plus, Trash2, ArrowRight, Download, FileText, Database } from 'lucide-react';

export const EditorCore = ({ onOpenSandbox, onOpenQuestionBank }) => {
  const {
    activePaper,
    renamePaper,
    addSection,
    renameSection,
    deleteSection,
    addQuestion,
    syncActivePaper,
    autosaveStatus
  } = useApp();

  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(true);

  if (!activePaper) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '13px', flex: 1 }}>
        <h3>No active paper</h3>
        <p style={{ fontSize: '13px', marginTop: '8px' }}>Create a folder or paper in the tree on the left to start.</p>
      </div>
    );
  }

  const handleHeaderFieldChange = (field, val) => {
    const updatedPaper = {
      ...activePaper,
      header: {
        ...activePaper.header,
        [field]: val
      }
    };
    syncActivePaper(updatedPaper);
  };

  const handleInstructionsChange = (text) => {
    const lines = text.split('\n');
    handleHeaderFieldChange('instructions', lines);
  };

  return (
    <div className="editor-pane active" id="paneEditor" style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
      
      {/* Title Input & Export Row */}
      <div className="editor-paper-title-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <input
          type="text"
          value={activePaper.name || ''}
          onChange={(e) => renamePaper(activePaper.id, e.target.value)}
          className="paper-title-input"
          style={{
            fontSize: '18px',
            fontWeight: 'bold',
            border: 'none',
            borderBottom: '2px solid transparent',
            outline: 'none',
            flex: 1,
            marginRight: '16px'
          }}
          placeholder="Enter exam paper title..."
        />
        
        {/* Actions button bar */}
        <div className="paper-actions-toolbar" style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => addSection(activePaper.id)}
            className="toolbar-action-btn btn-primary-outline"
            style={{ fontSize: '12px', fontWeight: 'bold' }}
          >
            + Section
          </button>
          <button
            onClick={onOpenQuestionBank}
            className="toolbar-action-btn btn-primary-outline"
            style={{ fontSize: '12px', fontWeight: 'bold' }}
          >
            🔄 Reuse Qs
          </button>
          <button
            onClick={onOpenSandbox}
            className="toolbar-action-btn btn-primary-outline"
            style={{ fontSize: '12px', fontWeight: 'bold', background: 'var(--primary-light)', color: 'var(--primary)' }}
          >
            🧮 Sandbox
          </button>
        </div>
      </div>

      {/* General Settings collapsible card */}
      <div className="collapsible-card" style={{ border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden', background: 'white', marginBottom: '20px' }}>
        <div
          className="collapsible-header"
          onClick={() => setIsHeaderCollapsed(!isHeaderCollapsed)}
          style={{
            padding: '12px 16px',
            background: 'var(--bg-light)',
            fontWeight: 'bold',
            fontSize: '13px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            borderBottom: isHeaderCollapsed ? 'none' : '1px solid var(--border-color)'
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Settings className="w-4 h-4 text-indigo-500" />
            ⚙️ General Exam Header Settings
          </span>
          <span>{isHeaderCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}</span>
        </div>
        
        {!isHeaderCollapsed && (
          <div className="collapsible-body text-left" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            
            {/* School / College Name */}
            <div className="setting-group" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>School / College Name</label>
              <input
                type="text"
                value={activePaper.header.schoolName || ''}
                onChange={(e) => handleHeaderFieldChange('schoolName', e.target.value)}
                style={{ padding: '8px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '13px', outline: 'none' }}
              />
            </div>

            {/* Exam Name */}
            <div className="setting-group" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>Examination Title</label>
              <input
                type="text"
                value={activePaper.header.examName || ''}
                onChange={(e) => handleHeaderFieldChange('examName', e.target.value)}
                style={{ padding: '8px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '13px', outline: 'none' }}
              />
            </div>

            {/* Subject and grade */}
            <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="setting-group" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>Subject</label>
                <input
                  type="text"
                  value={activePaper.header.subject || ''}
                  onChange={(e) => handleHeaderFieldChange('subject', e.target.value)}
                  style={{ padding: '8px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '13px', outline: 'none' }}
                />
              </div>
              <div className="setting-group" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>Class / Grade</label>
                <input
                  type="text"
                  value={activePaper.header.grade || ''}
                  onChange={(e) => handleHeaderFieldChange('grade', e.target.value)}
                  style={{ padding: '8px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '13px', outline: 'none' }}
                />
              </div>
            </div>

            {/* Duration and Marks */}
            <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="setting-group" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>Time Allowed</label>
                <input
                  type="text"
                  value={activePaper.header.timeAllowed || ''}
                  onChange={(e) => handleHeaderFieldChange('timeAllowed', e.target.value)}
                  style={{ padding: '8px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '13px', outline: 'none' }}
                />
              </div>
              <div className="setting-group" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>Max Marks</label>
                <input
                  type="text"
                  value={activePaper.header.maxMarks || ''}
                  onChange={(e) => handleHeaderFieldChange('maxMarks', e.target.value)}
                  style={{ padding: '8px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '13px', outline: 'none' }}
                />
              </div>
            </div>

            {/* Toggles */}
            <div className="setting-group" style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', marginTop: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="checkbox"
                  id="cfgStudentDetails"
                  checked={!!activePaper.header.showStudentDetails}
                  onChange={(e) => handleHeaderFieldChange('showStudentDetails', e.target.checked)}
                />
                <label htmlFor="cfgStudentDetails" style={{ fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                  Show Student Name & Roll No Blanks
                </label>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="checkbox"
                  id="cfgShowMarks"
                  checked={activePaper.header.showMarks !== false}
                  onChange={(e) => handleHeaderFieldChange('showMarks', e.target.checked)}
                />
                <label htmlFor="cfgShowMarks" style={{ fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                  Show Marks in Question Paper
                </label>
              </div>
            </div>

            {/* Instructions */}
            <div className="setting-group" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>General Instructions (one per line)</label>
              <textarea
                rows={3}
                value={(activePaper.header.instructions || []).join('\n')}
                onChange={(e) => handleInstructionsChange(e.target.value)}
                style={{ padding: '8px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '13px', outline: 'none', resize: 'vertical' }}
              />
            </div>

          </div>
        )}
      </div>

      {/* Sections List */}
      <div id="editorSectionsList" style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {activePaper.sections.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', border: '2px dashed var(--border-color)', borderRadius: '12px', color: 'var(--text-muted)', fontSize: '13px' }}>
            No sections added yet. Click "+ Add Section" above to create exam segments.
          </div>
        ) : (
          activePaper.sections.map((sec) => (
            <div key={sec.id} className="editor-section-card" style={{ border: '1px solid var(--border-color)', borderRadius: '12px', background: 'white', overflow: 'hidden' }}>
              
              {/* Section Node Header */}
              <div className="editor-section-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 16px', background: 'var(--bg-light)', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                  <span className="section-drag-handle" style={{ cursor: 'grab', color: 'var(--text-muted)' }}>⋮⋮</span>
                  <span className="section-folder-icon">📂</span>
                  <input
                    type="text"
                    value={sec.name || ''}
                    onChange={(e) => renameSection(activePaper.id, sec.id, e.target.value)}
                    className="section-title-input"
                    style={{
                      fontSize: '14px',
                      fontWeight: 'bold',
                      background: 'none',
                      border: 'none',
                      outline: 'none',
                      width: '60%'
                    }}
                    placeholder="Enter section name..."
                  />
                  <span className="section-question-count" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    ({sec.questions ? sec.questions.length : 0} Q)
                  </span>
                </div>
                
                <div className="section-actions" style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => addQuestion(activePaper.id, sec.id, 'MCQ')}
                    className="section-add-q-btn"
                    style={{ fontSize: '11.5px', fontWeight: 'bold' }}
                  >
                    + Question
                  </button>
                  <button
                    onClick={() => deleteSection(activePaper.id, sec.id)}
                    className="section-del-btn"
                    style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                    title="Delete Section"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Section questions list */}
              <div className="editor-section-body" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {(!sec.questions || sec.questions.length === 0) ? (
                  <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '12px', border: '1px dashed var(--border-light)', borderRadius: '8px' }}>
                    Section is empty. Click "+ Question" above.
                  </div>
                ) : (
                  sec.questions.map((q, qIdx) => (
                    <QuestionCard
                      key={q.id}
                      question={q}
                      index={qIdx}
                      sectionId={sec.id}
                    />
                  ))
                )}
              </div>

            </div>
          ))
        )}
      </div>

      <button
        onClick={() => addSection(activePaper.id)}
        className="btn-add-section-dashed"
        style={{
          background: 'none',
          border: '2px dashed var(--border-color)',
          color: 'var(--text-muted)',
          padding: '12px',
          borderRadius: '8px',
          fontWeight: '650',
          width: '100%',
          cursor: 'pointer',
          marginTop: '16px',
          outline: 'none'
        }}
      >
        + Add New Paper Section
      </button>

    </div>
  );
};
