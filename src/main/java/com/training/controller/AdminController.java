package com.training.controller;

import com.training.entity.Batch;
import com.training.entity.User;
import com.training.service.BatchService;
import com.training.service.DashboardService;
import com.training.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserService userService;
    private final BatchService batchService;
    private final DashboardService dashboardService;

    public AdminController(UserService userService, BatchService batchService, DashboardService dashboardService) {
        this.userService = userService;
        this.batchService = batchService;
        this.dashboardService = dashboardService;
    }

    @PostMapping("/create-user")
    public ResponseEntity<?> createUser(@RequestBody User user) {
        return ResponseEntity.ok(userService.createUser(user));
    }

    @PutMapping("/update-user/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody User user) {
        return ResponseEntity.ok(userService.updateUser(id, user));
    }

    @DeleteMapping("/delete-user/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok("User deleted");
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/trainers")
    public ResponseEntity<?> getTrainers() {
        return ResponseEntity.ok(userService.getAllTrainers());
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard() {
        return ResponseEntity.ok(dashboardService.getStats());
    }

    @GetMapping("/batch-progress")
    public ResponseEntity<?> getBatchProgress() {
        return ResponseEntity.ok(dashboardService.getBatchProgress());
    }

    @GetMapping("/batches")
    public ResponseEntity<List<Batch>> getAllBatches() {
        return ResponseEntity.ok(batchService.getAllBatches());
    }

    @PutMapping("/assign-batch/{batchId}/trainer/{trainerId}")
    public ResponseEntity<?> assignBatch(@PathVariable Long batchId, @PathVariable Long trainerId) {
        Batch batch = batchService.getAllBatches().stream()
                .filter(b -> b.getId().equals(batchId)).findFirst().orElseThrow();
        User trainer = new User();
        trainer.setId(trainerId);
        batch.setTrainer(trainer);
        return ResponseEntity.ok(batchService.createBatch(batch));
    }
}
