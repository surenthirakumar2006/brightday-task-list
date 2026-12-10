export type TaskPriority = "High" | "Medium" | "Low";
export type TaskFilter = "All" | "Active" | "Completed";

export type Task = {
  id: string;
  title: string;
  priority: TaskPriority;
  completed: boolean;
};

export type TaskCounts = {
  total: number;
  completed: number;
};

const priorities: TaskPriority[] = ["High", "Medium", "Low"];

export function createTask(title: string, priority: TaskPriority, id: string): Task | null {
  const cleanedTitle = title.trim();
  if (!cleanedTitle) return null;

  return { id, title: cleanedTitle, priority, completed: false };
}

export function getVisibleTasks(tasks: Task[], filter: TaskFilter): Task[] {
  if (filter === "Active") return tasks.filter((task) => !task.completed);
  if (filter === "Completed") return tasks.filter((task) => task.completed);
  return tasks;
}

export function getTaskCounts(tasks: Task[]): TaskCounts {
  return {
    total: tasks.length,
    completed: tasks.filter((task) => task.completed).length,
  };
}

export function parseSavedTasks(value: string | null): Task[] {
  if (!value) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item): item is Task => {
      if (typeof item !== "object" || item === null) return false;
      const task = item as Record<string, unknown>;
      return (
        typeof task["id"] === "string" &&
        typeof task["title"] === "string" &&
        priorities.includes(task["priority"] as TaskPriority) &&
        typeof task["completed"] === "boolean"
      );
    });
  } catch {
    return [];
  }
}