package pl.vistula.incidents;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

// Spring Data creates the SQL queries from the method names
public interface IncidentRepository extends JpaRepository<Incident, Long> {

    List<Incident> findByStatusInAndSeverityInOrderByIdDesc(
            Collection<IncidentStatus> statuses, Collection<Severity> severities);

    long countByStatus(IncidentStatus status);

    long countBySeverity(Severity severity);
}
