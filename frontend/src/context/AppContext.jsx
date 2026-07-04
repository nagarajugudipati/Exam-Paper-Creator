import React, { createContext, useState, useEffect, useContext, useCallback, useRef } from 'react';
import { createSamplePaper, createDefaultHeader } from '../utils/sampleData';
import { folderService, paperService } from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [folders, setFolders] = useState([]);
  const [papers, setPapers] = useState([]);
  const [activePaperId, setActivePaperId] = useState(null);
  const [viewMode, setViewMode] = useState('edit'); // 'edit' or 'preview'
  const [activeMathField, setActiveMathField] = useState(null);
  const [activeEditorElement, setActiveEditorElement] = useState(null);
  
  // History state for the active paper
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);

  // Toast notifications state
  const [toastMsg, setToastMsg] = useState('');
  const [autosaveStatus, setAutosaveStatus] = useState('Saved');
  const autosaveTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  }, []);

  // Fetch initial data from Spring Boot backend
  const loadInitialData = useCallback(async () => {
    try {
      let loadedFolders = await folderService.getAll();
      let loadedPapers = await paperService.getAll();

      // Force seed sample paper if absent in database
      const sampleIndex = loadedPapers.findIndex(p => p.id === 'paper_sample_ix_iit');
      let shouldSeed = sampleIndex === -1;
      
      if (shouldSeed) {
        // Seed default folder first
        let defaultFolder = loadedFolders.find(f => f.id === 'fol_1');
        if (!defaultFolder) {
          defaultFolder = { id: 'fol_1', name: 'Mathematics', expanded: true };
          await folderService.save(defaultFolder);
          loadedFolders.unshift(defaultFolder);
        }

        const samplePaper = createSamplePaper();
        await paperService.save(samplePaper);
        loadedPapers.unshift(samplePaper);
      }

      setFolders(loadedFolders);
      setPapers(loadedPapers);

      if (loadedPapers.length > 0) {
        setActivePaperId(loadedPapers[0].id);
      }
    } catch (err) {
      console.error('Failed to communicate with Spring Boot server, using offline mock mode:', err);
      showToast('⚠️ Offline Mode: Spring Boot not connected');
    }
  }, [showToast]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Debounced API persist helper
  const persistPaperToBackend = useCallback((paper) => {
    setAutosaveStatus('Saving...');
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }
    autosaveTimerRef.current = setTimeout(async () => {
      try {
        await paperService.save(paper);
        setAutosaveStatus('Saved');
      } catch (err) {
        setAutosaveStatus('Error saving');
        console.error('Failed to autosave paper:', err);
      }
    }, 1200);
  }, []);

  // Active Paper lookup helper
  const getActivePaper = () => papers.find(p => p.id === activePaperId) || null;

  // Sync active paper list and trigger save
  const syncActivePaper = useCallback((updatedPaper, isUndoRedoAction = false) => {
    setPapers(prevPapers => {
      const idx = prevPapers.findIndex(p => p.id === updatedPaper.id);
      if (idx === -1) return prevPapers;
      
      const nextPapers = [...prevPapers];
      
      // Manage History Stack
      if (!isUndoRedoAction) {
        const oldPaper = prevPapers[idx];
        const oldStr = JSON.stringify(oldPaper);
        const newStr = JSON.stringify(updatedPaper);
        
        if (oldStr !== newStr) {
          setPast(prevPast => {
            const nextPast = [...prevPast, oldPaper];
            return nextPast.length > 50 ? nextPast.slice(1) : nextPast;
          });
          setFuture([]); // Reset redo stack
        }
      }

      nextPapers[idx] = updatedPaper;
      persistPaperToBackend(updatedPaper);
      return nextPapers;
    });
  }, [persistPaperToBackend]);

  // ─── History operations ───
  const undo = useCallback(() => {
    if (past.length === 0) {
      showToast('⚠️ Nothing to Undo');
      return;
    }
    const currentPaper = getActivePaper();
    const prevPaper = past[past.length - 1];
    
    setPast(prev => prev.slice(0, prev.length - 1));
    setFuture(prev => [currentPaper, ...prev]);

    syncActivePaper(prevPaper, true);
    showToast('↩️ Undo');
  }, [past, papers, activePaperId, syncActivePaper, showToast]);

  const redo = useCallback(() => {
    if (future.length === 0) {
      showToast('⚠️ Nothing to Redo');
      return;
    }
    const currentPaper = getActivePaper();
    const nextPaper = future[0];
    
    setFuture(prev => prev.slice(1));
    setPast(prev => [...prev, currentPaper]);

    syncActivePaper(nextPaper, true);
    showToast('↪️ Redo');
  }, [future, papers, activePaperId, syncActivePaper, showToast]);

  // Global keydown listeners for undo/redo shortcuts
  useEffect(() => {
    const handleKeys = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [undo, redo]);

  // Reset history stack when active paper changes
  useEffect(() => {
    setPast([]);
    setFuture([]);
  }, [activePaperId]);

  // ─── FOLDER CRUD ACTIONS ───
  const addFolder = useCallback(async (name) => {
    const newFolder = {
      id: 'fol_' + Date.now(),
      name,
      expanded: true
    };
    try {
      const saved = await folderService.save(newFolder);
      setFolders(prev => [...prev, saved]);
      showToast('📁 Folder created');
    } catch (err) {
      console.error(err);
    }
  }, [showToast]);

  const renameFolder = useCallback(async (id, newName) => {
    const target = folders.find(f => f.id === id);
    if (!target) return;
    try {
      const updated = await folderService.save({ ...target, name: newName });
      setFolders(prev => prev.map(f => (f.id === id ? updated : f)));
      showToast('📁 Folder renamed');
    } catch (err) {
      console.error(err);
    }
  }, [folders, showToast]);

  const deleteFolder = useCallback(async (id) => {
    if (!window.confirm('Are you sure you want to delete this folder? Papers inside will be moved to root.')) return;
    try {
      await folderService.delete(id);
      // Backend automatically updates papers; trigger reload
      loadInitialData();
      showToast('🗑️ Folder deleted');
    } catch (err) {
      console.error(err);
    }
  }, [loadInitialData, showToast]);

  const toggleFolderExpand = useCallback(async (id) => {
    const target = folders.find(f => f.id === id);
    if (!target) return;
    try {
      const updated = await folderService.save({ ...target, expanded: !target.expanded });
      setFolders(prev => prev.map(f => (f.id === id ? updated : f)));
    } catch (err) {
      console.error(err);
    }
  }, [folders]);

  // ─── PAPERS CRUD ACTIONS ───
  const addPaper = useCallback(async (name, folderId = null) => {
    const paperId = 'paper_' + Date.now();
    const newPaper = {
      id: paperId,
      name,
      folderId,
      header: createDefaultHeader(name),
      sections: []
    };
    try {
      const saved = await paperService.save(newPaper);
      setPapers(prev => [...prev, saved]);
      setActivePaperId(paperId);
      showToast('📄 Paper created');
    } catch (err) {
      console.error(err);
    }
  }, [showToast]);

  const renamePaper = useCallback(async (id, newName) => {
    const target = papers.find(p => p.id === id);
    if (!target) return;
    try {
      const updated = await paperService.save({ ...target, name: newName });
      setPapers(prev => prev.map(p => (p.id === id ? updated : p)));
      showToast('✏️ Paper renamed');
    } catch (err) {
      console.error(err);
    }
  }, [papers, showToast]);

  const duplicatePaper = useCallback(async (id) => {
    const paper = papers.find(p => p.id === id);
    if (!paper) return;

    const copy = JSON.parse(JSON.stringify(paper));
    copy.id = 'paper_' + Date.now();
    copy.name = paper.name + ' (Copy)';

    try {
      const saved = await paperService.save(copy);
      setPapers(prev => [...prev, saved]);
      setActivePaperId(saved.id);
      showToast('📋 Paper duplicated');
    } catch (err) {
      console.error(err);
    }
  }, [papers, showToast]);

  const movePaper = useCallback(async (paperId, destFolderId) => {
    const target = papers.find(p => p.id === paperId);
    if (!target) return;
    try {
      const updated = await paperService.save({ ...target, folderId: destFolderId === 'root' ? null : destFolderId });
      setPapers(prev => prev.map(p => (p.id === paperId ? updated : p)));
      showToast('📁 Paper moved inside tree');
    } catch (err) {
      console.error(err);
    }
  }, [papers, showToast]);

  const deletePaper = useCallback(async (id) => {
    if (!window.confirm('Are you sure you want to delete this question paper?')) return;
    try {
      await paperService.delete(id);
      setPapers(prev => {
        const next = prev.filter(p => p.id !== id);
        if (activePaperId === id) {
          setActivePaperId(next.length > 0 ? next[0].id : null);
        }
        return next;
      });
      showToast('🗑️ Paper deleted');
    } catch (err) {
      console.error(err);
    }
  }, [activePaperId, showToast]);

  // ─── SECTIONS & QUESTIONS ACTIONS ───
  const addSection = useCallback((paperId) => {
    const paper = papers.find(p => p.id === paperId);
    if (!paper) return;

    const nextChar = String.fromCharCode(65 + paper.sections.length);
    const newSection = {
      id: 'sec_' + Date.now(),
      name: `Section ${nextChar}: New Section Title`,
      questions: []
    };

    const updatedPaper = {
      ...paper,
      sections: [...paper.sections, newSection]
    };
    syncActivePaper(updatedPaper);
    showToast('📂 Section added');
  }, [papers, syncActivePaper, showToast]);

  const renameSection = useCallback((paperId, sectionId, newName) => {
    const paper = papers.find(p => p.id === paperId);
    if (!paper) return;

    const updatedPaper = {
      ...paper,
      sections: paper.sections.map(s => (s.id === sectionId ? { ...s, name: newName } : s))
    };
    syncActivePaper(updatedPaper);
  }, [papers, syncActivePaper]);

  const deleteSection = useCallback((paperId, sectionId) => {
    const paper = papers.find(p => p.id === paperId);
    if (!paper) return;

    if (!window.confirm('Are you sure you want to delete this section and all its questions?')) return;

    const updatedPaper = {
      ...paper,
      sections: paper.sections.filter(s => s.id !== sectionId)
    };
    syncActivePaper(updatedPaper);
    showToast('🗑️ Section deleted');
  }, [papers, syncActivePaper, showToast]);

  const reorderSections = useCallback((paperId, reorderedSections) => {
    const paper = papers.find(p => p.id === paperId);
    if (!paper) return;
    const updatedPaper = {
      ...paper,
      sections: reorderedSections
    };
    syncActivePaper(updatedPaper);
  }, [papers, syncActivePaper]);

  const addQuestion = useCallback((paperId, sectionId, questionType = 'MCQ') => {
    const paper = papers.find(p => p.id === paperId);
    if (!paper) return;

    const newQuestion = {
      id: 'q_' + Date.now(),
      type: questionType,
      text: 'Double click to edit question text...',
      marks: 1,
      difficulty: 'Medium',
      layout: 'row',
      options: questionType === 'MCQ' ? [
        { id: 'opt_1_' + Date.now(), text: 'Option A', isCorrect: false },
        { id: 'opt_2_' + Date.now(), text: 'Option B', isCorrect: false },
        { id: 'opt_3_' + Date.now(), text: 'Option C', isCorrect: false },
        { id: 'opt_4_' + Date.now(), text: 'Option D', isCorrect: false }
      ] : [],
      matches: questionType === 'Match' ? [
        { id: 'm1_' + Date.now(), leftText: 'Match Left 1', rightText: 'Match Right 1' },
        { id: 'm2_' + Date.now(), leftText: 'Match Left 2', rightText: 'Match Right 2' }
      ] : [],
      answer: ''
    };

    const updatedPaper = {
      ...paper,
      sections: paper.sections.map(s => {
        if (s.id === sectionId) {
          return { ...s, questions: [...s.questions, newQuestion] };
        }
        return s;
      })
    };
    syncActivePaper(updatedPaper);
    showToast('📝 Question added');
  }, [papers, syncActivePaper, showToast]);

  const updateQuestion = useCallback((paperId, sectionId, questionId, updates) => {
    const paper = papers.find(p => p.id === paperId);
    if (!paper) return;

    const updatedPaper = {
      ...paper,
      sections: paper.sections.map(s => {
        if (s.id === sectionId) {
          return {
            ...s,
            questions: s.questions.map(q => (q.id === questionId ? { ...q, ...updates } : q))
          };
        }
        return s;
      })
    };
    syncActivePaper(updatedPaper);
  }, [papers, syncActivePaper]);

  const deleteQuestion = useCallback((paperId, sectionId, questionId) => {
    const paper = papers.find(p => p.id === paperId);
    if (!paper) return;

    const updatedPaper = {
      ...paper,
      sections: paper.sections.map(s => {
        if (s.id === sectionId) {
          return { ...s, questions: s.questions.filter(q => q.id !== questionId) };
        }
        return s;
      })
    };
    syncActivePaper(updatedPaper);
    showToast('🗑️ Question deleted');
  }, [papers, syncActivePaper, showToast]);

  return (
    <AppContext.Provider
      value={{
        folders,
        papers,
        activePaperId,
        viewMode,
        activeMathField,
        activeEditorElement,
        toastMsg,
        autosaveStatus,
        setActivePaperId,
        setViewMode,
        setActiveMathField,
        setActiveEditorElement,
        showToast,
        undo,
        redo,
        canUndo: past.length > 0,
        canRedo: future.length > 0,
        activePaper: getActivePaper(),
        syncActivePaper,
        addFolder,
        renameFolder,
        deleteFolder,
        toggleFolderExpand,
        addPaper,
        renamePaper,
        duplicatePaper,
        movePaper,
        deletePaper,
        addSection,
        renameSection,
        deleteSection,
        reorderSections,
        addQuestion,
        updateQuestion,
        deleteQuestion
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
