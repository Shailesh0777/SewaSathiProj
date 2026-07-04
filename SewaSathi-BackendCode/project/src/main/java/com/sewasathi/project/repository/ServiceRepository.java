package com.sewasathi.project.repository;
import com.sewasathi.project.model.Sewa;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface ServiceRepository extends JpaRepository<Sewa, Long> {
    List<Sewa> findByCategory(String category);
    List<Sewa> findByActiveTrue();
}