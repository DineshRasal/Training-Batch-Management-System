package com.training.dto;

public class BatchProgressDTO {
    private String batchName;
    private double progress;
    private String status;

    public BatchProgressDTO(String batchName, double progress, String status) {
        this.batchName = batchName;
        this.progress = progress;
        this.status = status;
    }

    public String getBatchName() { return batchName; }
    public double getProgress() { return progress; }
    public String getStatus() { return status; }
}
