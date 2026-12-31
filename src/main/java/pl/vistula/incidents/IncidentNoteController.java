package pl.vistula.incidents;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/incidents/{incidentId}/notes")
public class IncidentNoteController {

    private final IncidentNoteRepository notes;
    private final IncidentRepository incidents;

    public IncidentNoteController(IncidentNoteRepository notes, IncidentRepository incidents) {
        this.notes = notes;
        this.incidents = incidents;
    }

    @GetMapping
    public List<IncidentNote> getAll(@PathVariable Long incidentId) {
        findIncident(incidentId);
        return notes.findByIncidentIdOrderByIdDesc(incidentId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public IncidentNote create(@PathVariable Long incidentId, @Valid @RequestBody IncidentNoteRequest request) {
        Incident incident = findIncident(incidentId);
        return notes.save(new IncidentNote(incident, request.content()));
    }

    @DeleteMapping("/{noteId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long incidentId, @PathVariable Long noteId) {
        IncidentNote note = notes.findByIdAndIncidentId(noteId, incidentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found"));
        notes.delete(note);
    }

    private Incident findIncident(Long id) {
        return incidents.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Incident not found"));
    }
}
