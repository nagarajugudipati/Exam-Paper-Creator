import React from 'react';
import { useApp } from '../context/AppContext';
import { exportDOCX, exportJSON, exportCSV } from '../utils/exportUtils';
import { Printer, FileText, Download, Upload, ArrowLeft } from 'lucide-react';

export const LivePrintPreview = () => {
  const { activePaper, setViewMode, papers, syncActivePaper, showToast } = useApp();

  if (!activePaper) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleImportJSON = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          if (data && data.sections) {
            // Import paper template
            data.id = 'paper_' + Date.now();
            syncActivePaper(data);
            showToast('📂 Paper template imported');
          } else {
            showToast('⚠️ Invalid JSON paper layout');
          }
        } catch (err) {
          showToast('⚠️ Error parsing file: ' + err.message);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const h = activePaper.header;
  const labels = ['A', 'B', 'C', 'D', 'E', 'F'];

  return (
    <div className="preview-pane active" id="panePreview" style={{ width: '100%', padding: '24px', overflowY: 'auto' }}>
      
      {/* Control bar for printing/exports - Hidden during actual print */}
      <div className="preview-control-bar no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', background: 'var(--bg-card)', padding: '12px 18px', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
        <button
          onClick={() => setViewMode('edit')}
          className="toolbar-action-btn btn-primary-outline"
          style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 'bold' }}
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Editor
        </button>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={handlePrint}
            className="toolbar-action-btn"
            style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--primary)', color: 'white', border: 'none', fontSize: '12px', fontWeight: 'bold' }}
          >
            <Printer className="w-3.5 h-3.5" /> Print / Save PDF
          </button>
          
          <button
            onClick={() => exportDOCX(activePaper)}
            className="toolbar-action-btn btn-primary-outline"
            style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 'bold' }}
          >
            <FileText className="w-3.5 h-3.5" /> Word Export
          </button>

          <button
            onClick={() => exportJSON(activePaper)}
            className="toolbar-action-btn btn-primary-outline"
            style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 'bold' }}
          >
            <Download className="w-3.5 h-3.5" /> JSON Export
          </button>

          <button
            onClick={() => exportCSV(activePaper)}
            className="toolbar-action-btn btn-primary-outline"
            style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 'bold' }}
          >
            📊 CSV Export
          </button>

          <button
            onClick={handleImportJSON}
            className="toolbar-action-btn btn-primary-outline"
            style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 'bold' }}
          >
            <Upload className="w-3.5 h-3.5" /> Import Template
          </button>
        </div>
      </div>

      {/* The Printable A4 Page Container */}
      <div
        className="a4-print-page"
        style={{
          width: '210mm',
          minHeight: '297mm',
          padding: '20mm',
          margin: '0 auto',
          background: 'white',
          boxShadow: 'var(--shadow-lg)',
          border: '1.5px solid var(--border-color)',
          fontFamily: "'Times New Roman', serif",
          boxSizing: 'border-box',
          color: '#000',
          textAlign: 'left'
        }}
      >
        {/* Paper header blocks */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '4px' }}>
            {h.schoolName || 'Public Examination High School'}
          </div>
          <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
            {h.examName || 'Summative Examination - I 2026'}
          </div>
        </div>

        {/* Paper details metadata */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            fontSize: '13px',
            borderTop: '1.5px solid #000',
            borderBottom: '1.5px solid #000',
            padding: '6px 0',
            marginBottom: '16px',
            gap: '6px 16px'
          }}
        >
          <div><strong>Grade/Class:</strong> {h.grade || 'Class IX'}</div>
          <div><strong>Subject:</strong> {h.subject || 'Mathematics'}</div>
          <div><strong>Time Allowed:</strong> {h.timeAllowed || '2 Hours'}</div>
          <div><strong>Maximum Marks:</strong> {h.maxMarks || '50'}</div>
        </div>

        {/* Student name / roll blank block */}
        {h.showStudentDetails && (
          <div
            style={{
              border: '1px solid #000',
              padding: '10px',
              fontSize: '12.5px',
              marginBottom: '16px',
              display: 'grid',
              gridTemplateColumns: '2fr 1fr',
              gap: '8px 16px'
            }}
          >
            <div><strong>Student Name:</strong> ____________________________________</div>
            <div><strong>Roll No:</strong> ______________</div>
          </div>
        )}

        {/* Instructions block */}
        {h.instructions && h.instructions.length > 0 && (
          <div style={{ fontSize: '12px', marginBottom: '20px', lineHeight: '1.5' }}>
            <strong>General Instructions:</strong>
            <ol style={{ paddingLeft: '20px', margin: '4px 0 0 0' }}>
              {h.instructions.map((ins, idx) => (
                <li key={idx} style={{ marginBottom: '2px' }}>{ins}</li>
              ))}
            </ol>
          </div>
        )}

        {/* Sections mapping */}
        {activePaper.sections.map((sec, sIdx) => (
          <div key={sec.id} style={{ marginBottom: '24px', pageBreakInside: 'avoid' }}>
            
            {/* Section Banner Header */}
            <div
              style={{
                fontSize: '13px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                borderBottom: '1.5px solid #000',
                margin: '18px 0 12px 0',
                paddingBottom: '2px'
              }}
            >
              {sec.name}
            </div>

            {/* Questions mapping */}
            {(!sec.questions || sec.questions.length === 0) ? (
              <div style={{ fontSize: '12px', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                No questions added to this section.
              </div>
            ) : (
              sec.questions.map((q, qIdx) => (
                <div
                  key={q.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '14px',
                    pageBreakInside: 'avoid'
                  }}
                >
                  <div style={{ flexGrow: 1, paddingRight: '32px', fontSize: '13px' }}>
                    
                    {/* Render Math fields statically during preview */}
                    <span style={{ fontWeight: 'bold', marginRight: '6px' }}>{qIdx + 1}.</span>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: q.text
                      }}
                      style={{ lineHeight: '1.6' }}
                    />

                    {q.image && (
                      <div style={{ marginTop: '8px' }}>
                        <img
                          src={q.image}
                          alt="Question graphic"
                          style={{ maxHeight: '160px', display: 'block', borderRadius: '4px' }}
                        />
                      </div>
                    )}

                    {/* MCQ Options grid */}
                    {(q.type === 'MCQ' || q.type === 'True/False') && q.options && (
                      <div
                        className={`ex-opts ${q.layout || 'row'}`}
                        style={{
                          display: 'grid',
                          gap: '4px 16px',
                          marginTop: '6px',
                          paddingLeft: '18px',
                          gridTemplateColumns: q.layout === 'row' ? '1fr 1fr 1fr 1fr' : q.layout === 'grid2' ? '1fr 1fr' : '1fr'
                        }}
                      >
                        {q.options.map((opt, oIdx) => (
                          <div key={opt.id} style={{ fontSize: '12px' }}>
                            <strong>({labels[oIdx] || oIdx})</strong>{' '}
                            <span dangerouslySetInnerHTML={{ __html: opt.text }} />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Matching matrix layout */}
                    {q.type === 'Match' && q.matches && (
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '6px 32px',
                          marginTop: '6px',
                          paddingLeft: '18px'
                        }}
                      >
                        {q.matches.map((pair, mIdx) => (
                          <div
                            key={pair.id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: '12px'
                            }}
                          >
                            <div dangerouslySetInnerHTML={{ __html: `(${mIdx + 1}) ${pair.leftText}` }} />
                            <div dangerouslySetInnerHTML={{ __html: `( ${String.fromCharCode(97 + mIdx)} ) ${pair.rightText}` }} style={{ textAlign: 'right' }} />
                          </div>
                        ))}
                      </div>
                    )}

                  </div>

                  {/* Marks indicator */}
                  {h.showMarks !== false && (
                    <div style={{ fontWeight: 'bold', fontSize: '12px', whiteSpace: 'nowrap' }}>
                      [{q.marks}M]
                    </div>
                  )}

                </div>
              ))
            )}

          </div>
        ))}
      </div>

    </div>
  );
};
