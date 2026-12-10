import { describe, expect, it } from "vitest";

import {
  createTask,
  getTaskCounts,
  getVisibleTasks,
  parseSavedTasks,
  type Task,
} from "@/lib/task-tracker";

const sampleTasks: Task[] = [
  { id: "1", title: "Plan the day", priority: "High", completed: false },
  { id: "2", title: "Reply to email", priority: "Medium", completed: true },
  { id: "3", title: "Take a walk", priority: "Low", completed: false },
];

describe("daily task rules", () => {
  it("creates a trimmed task with the selected priority and an active status", () => {
    expect(createTask("  Plan the day  ", "High", "new-task")).toEqual({
      id: "new-task",
      title: "Plan the day",
      priority: "High",
      completed: false,
    });
  });

  it("does not create a task when its title is blank", () => {
    expect(createTask("   ", "Medium", "new-task")).toBeNull();
  });

  it("filters all, active, and completed tasks", () => {
    expect(getVisibleTasks(sampleTasks, "All")).toHaveLength(3);
    expect(getVisibleTasks(sampleTasks, "Active").map((task) => task.id)).toEqual(["1", "3"]);
    expect(getVisibleTasks(sampleTasks, "Completed").map((task) => task.id)).toEqual(["2"]);
  });

  it("counts total and completed tasks", () => {
    expect(getTaskCounts(sampleTasks)).toEqual({ total: 3, completed: 1 });
  });

  it("loads valid saved tasks and ignores malformed saved data", () => {
    expect(parseSavedTasks(JSON.stringify(sampleTasks))).toEqual(sampleTasks);
    expect(parseSavedTasks("not json")).toEqual([]);
    expect(parseSavedTasks(JSON.stringify([{ id: "bad", title: "Missing fields" }]))).toEqual([]);
  });
});