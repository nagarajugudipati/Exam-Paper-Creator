package com.school.forms.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "folders")
public class Folder {
    @Id
    private String id;
    private String name;
    private boolean expanded = true;

    public Folder() {}

    public Folder(String id, String name, boolean expanded) {
        this.id = id;
        this.name = name;
        this.expanded = expanded;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public boolean isExpanded() { return expanded; }
    public void setExpanded(boolean expanded) { this.expanded = expanded; }
}
