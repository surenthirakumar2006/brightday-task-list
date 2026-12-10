import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, ListTodo, Moon, Plus, Sun, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  createTask,
  getTaskCounts,
  getVisibleTasks,
  parseSavedTasks,
  type Task,
  type TaskFilter,
  type TaskPriority,
} from "@/lib/task-tracker";

const TASKS_STORAGE_KEY = "taskwell-tasks-v1";
const THEME_STORAGE_KEY = "taskwell-theme-v1";
const filters: TaskFilter[] = ["All", "Active", "Completed"];
const priorities: TaskPriority[] = ["High", "Medium", "Low"];

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Taskwell — Daily Task Tracker" },
      {
        name: "description",
        content: "A focused daily task list with priorities, progress, and saved tasks.",
      },
      { property: "og:title", content: "Taskwell — Daily Task Tracker" },
      {
        property: "og:description",
        content: "A focused daily task list with priorities, progress, and saved tasks.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function Index() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskFilter>("All");
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [tasksLoaded, setTasksLoaded] = useState(false);
  const [themeLoaded, setThemeLoaded] = useState(false);

  useEffect(() => {
    try {
      setTasks(parseSavedTasks(window.localStorage.getItem(TASKS_STORAGE_KEY)));
    } catch {
      setTasks([]);
    }
    setTasksLoaded(true);

    try {
      setTheme(window.localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light");
    } catch {
      setTheme("light");
    }
    setThemeLoaded(true);
  }, []);

  useEffect(() => {
    if (!tasksLoaded) return;
    try {
      window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // The list remains usable if browser storage is unavailable or full.
    }
  }, [tasks, tasksLoaded]);

  useEffect(() => {
    if (!themeLoaded) return;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // The theme can still be changed for the current visit.
    }
  }, [theme, themeLoaded]);

  const counts = useMemo(() => getTaskCounts(tasks), [tasks]);
  const visibleTasks = useMemo(() => getVisibleTasks(tasks, filter), [tasks, filter]);
  const completion = counts.total === 0 ? 0 : Math.round((counts.completed / counts.total) * 100);

  function handleAddTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const task = createTask(newTaskTitle, priority, crypto.randomUUID());
    if (!task) return;
    setTasks((currentTasks) => [task, ...currentTasks]);
    setNewTaskTitle("");
  }

  function toggleTask(taskId: string, completed: boolean) {
    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? { ...task, completed } : task)),
    );
  }

  function deleteTask(taskId: string) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));
  }

  return (
    <main className={`task-app${theme === "dark" ? " dark" : ""}`}>
      <div className="task-wrap">
        <header className="task-topbar">
          <div className="task-brand">
            <span className="task-brand-mark" aria-hidden="true">
              <ListTodo />
            </span>
            <span className="task-brand-name">Taskwell</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="task-theme-toggle"
            onClick={() => setTheme((currentTheme) => (currentTheme === "light" ? "dark" : "light"))}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
          </Button>
        </header>

        <section className="task-intro" aria-labelledby="page-title">
          <p className="task-eyebrow">YOUR DAILY SPACE</p>
          <h1 id="page-title">Make room for what matters.</h1>
          <p className="task-subtitle">A little progress, one task at a time.</p>
        </section>

        <section className="task-panel" aria-label="Daily task list">
          <div className="task-panel-heading">
            <div>
              <h2>Today’s tasks</h2>
              <p className="task-count-copy" aria-live="polite">
                {counts.total === 0
                  ? "A fresh page is a good place to start."
                  : `${counts.total} ${counts.total === 1 ? "task" : "tasks"} · ${counts.completed} completed`}
              </p>
            </div>
            <div className="task-progress" aria-label={`${completion}% of tasks completed`}>
              <span className="task-progress-value">{completion}%</span>
              <span className="task-progress-label">complete</span>
            </div>
          </div>

          <div className="task-progress-track" aria-hidden="true">
            <span className="task-progress-fill" style={{ width: `${completion}%` }} />
          </div>

          <form className="task-form" onSubmit={handleAddTask}>
            <label className="sr-only" htmlFor="new-task">New task</label>
            <Input
              id="new-task"
              className="task-input"
              value={newTaskTitle}
              onChange={(event) => setNewTaskTitle(event.target.value)}
              placeholder="What needs to get done?"
              autoComplete="off"
            />
            <label className="sr-only" htmlFor="task-priority">Task priority</label>
            <select
              id="task-priority"
              className="task-priority-select"
              value={priority}
              onChange={(event) => setPriority(event.target.value as TaskPriority)}
              aria-label="Task priority"
            >
              {priorities.map((item) => (
                <option key={item} value={item}>{item} priority</option>
              ))}
            </select>
            <Button type="submit" className="task-add-button">
              <Plus aria-hidden="true" />
              <span>Add task</span>
            </Button>
          </form>

          <div className="task-list-toolbar">
            <div className="task-filters" role="group" aria-label="Filter tasks">
              {filters.map((item) => (
                <Button
                  key={item}
                  type="button"
                  variant="ghost"
                  size="sm"
                  className={`task-filter-button${filter === item ? " is-selected" : ""}`}
                  aria-pressed={filter === item}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
            <span className="task-total-label">
              <CheckCircle2 aria-hidden="true" />
              {counts.completed} of {counts.total} done
            </span>
          </div>

          <ul className="task-list" aria-live="polite">
            {!tasksLoaded ? (
              <li className="task-empty-state">Loading your tasks…</li>
            ) : visibleTasks.length === 0 ? (
              <li className="task-empty-state">
                <span className="task-empty-icon" aria-hidden="true"><ListTodo /></span>
                <strong>{tasks.length === 0 ? "Your list is clear" : `No ${filter.toLowerCase()} tasks`}</strong>
                <span>{tasks.length === 0 ? "Add your first task above and get started." : "Try another filter to see your tasks."}</span>
              </li>
            ) : (
              visibleTasks.map((task) => (
                <li className={`task-row${task.completed ? " is-completed" : ""}`} key={task.id}>
                  <Checkbox
                    checked={task.completed}
                    onCheckedChange={(checked) => toggleTask(task.id, checked === true)}
                    aria-label={`${task.completed ? "Mark as active" : "Complete"}: ${task.title}`}
                    className="task-checkbox"
                  />
                  <span className="task-row-title">{task.title}</span>
                  <span className={`task-priority-badge priority-${task.priority.toLowerCase()}`}>
                    <span className="task-priority-dot" aria-hidden="true" />
                    {task.priority}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="task-delete-button"
                    onClick={() => deleteTask(task.id)}
                    aria-label={`Delete ${task.title}`}
                    title={`Delete ${task.title}`}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </li>
              ))
            )}
          </ul>

          <footer className="task-panel-footer">
            <span>{counts.total - counts.completed} left to do</span>
            <span>Small steps add up.</span>
          </footer>
        </section>

        <footer className="task-page-footer">A calmer way to keep your day moving.</footer>
      </div>
    </main>
  );
}
