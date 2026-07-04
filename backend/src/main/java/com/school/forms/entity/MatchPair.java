package com.school.forms.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "match_pairs")
public class MatchPair {
    @Id
    private String id;
    private String leftText;
    private String rightText;

    public MatchPair() {}

    public MatchPair(String id, String leftText, String rightText) {
        this.id = id;
        this.leftText = leftText;
        this.rightText = rightText;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getLeftText() { return leftText; }
    public void setLeftText(String leftText) { this.leftText = leftText; }

    public String getRightText() { return rightText; }
    public void setRightText(String rightText) { this.rightText = rightText; }
}
