package com.training.repository;

import com.training.entity.SyllabusTopic;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SyllabusRepository extends JpaRepository<SyllabusTopic, Long> {
    List<SyllabusTopic> findByBatchId(Long batchId);
}
