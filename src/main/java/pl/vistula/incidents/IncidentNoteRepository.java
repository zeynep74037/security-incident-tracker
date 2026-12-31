package pl.vistula.incidents;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IncidentNoteRepository extends JpaRepository<IncidentNote, Long> {

    List<IncidentNote> findByIncidentIdOrderByIdDesc(Long incidentId);

    Optional<IncidentNote> findByIdAndIncidentId(Long id, Long incidentId);
}
