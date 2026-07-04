package com.school.forms.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "papers")
public class Paper {
    @Id
    private String id;
    
    private String name;
    
    private String folderId;
    
    @Embedded
    private PaperHeader header;
    
    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "paper_id")
    private List<Section> sections = new ArrayList<>();

    public Paper() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getFolderId() { return folderId; }
    public void setFolderId(String folderId) { this.folderId = folderId; }

    public PaperHeader getHeader() { return header; }
    public void setHeader(PaperHeader header) { this.header = header; }

    public List<Section> getSections() { return sections; }
    public void setSections(List<Section> sections) { this.sections = sections; }
}
