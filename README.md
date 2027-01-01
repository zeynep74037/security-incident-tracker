# Security Incident Tracker

A web application for recording and following security incidents, such as phishing emails, malware or data leaks. It was made for small teams that want to keep all incidents in one place.

Semester project for **Team Project IT**, Vistula University.

## Authors

| Student | Student ID | GitHub |
|---|---|---|
| Zeynep Nur Özkara | 74037 | [zeynep74037](https://github.com/zeynep74037) |
| Ayşe Berfin Erdem | 71581 | [ayberfin71581](https://github.com/ayberfin71581) |

## Features

- Create, list, edit and delete incidents
- Set the type, severity and status of each incident
- Filter incidents by status and severity
- See statistics: total, open, in progress, resolved and critical
- Add notes to an incident to record what was done
- Input validation in the backend, for example an empty title is rejected
- Data stays saved after the application is restarted

## Screenshots

### Main page
![Main page with statistics and the incident list](docs/screenshots/main-page.png)

### Filtering
![Incident list filtered by status](docs/screenshots/filter.png)

### Editing an incident
![Form filled with the data of an incident](docs/screenshots/edit.png)

### Notes
![Notes of an incident](docs/screenshots/notes.png)

## Technologies

| Part | Technology |
|---|---|
| Backend | Java 21, Spring Boot 4 |
| Database | H2 (SQL database saved in a file), Spring Data JPA |
| Frontend | HTML, CSS, JavaScript |
| Build | Maven (the Maven Wrapper is included) |

## Architecture

```mermaid
flowchart LR
    U[User's browser<br>HTML, CSS, JavaScript] -- "HTTP + JSON" --> C[REST controllers]
    C --> R[Spring Data repositories]
    R -- SQL --> D[(H2 database<br>data/ folder)]
```

1. The page in the browser sends requests to the REST API with `fetch`.
2. The controllers check the input and handle the request.
3. The repositories read and write the data with SQL queries created by Spring Data JPA.
4. H2 saves the data in the `data/` folder.

### Database

```mermaid
erDiagram
    INCIDENTS ||--o{ INCIDENT_NOTES : has
    INCIDENTS {
        bigint id PK
        varchar title
        varchar description
        enum type
        enum severity
        enum status
        timestamp created_at
    }
    INCIDENT_NOTES {
        bigint id PK
        bigint incident_id FK
        varchar content
        timestamp created_at
    }
```

Deleting an incident also deletes its notes.

### Project structure

```text
src/main/java/pl/vistula/incidents/   Backend: entities, repositories, controllers
src/main/resources/static/            Frontend: index.html, style.css, app.js, notes.js
src/main/resources/application.properties   Database settings
docs/screenshots/                     Screenshots
```

## How to run

You need **Java 21** and **Git**. Maven is not needed, because the wrapper downloads it. Check your Java version with `java -version`.

```bash
git clone https://github.com/zeynep74037/security-incident-tracker.git
cd security-incident-tracker
```

**macOS / Linux**

```bash
./mvnw spring-boot:run
```

**Windows (PowerShell)**

```powershell
.\mvnw.cmd spring-boot:run
```

Wait for the line `Started SecurityIncidentTrackerApplication`, then open <http://localhost:8080>. Press `Ctrl + C` to stop the application.

The database is created automatically at the first start. To start again with an empty database, stop the application and delete the `data` folder.

## REST API

| Method | Address | Description |
|---|---|---|
| GET | `/api/incidents` | List incidents. Optional filters: `status`, `severity` |
| GET | `/api/incidents/{id}` | Get one incident |
| POST | `/api/incidents` | Create an incident |
| PUT | `/api/incidents/{id}` | Update an incident |
| DELETE | `/api/incidents/{id}` | Delete an incident and its notes |
| GET | `/api/incidents/stats` | Get the statistics |
| GET | `/api/incidents/{id}/notes` | List the notes of an incident |
| POST | `/api/incidents/{id}/notes` | Add a note |
| DELETE | `/api/incidents/{id}/notes/{noteId}` | Delete a note |

Allowed values:

- `type`: `PHISHING`, `MALWARE`, `DATA_LEAK`, `UNAUTHORIZED_ACCESS`, `OTHER`
- `severity`: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`
- `status`: `OPEN`, `IN_PROGRESS`, `RESOLVED`

### Examples

The commands below are for macOS and Linux.

Create an incident:

```bash
curl -X POST http://localhost:8080/api/incidents \
  -H "Content-Type: application/json" \
  -d '{"title":"Fake bank email","description":"A user clicked the link","type":"PHISHING","severity":"HIGH","status":"OPEN"}'
```

Response (`201 Created`):

```json
{
  "id": 1,
  "title": "Fake bank email",
  "description": "A user clicked the link",
  "type": "PHISHING",
  "severity": "HIGH",
  "status": "OPEN",
  "createdAt": "2026-12-31T14:54:35.824754Z"
}
```

List open incidents with high severity:

```bash
curl "http://localhost:8080/api/incidents?status=OPEN&severity=HIGH"
```

Add a note to incident 1:

```bash
curl -X POST http://localhost:8080/api/incidents/1/notes \
  -H "Content-Type: application/json" \
  -d '{"content":"Reset the user password"}'
```

Get the statistics:

```bash
curl http://localhost:8080/api/incidents/stats
```

```json
{"total":3,"open":1,"inProgress":1,"resolved":1,"critical":1}
```

Errors: `400` means that the input is not valid, `404` means that the incident or note does not exist.

## Team work

| Student | Contribution |
|---|---|
| Zeynep Nur Özkara (74037) | Project setup, incident REST API and database, filters, statistics, screenshots |
| Ayşe Berfin Erdem (71581) | Web interface, incident notes (backend and frontend), README |

We worked on separate branches and merged our work with [pull requests](https://github.com/zeynep74037/security-incident-tracker/pulls?q=is%3Apr). Each pull request was merged by the other team member.

We used Claude, an AI assistant, to help us write the code and the documentation. We ran and tested the application on macOS and Windows.

## Limitations

The application has no login, so it is meant to be used on a local computer.
