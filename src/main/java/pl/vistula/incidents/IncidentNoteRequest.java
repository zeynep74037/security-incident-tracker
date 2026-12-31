package pl.vistula.incidents;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record IncidentNoteRequest(@NotBlank @Size(max = 1000) String content) {
}
