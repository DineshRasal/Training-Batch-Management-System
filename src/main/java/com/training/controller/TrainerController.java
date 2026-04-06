package com.training.controller;

import com.training.entity.Activity;
import com.training.entity.Batch;
import com.training.entity.SyllabusTopic;
import com.training.repository.SyllabusRepository;
import com.training.service.ActivityService;
import com.training.service.BatchService;
import com.training.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/trainer")
public class TrainerController {

    private final BatchService batchService;
    private final ActivityService activityService;
    private final NotificationService notificationService;
    private final SyllabusRepository syllabusRepository;

    public TrainerController(BatchService batchService, ActivityService activityService,
                             NotificationService notificationService, SyllabusRepository syllabusRepository) {
        this.batchService = batchService;
        this.activityService = activityService;
        this.notificationService = notificationService;
        this.syllabusRepository = syllabusRepository;
    }

    @PostMapping("/create-batch")
    public ResponseEntity<?> createBatch(@RequestBody Batch batch) {
        return ResponseEntity.ok(batchService.createBatch(batch));
    }

    @PutMapping("/update-batch/{id}")
    public ResponseEntity<?> updateBatch(@PathVariable Long id, @RequestBody Batch batch) {
        return ResponseEntity.ok(batchService.updateBatch(id, batch));
    }

    @GetMapping("/all-batches")
    public ResponseEntity<?> getAllBatches() {
        return ResponseEntity.ok(batchService.getAllBatches());
    }

    @GetMapping("/batches/{trainerId}")
    public ResponseEntity<?> getBatchesByTrainer(@PathVariable Long trainerId) {
        return ResponseEntity.ok(batchService.getBatchesByTrainer(trainerId));
    }

    @PostMapping("/add-activity")
    public ResponseEntity<?> addActivity(@RequestBody Activity activity) {
        return ResponseEntity.ok(activityService.save(activity));
    }

    @GetMapping("/activities/{batchId}")
    public ResponseEntity<?> getActivities(@PathVariable Long batchId) {
        return ResponseEntity.ok(activityService.getByBatch(batchId));
    }

    @PostMapping("/add-topic")
    public ResponseEntity<?> addTopic(@RequestBody SyllabusTopic topic) {
        SyllabusTopic saved = syllabusRepository.save(topic);
        batchService.updateBatchProgress(topic.getBatch().getId());
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/complete-topic/{id}")
    public ResponseEntity<?> completeTopic(@PathVariable Long id) {
        SyllabusTopic topic = syllabusRepository.findById(id).orElseThrow();
        topic.setCompleted(true);
        topic.setCompletionDate(LocalDate.now());
        syllabusRepository.save(topic);
        batchService.updateBatchProgress(topic.getBatch().getId());
        return ResponseEntity.ok("Topic marked as completed");
    }

    @GetMapping("/topics/{batchId}")
    public ResponseEntity<?> getTopics(@PathVariable Long batchId) {
        return ResponseEntity.ok(syllabusRepository.findByBatchId(batchId));
    }

    @PostMapping("/send-notification/{batchId}")
    public ResponseEntity<?> sendNotification(@PathVariable Long batchId, @RequestBody String message) {
        return ResponseEntity.ok(notificationService.sendNotification(batchId, message));
    }
}
