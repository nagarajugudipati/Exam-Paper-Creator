import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Folder, FolderOpen, FileText, MoreVertical, Plus, Search, FolderPlus, FilePlus } from 'lucide-react';

export const Sidebar = () => {
  const {
    folders,
    papers,
    activePaperId,
    setActivePaperId,
    addFolder,
    renameFolder,
    deleteFolder,
    toggleFolderExpand,
    addPaper,
    renamePaper,
    duplicatePaper,
    movePaper,
    deletePaper
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [activeMenu, setActiveMenu] = useState({ type: null, id: null }); // type: 'folder' or 'paper'
  const [movePaperId, setMovePaperId] = useState(null);

  const toggleMenu = (e, type, id) => {
    e.stopPropagation();
    if (activeMenu.type === type && activeMenu.id === id) {
      setActiveMenu({ type: null, id: null });
    } else {
      setActiveMenu({ type, id });
    }
  };

  // Close active dropdowns on window click
  React.useEffect(() => {
    const handleClose = () => setActiveMenu({ type: null, id: null });
    window.addEventListener('click', handleClose);
    return () => window.removeEventListener('click', handleClose);
  }, []);

  const handleCreateFolder = () => {
    const name = prompt('Enter new folder name:');
    if (name) addFolder(name);
  };

  const handleCreatePaper = (folderId = null) => {
    const name = prompt('Enter new paper name:');
    if (name) addPaper(name, folderId);
  };

  const handleRenameFolder = (e, id, oldName) => {
    e.stopPropagation();
    const name = prompt('Rename folder:', oldName);
    if (name) renameFolder(id, name);
  };

  const handleRenamePaper = (e, id, oldName) => {
    e.stopPropagation();
    const name = prompt('Rename paper:', oldName);
    if (name) renamePaper(id, name);
  };

  const handleMovePaperTrigger = (e, paperId) => {
    e.stopPropagation();
    setMovePaperId(paperId);
  };

  const filteredPapers = papers.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const rootPapers = filteredPapers.filter(p => !p.folderId);

  return (
    <aside className="left-sidebar no-print" id="sidebarPanel" style={{ userSelect: 'none' }}>
      
      {/* Header with Title and Creation Controls */}
      <div className="sidebar-header">
        <div className="sidebar-title-row">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: 0, fontSize: '14px', fontWeight: 'bold' }}>
            📁 Exam Explorer
          </h3>
          <div className="sidebar-actions-btn-group" style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={handleCreateFolder}
              className="btn-new-item"
              style={{ background: '#475569', display: 'flex', alignItems: 'center', gap: '3px' }}
              title="Create Folder"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              + Folder
            </button>
            <button
              onClick={() => handleCreatePaper(null)}
              className="btn-new-item"
              style={{ display: 'flex', alignItems: 'center', gap: '3px' }}
              title="Create Paper"
            >
              <FilePlus className="w-3.5 h-3.5" />
              + Paper
            </button>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="sidebar-search" style={{ position: 'relative' }}>
        <input
          type="text"
          placeholder="Search explorer tree..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ paddingLeft: '28px' }}
        />
        <Search className="w-4 h-4 text-slate-400" style={{ position: 'absolute', left: '8px', top: '9px' }} />
      </div>

      {/* Explorer Tree List */}
      <div className="papers-list" id="papersList">
        {folders.map(fol => {
          const folderPapers = filteredPapers.filter(p => p.folderId === fol.id);
          const isExpanded = !!fol.expanded;

          return (
            <div key={fol.id} className="tree-folder-item" data-folder-id={fol.id}>
              {/* Folder Node Header */}
              <div
                className="tree-folder-header"
                onClick={() => toggleFolderExpand(fol.id)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="folder-toggle-icon" style={{ fontSize: '10px' }}>
                    {isExpanded ? '▼' : '▶'}
                  </span>
                  <span className="folder-icon" style={{ display: 'flex', alignItems: 'center' }}>
                    {isExpanded ? (
                      <FolderOpen className="w-4 h-4 text-amber-500 fill-amber-500" />
                    ) : (
                      <Folder className="w-4 h-4 text-amber-500 fill-amber-500" />
                    )}
                  </span>
                  <span className="folder-name" style={{ fontWeight: '600', fontSize: '13px' }}>
                    {fol.name}
                  </span>
                </div>

                {/* Folder Actions Menu */}
                <div className="folder-menu-wrapper" onClick={(e) => e.stopPropagation()} style={{ position: 'relative' }}>
                  <button
                    className="btn-menu-trigger"
                    onClick={(e) => toggleMenu(e, 'folder', fol.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px' }}
                  >
                    <MoreVertical className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  {activeMenu.type === 'folder' && activeMenu.id === fol.id && (
                    <div className="tree-dropdown" style={{ position: 'absolute', right: 0, top: '100%', zIndex: 10 }}>
                      <button onClick={(e) => handleRenameFolder(e, fol.id, fol.name)}>✏️ Rename Folder</button>
                      <button onClick={(e) => handleCreatePaper(fol.id)}>📄 Add Paper</button>
                      <button onClick={() => deleteFolder(fol.id)} style={{ color: 'var(--danger)' }}>🗑️ Delete Folder</button>
                    </div>
                  )}
                </div>
              </div>

              {/* Folder Child items */}
              <div className={`tree-folder-children ${isExpanded ? '' : 'hidden'}`} style={{ paddingLeft: '16px' }}>
                {folderPapers.length === 0 ? (
                  <div className="tree-empty-message" style={{ fontSize: '11px', color: 'var(--text-muted)', padding: '4px 8px' }}>
                    Empty Folder
                  </div>
                ) : (
                  folderPapers.map(p => renderPaperItem(p, activePaperId, setActivePaperId, toggleMenu, activeMenu, handleRenamePaper, duplicatePaper, handleMovePaperTrigger, deletePaper))
                )}
              </div>
            </div>
          );
        })}

        {/* Root Level papers */}
        {rootPapers.map(p => renderPaperItem(p, activePaperId, setActivePaperId, toggleMenu, activeMenu, handleRenamePaper, duplicatePaper, handleMovePaperTrigger, deletePaper))}

        {folders.length === 0 && rootPapers.length === 0 && (
          <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '12px' }}>
            No papers or folders. Click "+ Folder" or "+ Paper" above.
          </div>
        )}
      </div>

      {/* Move Paper Modal overlay */}
      {movePaperId && (
        <MovePaperModal
          paperId={movePaperId}
          folders={folders}
          papers={papers}
          onClose={() => setMovePaperId(null)}
          onMove={movePaper}
        />
      )}
    </aside>
  );
};

