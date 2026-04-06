package com.training.service;

import com.training.entity.Activity;
import com.training.repository.ActivityRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ActivityService {

    private final ActivityRepository activityRepository;

    public ActivityService(ActivityRepository activityRepository) {
        this.activityRepository = activityRepository;
    }

    public Activity save(Activity activity) {
        return activityRepository.save(activity);
    }

    public List<Activity> getByBatch(Long batchId) {
        return activityRepository.findByBatchId(batchId);
    }

    public void delete(Long id) {
        activityRepository.deleteById(id);
    }
}
