package org.foodlink.dto;

public class VerifyNgoRequest {

    private boolean verified;
    private String notes;

    public VerifyNgoRequest() {}

    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
