package com.school.forms.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import java.util.ArrayList;
import java.util.List;

@Embeddable
public class PaperHeader {
    private String schoolName;
    private String examName;
    private String subject;
    private String grade;
    private String timeAllowed;
    private String maxMarks;
    private boolean showStudentDetails = true;
    private boolean showMarks = true;
    
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "paper_instructions", joinColumns = @JoinColumn(name = "paper_id"))
    private List<String> instructions = new ArrayList<>();

    public PaperHeader() {}

    public String getSchoolName() { return schoolName; }
    public void setSchoolName(String schoolName) { this.schoolName = schoolName; }

    public String getExamName() { return examName; }
    public void setExamName(String examName) { this.examName = examName; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }

    public String getTimeAllowed() { return timeAllowed; }
    public void setTimeAllowed(String timeAllowed) { this.timeAllowed = timeAllowed; }

    public String getMaxMarks() { return maxMarks; }
    public void setMaxMarks(String maxMarks) { this.maxMarks = maxMarks; }

    public boolean isShowStudentDetails() { return showStudentDetails; }
    public void setShowStudentDetails(boolean showStudentDetails) { this.showStudentDetails = showStudentDetails; }

    public boolean isShowMarks() { return showMarks; }
    public void setShowMarks(boolean showMarks) { this.showMarks = showMarks; }

    public List<String> getInstructions() { return instructions; }
    public void setInstructions(List<String> instructions) { this.instructions = instructions; }
}
