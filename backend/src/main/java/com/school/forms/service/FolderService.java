package com.school.forms.service;

import com.school.forms.entity.Folder;
import com.school.forms.entity.Paper;
import com.school.forms.repository.FolderRepository;
import com.school.forms.repository.PaperRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class FolderService {

    @Autowired
    private FolderRepository folderRepository;

    @Autowired
    private PaperRepository paperRepository;

    public List<Folder> getAllFolders() {
        return folderRepository.findAll();
    }

    public Folder saveFolder(Folder folder) {
        return folderRepository.save(folder);
    }

    public void deleteFolder(String id) {
        // Set folderId to null for all papers in this folder (matching legacy javascript deleteFolder behaviour)
        List<Paper> papers = paperRepository.findAll();
        for (Paper p : papers) {
            if (id.equals(p.getFolderId())) {
                p.setFolderId(null);
                paperRepository.save(p);
            }
        }
        folderRepository.deleteById(id);
    }
}
