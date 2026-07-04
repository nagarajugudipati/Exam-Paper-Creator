// src/utils/exportUtils.js

const escHtml = (str) => {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

export const getCleanHTMLText = (html) => {
  if (!html) return '';
  const div = document.createElement('div');
  div.innerHTML = html;
  
  // Convert custom math-fields to LaTeX format for Word/printing compatibility
  div.querySelectorAll('math-field').forEach(mf => {
    const val = mf.getAttribute('value') || mf.value || '';
    mf.outerHTML = ` \\(${val}\\) `;
  });
  return div.innerHTML;
};

export const exportDOCX = (paper) => {
  if (!paper) return;
  const h = paper.header;
  const labels = ['A', 'B', 'C', 'D', 'E', 'F'];

  let html = `
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${escHtml(paper.name)}</title>
      <style>
        body { font-family: 'Times New Roman', serif; padding: 40px; color: #000; line-height: 1.5; }
        .ex-header { text-align: center; margin-bottom: 20px; }
        .ex-school { font-size: 20px; font-weight: bold; text-transform: uppercase; margin-bottom: 4px; }
        .ex-title { font-size: 15px; font-weight: bold; margin-bottom: 12px; }
        .ex-meta { display: grid; grid-template-columns: 1fr 1fr; font-size: 12px; border-top: 1px solid #000; border-bottom: 1px solid #000; padding: 6px 0; margin-bottom: 16px; gap: 4px; }
        .ex-student { border: 1px solid #000; padding: 10px; font-size: 12px; margin-bottom: 16px; display: grid; grid-template-columns: 2fr 1fr; gap: 8px 16px; }
        .ex-instr { font-size: 11px; margin-bottom: 20px; }
        .ex-instr ol { padding-left: 20px; }
        .ex-sec { font-size: 14px; font-weight: bold; text-transform: uppercase; border-bottom: 1.5px solid #000; margin: 20px 0 10px; padding-bottom: 2px; }
        .ex-q-row { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; }
        .ex-q-body { flex-grow: 1; padding-right: 24px; font-size: 12px; }
        .ex-q-marks { font-weight: bold; font-size: 11px; }
        .ex-opts { display: grid; gap: 4px 16px; margin-top: 6px; padding-left: 18px; }
        .ex-opts.row { grid-template-columns: 1fr 1fr 1fr 1fr; }
        .ex-opts.grid2 { grid-template-columns: 1fr 1fr; }
        .ex-opts.column { grid-template-columns: 1fr; }
        .ex-opt { font-size: 11px; }
        .ex-match-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 32px; margin-top: 6px; padding-left: 18px; }
        .ex-match-row { display: flex; justify-content: space-between; font-size: 11px; }
      </style>
    </head>
    <body>
      <div class="ex-header">
        <div class="ex-school">${escHtml(h.schoolName)}</div>
        <div class="ex-title">${escHtml(h.examName)}</div>
      </div>
      <div class="ex-meta">
        <div><strong>Grade/Class:</strong> ${escHtml(h.grade)}</div>
        <div><strong>Subject:</strong> ${escHtml(h.subject)}</div>
        <div><strong>Time Allowed:</strong> ${escHtml(h.timeAllowed)}</div>
        <div><strong>Maximum Marks:</strong> ${escHtml(h.maxMarks)}</div>
      </div>
  `;

  if (h.showStudentDetails) {
    html += `
      <div class="ex-student">
        <div><strong>Student Name:</strong> ____________________________________</div>
        <div><strong>Roll No:</strong> ______________</div>
      </div>
    `;
  }

  if (h.instructions && h.instructions.length > 0) {
    html += `
      <div class="ex-instr">
        <strong>General Instructions:</strong>
        <ol>
          ${h.instructions.map(ins => `<li>${escHtml(ins)}</li>`).join('')}
        </ol>
      </div>
    `;
  }

  paper.sections.forEach(sec => {
    html += `<div class="ex-sec">${escHtml(sec.name)}</div>`;
    sec.questions.forEach((q, qIdx) => {
      html += `
        <div class="ex-q-row">
          <div class="ex-q-body">
            <strong>${qIdx + 1}.</strong> ${getCleanHTMLText(q.text)}
      `;

      if (q.image) {
        html += `<div style="margin-top:8px;"><img src="${q.image}" style="max-height:160px; display:block;" /></div>`;
      }

      if (q.type === 'MCQ' || q.type === 'True/False') {
        const layoutClass = q.layout || 'row';
        html += `<div class="ex-opts ${layoutClass}">`;
        q.options.forEach((opt, oIdx) => {
          html += `
            <div class="ex-opt">
              <strong>(${labels[oIdx] || oIdx})</strong> ${getCleanHTMLText(opt.text)}
            </div>
          `;
        });
        html += `</div>`;
      } else if (q.type === 'Match') {
        html += `<div class="ex-match-grid">`;
        q.matches.forEach((pair, mIdx) => {
          html += `
            <div class="ex-match-row">
              <div>(${mIdx + 1}) ${getCleanHTMLText(pair.leftText)}</div>
              <div style="text-align: right;">( ${String.fromCharCode(97 + mIdx)} ) ${getCleanHTMLText(pair.rightText)}</div>
            </div>
          `;
        });
        html += `</div>`;
      }

      html += `
          </div>
          <div class="ex-q-marks">[${q.marks}M]</div>
        </div>
      `;
    });
  });

  html += `
    </body>
    </html>
  `;

  const blob = new Blob([html], { type: 'application/msword' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${paper.name.replace(/\s+/g, '_')}.doc`;
  link.click();
  URL.revokeObjectURL(link.href);
};

export const exportJSON = (paper) => {
  const blob = new Blob([JSON.stringify(paper, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${paper.name.replace(/\s+/g, '_')}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
};

export const exportCSV = (paper) => {
  if (!paper) return;
  
  const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
  let rows = [['Section', 'Question Type', 'Question Text', 'Marks', 'Options / Matches / Answers', 'Correct Answer']];
  
  paper.sections.forEach(sec => {
    sec.questions.forEach((q, qIdx) => {
      const cleanText = q.text.replace(/<[^>]*>/g, '').replace(/,/g, ';').replace(/\n/g, ' ').trim();
      
      if (q.type === 'MCQ' || q.type === 'True/False') {
        let optsText = [];
        let correctOpt = '';
        q.options.forEach((o, oi) => {
          const cleanOpt = o.text.replace(/<[^>]*>/g, '').replace(/,/g, ';').replace(/\n/g, ' ').trim();
          const label = labels[oi] || `O${oi + 1}`;
          optsText.push(`${label}. ${cleanOpt}`);
          if (o.isCorrect) correctOpt = label;
        });
        rows.push([
          sec.name.replace(/,/g, ';'),
          q.type,
          cleanText,
          q.marks,
          optsText.join(' | '),
          correctOpt
        ]);
      } else if (q.type === 'Match') {
        let matchesText = [];
        q.matches.forEach((m, mi) => {
          const cleanL = m.leftText.replace(/<[^>]*>/g, '').replace(/,/g, ';').replace(/\n/g, ' ').trim();
          const cleanR = m.rightText.replace(/<[^>]*>/g, '').replace(/,/g, ';').replace(/\n/g, ' ').trim();
          matchesText.push(`${mi + 1}. ${cleanL} = ${cleanR}`);
        });
        rows.push([
          sec.name.replace(/,/g, ';'),
          q.type,
          cleanText,
          q.marks,
          matchesText.join(' | '),
          'See Matching Grid'
        ]);
      } else {
        rows.push([
          sec.name.replace(/,/g, ';'),
          q.type,
          cleanText,
          q.marks,
          'Answer Rubric',
          (q.answer || '').replace(/,/g, ';').replace(/\n/g, ' ').trim()
        ]);
      }
    });
  });
  
  let csvContent = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${paper.name.replace(/\s+/g, '_')}_questions.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
};
