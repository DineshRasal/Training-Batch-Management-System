package com.training.dto;

public class DashboardDTO {
    private long totalBatches;
    private long activeBatches;
    private long completedBatches;
    private long totalTrainers;

    public DashboardDTO(long totalBatches, long activeBatches, long completedBatches, long totalTrainers) {
        this.totalBatches = totalBatches;
        this.activeBatches = activeBatches;
        this.completedBatches = completedBatches;
        this.totalTrainers = totalTrainers;
    }

    public long getTotalBatches() { return totalBatches; }
    public long getActiveBatches() { return activeBatches; }
    public long getCompletedBatches() { return completedBatches; }
    public long getTotalTrainers() { return totalTrainers; }
}
