package pl.vistula.incidents;

public record IncidentStats(long total, long open, long inProgress, long resolved, long critical) {
}
