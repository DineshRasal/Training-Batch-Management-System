package com.training.service;

import com.training.entity.Batch;
import com.training.entity.SyllabusTopic;
import com.training.repository.BatchRepository;
import com.training.repository.SyllabusRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BatchService {

    private final BatchRepository batchRepository;
    private final SyllabusRepository syllabusRepository;

    public BatchService(BatchRepository batchRepository, SyllabusRepository syllabusRepository) {
        this.batchRepository = batchRepository;
        this.syllabusRepository = syllabusRepository;
    }

    public Batch createBatch(Batch batch) {
        return batchRepository.save(batch);
    }

    public Batch updateBatch(Long id, Batch updated) {
        Batch batch = batchRepository.findById(id).orElseThrow();
        batch.setBatchName(updated.getBatchName());
        batch.setStartDate(updated.getStartDate());
        batch.setEndDate(updated.getEndDate());
        batch.setStatus(updated.getStatus());
        return batchRepository.save(batch);
    }

    public void deleteBatch(Long id) {
        batchRepository.deleteById(id);
    }

    public List<Batch> getAllBatches() {
        return batchRepository.findAll();
    }

    public List<Batch> getBatchesByTrainer(Long trainerId) {
        return batchRepository.findByTrainerId(trainerId);
    }

    public double calculateProgress(Long batchId) {
        List<SyllabusTopic> topics = syllabusRepository.findByBatchId(batchId);
        if (topics.isEmpty()) return 0;
        long completed = topics.stream().filter(t -> t.isCompleted()).count();
        return (completed * 100.0) / topics.size();
    }

    public void updateBatchProgress(Long batchId) {
        Batch batch = batchRepository.findById(batchId).orElseThrow();
        batch.setProgressPercentage(calculateProgress(batchId));
        batchRepository.save(batch);
    }

    public String getProgressStatus(double progress) {
        if (progress < 30) return "Not Started";
        if (progress < 70) return "In Progress";
        return "Near Completion";
    }
}
