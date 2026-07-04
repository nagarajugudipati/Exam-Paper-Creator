package com.school.forms.service;

import com.school.forms.entity.Paper;
import com.school.forms.repository.PaperRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class PaperService {

    @Autowired
    private PaperRepository paperRepository;

    public List<Paper> getAllPapers() {
        return paperRepository.findAll();
    }

    public Optional<Paper> getPaperById(String id) {
        return paperRepository.findById(id);
    }

    public Paper savePaper(Paper paper) {
        return paperRepository.save(paper);
    }

    public void deletePaper(String id) {
        paperRepository.deleteById(id);
    }
}
