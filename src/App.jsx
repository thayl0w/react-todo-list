import { useState } from "react";
import "./App.css";

const storageKey = "portfolio-tasks-v1";

function readTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(saved) ? saved.filter((task) => task && typeof task.id === "string" && typeof task.text === "string" && typeof task.completed === "boolean") : [];
  } catch { return []; }
}

export default function App() {
  const [tasks, setTasks] = useState(readTasks);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [status, setStatus] = useState("");
  const remaining = tasks.filter((task) => !task.completed).length;
  const visible = tasks.filter((task) => filter === "All" || (filter === "Completed" ? task.completed : !task.completed));

  function saveTasks(nextTasks, message) {
    setTasks(nextTasks);
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextTasks));
      setStatus(message);
    } catch { setStatus(`${message} Browser storage is unavailable, so changes will last only until you close or reload this page.`); }
  }

  function addTask(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    saveTasks([...tasks, { id: crypto.randomUUID(), text: draft.trim(), completed: false }], "Task added.");
    setDraft("");
    setFilter("All");
  }

  return (
    <main className="task-app">
      <header className="task-header">
        <p className="eyebrow">A LITTLE FOCUS, EVERY DAY</p>
        <h1>My tasks<span>.</span></h1>
        <p>A clear place for what’s next.</p>
      </header>
      <section className="task-panel" aria-label="Task manager">
        <form className="add-task" onSubmit={addTask}>
          <label htmlFor="new-task">What would you like to get done?</label>
          <div><input id="new-task" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Add a task…" maxLength={300} autoComplete="off" /><button disabled={!draft.trim()}>Add task</button></div>
        </form>
        <div className="task-toolbar">
          <div className="task-filters" role="group" aria-label="Filter tasks">
            {["All", "Active", "Completed"].map((label) => <button key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>)}
          </div>
          <span>{remaining} {remaining === 1 ? "task" : "tasks"} left</span>
        </div>
        <ul className="task-list">
          {visible.map((task) => (
            <li key={task.id} className={task.completed ? "completed" : ""}>
              {editingId === task.id ? (
                <form className="edit-task" onSubmit={(event) => { event.preventDefault(); if (!editText.trim()) return; saveTasks(tasks.map((item) => item.id === task.id ? { ...item, text: editText.trim() } : item), "Task updated."); setEditingId(null); }}>
                  <input aria-label="Edit task" value={editText} onChange={(event) => setEditText(event.target.value)} maxLength={300} autoFocus />
                  <button disabled={!editText.trim()}>Save</button><button type="button" className="subtle" onClick={() => setEditingId(null)}>Cancel</button>
                </form>
              ) : (
                <>
                  <label className="task-content"><input type="checkbox" checked={task.completed} onChange={() => saveTasks(tasks.map((item) => item.id === task.id ? { ...item, completed: !item.completed } : item), task.completed ? "Task reopened." : "Task completed.")} /><span>{task.text}</span></label>
                  <div className="task-actions"><button className="subtle" aria-label={`Edit ${task.text}`} onClick={() => { setEditingId(task.id); setEditText(task.text); }}>Edit</button><button className="subtle delete" aria-label={`Delete ${task.text}`} onClick={() => saveTasks(tasks.filter((item) => item.id !== task.id), "Task deleted.")}>Delete</button></div>
                </>
              )}
            </li>
          ))}
        </ul>
        {!visible.length && <div className="empty-state"><strong>{tasks.length ? "Nothing here yet." : "Make room for a good day."}</strong><p>{tasks.length ? `No ${filter.toLowerCase()} tasks to show.` : "Add your first task above to get started."}</p></div>}
        <p className="task-status" role="status">{status}</p>
      </section>
      <footer className="task-footer">Your tasks stay in this browser. No account needed.</footer>
    </main>
  );
}