// Sub-render helper for Paper Nodes
const renderPaperItem = (
  p,
  activePaperId,
  setActivePaperId,
  toggleMenu,
  activeMenu,
  handleRenamePaper,
  duplicatePaper,
  handleMovePaperTrigger,
  deletePaper
) => {
  const isActive = p.id === activePaperId;
  const numSections = p.sections ? p.sections.length : 0;
  let numQuestions = 0;
  if (p.sections) {
    p.sections.forEach(s => {
      numQuestions += s.questions ? s.questions.length : 0;
    });
  }

  return (
    <div
      key={p.id}
      className={`tree-paper-item ${isActive ? 'active' : ''}`}
      onClick={() => setActivePaperId(p.id)}
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px', cursor: 'pointer', margin: '2px 0' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
        <span className="paper-icon" style={{ display: 'flex', alignItems: 'center' }}>
          <FileText className="w-4 h-4 text-slate-400" />
        </span>
        <div className="paper-details-col text-left" style={{ overflow: 'hidden' }}>
          <span className="paper-name" style={{ display: 'block', fontSize: '12.5px', fontWeight: '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {p.name}
          </span>
          <span className="paper-meta-subtitle" style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
            {numSections} sec • {numQuestions} Q
          </span>
        </div>
      </div>

      {/* Paper Action dropdown */}
      <div className="paper-menu-wrapper" onClick={(e) => e.stopPropagation()} style={{ position: 'relative' }}>
        <button
          className="btn-menu-trigger"
          onClick={(e) => toggleMenu(e, 'paper', p.id)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px' }}
        >
          <MoreVertical className="w-3.5 h-3.5 text-slate-400" />
        </button>
        {activeMenu.type === 'paper' && activeMenu.id === p.id && (
          <div className="tree-dropdown" style={{ position: 'absolute', right: 0, top: '100%', zIndex: 10 }}>
            <button onClick={(e) => handleRenamePaper(e, p.id, p.name)}>✏️ Rename</button>
            <button onClick={() => duplicatePaper(p.id)}>📋 Duplicate</button>
            <button onClick={(e) => handleMovePaperTrigger(e, p.id)}>📁 Move to Folder</button>
            <button onClick={() => deletePaper(p.id)} style={{ color: 'var(--danger)' }}>🗑️ Delete</button>
          </div>
        )}
      </div>
    </div>
  );
};

// Modal Component for moving papers inside folders
const MovePaperModal = ({ paperId, folders, papers, onClose, onMove }) => {
  const paper = papers.find(p => p.id === paperId);
  const [selectedFolderId, setSelectedFolderId] = useState(paper?.folderId || 'root');

  if (!paper) return null;

  const handleApply = () => {
    onMove(paperId, selectedFolderId);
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
        justifyContent: 'center'
      }}
      onClick={onClose}
    >
      <div
        className="modal-content"
        style={{
          width: '320px',
          padding: '20px',
          background: 'white',
          borderRadius: '12px',
          boxShadow: 'var(--shadow-lg)',
          border: '1px solid var(--border-color)',
          textAlign: 'left'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 'bold' }}>📁 Move Exam Paper</h3>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Select destination folder for "<strong>{paper.name}</strong>":
        </p>

        <select
          value={selectedFolderId}
          onChange={(e) => setSelectedFolderId(e.target.value)}
          style={{
            width: '100%',
            padding: '8px',
            fontSize: '13px',
            border: '1px solid var(--border-color)',
            borderRadius: '6px',
            outline: 'none',
            marginBottom: '20px',
            background: 'var(--bg-light)'
          }}
        >
          <option value="root">Root / No Folder</option>
          {folders.map(f => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>

        <div style={{ display: 'flex', justifyContent: 'end', gap: '8px' }}>
          <button
            onClick={onClose}
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              background: 'none',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              border: 'none',
              borderRadius: '6px',
              background: 'var(--primary)',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            Apply Move
          </button>
        </div>
      </div>
    </div>
  );
};
