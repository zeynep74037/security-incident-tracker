const API_URL = "/api/incidents";

const form = document.getElementById("incident-form");
const list = document.getElementById("incident-list");
const message = document.getElementById("message");
const cancelButton = document.getElementById("cancel-button");
const filterStatus = document.getElementById("filter-status");
const filterSeverity = document.getElementById("filter-severity");
const fields = ["title", "description", "type", "severity", "status"];

// null = we are adding a new incident, a number = we are editing that incident
let editingId = null;

// Sends a request to the backend and returns the JSON answer
async function callApi(url, method = "GET", body = null) {
  const options = { method };
  if (body) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error("Request failed (" + response.status + ")");
  }
  return response.status === 204 ? null : response.json();
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.className = isError ? "error" : "";
}

// DATA_LEAK -> Data leak
function readable(value) {
  const text = value.replaceAll("_", " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// textContent is used instead of innerHTML, so user input cannot run as code (XSS)
function addCell(row, text) {
  const cell = row.insertCell();
  cell.textContent = text;
  return cell;
}

function addButton(cell, text, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.className = className;
  button.addEventListener("click", onClick);
  cell.append(button);
}

function showIncident(incident) {
  const row = list.insertRow();

  const titleCell = addCell(row, incident.title);
  if (incident.description) {
    const description = document.createElement("div");
    description.className = "description";
    description.textContent = incident.description;
    titleCell.append(description);
  }

  addCell(row, readable(incident.type));

  const badge = document.createElement("span");
  badge.className = "badge " + incident.severity;
  badge.textContent = readable(incident.severity);
  row.insertCell().append(badge);

  addCell(row, readable(incident.status));
  addCell(row, new Date(incident.createdAt).toLocaleDateString("en-GB"));

  const actions = row.insertCell();
  actions.className = "nowrap";
  addButton(actions, "Notes", "secondary", () => openNotes(incident));
  addButton(actions, "Edit", "secondary", () => startEdit(incident));
  addButton(actions, "Delete", "danger", () => deleteIncident(incident));
}

async function loadIncidents() {
  try {
    // Example: /api/incidents?status=OPEN&severity=HIGH
    const filters = new URLSearchParams();
    if (filterStatus.value) filters.set("status", filterStatus.value);
    if (filterSeverity.value) filters.set("severity", filterSeverity.value);

    const incidents = await callApi(API_URL + "?" + filters);
    list.replaceChildren();
    incidents.forEach(showIncident);

    const empty = document.getElementById("empty");
    empty.hidden = incidents.length > 0;
    empty.textContent = filters.size > 0
      ? "No incidents match these filters."
      : "No incidents yet. Add the first one with the form.";

    const stats = await callApi(API_URL + "/stats");
    for (const name in stats) {
      document.getElementById("stat-" + name).textContent = stats[name];
    }
  } catch (error) {
    showMessage("Could not load incidents. " + error.message, true);
  }
}

function startEdit(incident) {
  editingId = incident.id;
  fields.forEach(name => document.getElementById(name).value = incident[name] ?? "");
  document.getElementById("form-title").textContent = "Edit incident";
  document.getElementById("save-button").textContent = "Save changes";
  cancelButton.hidden = false;
  showMessage("");
  document.getElementById("title").focus();
}

function resetForm() {
  editingId = null;
  form.reset();
  document.getElementById("form-title").textContent = "New incident";
  document.getElementById("save-button").textContent = "Add incident";
  cancelButton.hidden = true;
}

async function deleteIncident(incident) {
  if (!confirm('Delete "' + incident.title + '"?')) return;
  try {
    await callApi(API_URL + "/" + incident.id, "DELETE");
    if (editingId === incident.id) resetForm();
    showMessage("Incident deleted.");
    await loadIncidents();
  } catch (error) {
    showMessage("Could not delete the incident. " + error.message, true);
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const data = {};
  fields.forEach(name => data[name] = document.getElementById(name).value.trim());
  if (!data.title) {
    showMessage("Please write a title.", true);
    return;
  }
  try {
    if (editingId === null) {
      await callApi(API_URL, "POST", data);
      showMessage("Incident added.");
    } else {
      await callApi(API_URL + "/" + editingId, "PUT", data);
      showMessage("Changes saved.");
    }
    resetForm();
    await loadIncidents();
  } catch (error) {
    showMessage("Could not save the incident. " + error.message, true);
  }
});

filterStatus.addEventListener("change", loadIncidents);
filterSeverity.addEventListener("change", loadIncidents);

cancelButton.addEventListener("click", () => {
  resetForm();
  showMessage("");
});

loadIncidents();
