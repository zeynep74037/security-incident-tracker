package pl.vistula.incidents;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {

    private final IncidentRepository repository;

    public IncidentController(IncidentRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Incident> getAll(
            @RequestParam(required = false) IncidentStatus status,
            @RequestParam(required = false) Severity severity) {
        // No filter selected = accept every value
        List<IncidentStatus> statuses = status == null ? List.of(IncidentStatus.values()) : List.of(status);
        List<Severity> severities = severity == null ? List.of(Severity.values()) : List.of(severity);
        return repository.findByStatusInAndSeverityInOrderByIdDesc(statuses, severities);
    }

    @GetMapping("/stats")
    public IncidentStats getStats() {
        return new IncidentStats(
                repository.count(),
                repository.countByStatus(IncidentStatus.OPEN),
                repository.countByStatus(IncidentStatus.IN_PROGRESS),
                repository.countByStatus(IncidentStatus.RESOLVED),
                repository.countBySeverity(Severity.CRITICAL));
    }

    @GetMapping("/{id}")
    public Incident getOne(@PathVariable Long id) {
        return findIncident(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Incident create(@Valid @RequestBody IncidentRequest request) {
        Incident incident = new Incident();
        incident.update(request);
        return repository.save(incident);
    }

    @PutMapping("/{id}")
    public Incident update(@PathVariable Long id, @Valid @RequestBody IncidentRequest request) {
        Incident incident = findIncident(id);
        incident.update(request);
        return repository.save(incident);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        repository.delete(findIncident(id));
    }

    private Incident findIncident(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Incident not found"));
    }
}
