const notesDialog = document.getElementById("notes-dialog");
const notesList = document.getElementById("notes-list");
const noteForm = document.getElementById("note-form");
const noteContent = document.getElementById("note-content");
const notesMessage = document.getElementById("notes-message");

// Address of the notes of the opened incident
let notesUrl = null;

async function openNotes(incident) {
  notesUrl = API_URL + "/" + incident.id + "/notes";
  document.getElementById("notes-title").textContent = "Notes: " + incident.title;
  noteForm.reset();
  notesList.replaceChildren();
  notesDialog.showModal();
  await runNoteAction(loadNotes);
}

async function loadNotes() {
  const notes = await callApi(notesUrl);
  notesList.replaceChildren();
  notes.forEach(showNote);
  document.getElementById("notes-empty").hidden = notes.length > 0;
}

function showNote(note) {
  const item = document.createElement("li");

  const text = document.createElement("div");
  text.className = "note-text";
  text.textContent = note.content;

  const date = document.createElement("small");
  date.textContent = new Date(note.createdAt).toLocaleString("en-GB");

  item.append(text, date);
  addButton(item, "Delete note", "danger", () => runNoteAction(async () => {
    await callApi(notesUrl + "/" + note.id, "DELETE");
    await loadNotes();
  }));
  notesList.append(item);
}

// Runs an action and shows the error in the dialog if it fails
async function runNoteAction(action) {
  notesMessage.textContent = "";
  try {
    await action();
  } catch (error) {
    notesMessage.textContent = "Something went wrong. " + error.message;
  }
}

noteForm.addEventListener("submit", event => {
  event.preventDefault();
  const content = noteContent.value.trim();
  if (!content) {
    notesMessage.textContent = "Please write a note.";
    return;
  }
  runNoteAction(async () => {
    await callApi(notesUrl, "POST", { content });
    noteForm.reset();
    await loadNotes();
  });
});

document.getElementById("notes-close").addEventListener("click", () => notesDialog.close());
