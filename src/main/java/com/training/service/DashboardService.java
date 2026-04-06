package com.training.service;

import com.training.dto.BatchProgressDTO;
import com.training.dto.DashboardDTO;
import com.training.repository.BatchRepository;
import com.training.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final BatchRepository batchRepository;
    private final UserRepository userRepository;
    private final BatchService batchService;

    public DashboardService(BatchRepository batchRepository, UserRepository userRepository, BatchService batchService) {
        this.batchRepository = batchRepository;
        this.userRepository = userRepository;
        this.batchService = batchService;
    }

    public DashboardDTO getStats() {
        return new DashboardDTO(
                batchRepository.count(),
                batchRepository.countByStatus("ACTIVE"),
                batchRepository.countByStatus("COMPLETED"),
                userRepository.count()
        );
    }

    public List<BatchProgressDTO> getBatchProgress() {
        return batchRepository.findAll().stream()
                .map(b -> new BatchProgressDTO(
                        b.getBatchName(),
                        b.getProgressPercentage(),
                        batchService.getProgressStatus(b.getProgressPercentage())
                ))
                .collect(Collectors.toList());
    }
}
