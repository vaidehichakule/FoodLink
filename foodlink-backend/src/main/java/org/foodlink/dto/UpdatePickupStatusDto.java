package org.foodlink.dto;

import jakarta.validation.constraints.NotNull;
import org.foodlink.entity.TaskStatus;

public class UpdatePickupStatusDto {

    @NotNull(message = "Status is required")
    private TaskStatus status; // ACCEPTED, ON_THE_WAY, FOOD_COLLECTED, DELIVERED, COMPLETED

    private String remarks;
    private String proofImageUrl;

    public UpdatePickupStatusDto() {}

    public TaskStatus getStatus() { return status; }
    public void setStatus(TaskStatus status) { this.status = status; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public String getProofImageUrl() { return proofImageUrl; }
    public void setProofImageUrl(String proofImageUrl) { this.proofImageUrl = proofImageUrl; }
}
