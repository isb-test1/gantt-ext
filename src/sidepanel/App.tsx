import { useEffect, useMemo, useState } from "react";
import { Gantt, type Task as GanttTask } from "gantt-task-react";
import "gantt-task-react/dist/index.css";

import type { Project, Task } from "../shared/types";
import { sendMessage } from "../shared/messaging";
import "./sidepanel.css";

const toLocalYMD = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const sampleProjects: Project[] = [
  { id: "proj-core", name: "Core Platform", color: "#4f46e5" },
  { id: "proj-growth", name: "Growth Launch", color: "#0ea5e9" }
];

const sampleTasks: Task[] = [
  {
    id: "task-1",
    projectId: "proj-core",
    title: "Auth flow kickoff",
    startDate: "2024-07-01",
    endDate: "2024-07-05",
    progress: 55,
    plannedHours: 24,
    actualHours: 18,
    assignee: "Alex",
    notes: "Confirm OAuth scopes and refresh handling."
  },
  {
    id: "task-2",
    projectId: "proj-core",
    title: "Schema sync",
    startDate: "2024-07-06",
    endDate: "2024-07-12",
    progress: 25,
    plannedHours: 32,
    actualHours: 12,
    assignee: "Riley",
    notes: "Backfill on migration and run indexing."
  },
  {
    id: "task-3",
    projectId: "proj-growth",
    title: "Launch messaging",
    startDate: "2024-07-08",
    endDate: "2024-07-15",
    progress: 10,
    plannedHours: 18,
    actualHours: 3,
    assignee: "Maya",
    notes: "Align with GTM on launch copy."
  }
];

const toGanttTasks = (tasks: Task[]): GanttTask[] =>
  tasks.map((task, index) => ({
    id: task.id,
    name: task.title,
    start: new Date(task.startDate),
    end: new Date(task.endDate),
    progress: task.progress,
    type: "task",
    dependencies: [],
    project: task.projectId,
    displayOrder: index + 1
  }));

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(sampleTasks);
  const [workspaceName, setWorkspaceName] = useState("Workspace");

  useEffect(() => {
    const load = async () => {
      const [tasksResponse, settingsResponse] = await Promise.all([
        sendMessage({ type: "tasks:get" }),
        sendMessage({ type: "settings:get" })
      ]);

      if (tasksResponse?.ok && Array.isArray(tasksResponse.payload)) {
        if (tasksResponse.payload.length > 0) {
          setTasks(tasksResponse.payload as Task[]);
        }
      }

      if (settingsResponse?.ok && settingsResponse.payload) {
        const settings = settingsResponse.payload as { workspaceName?: string };
        if (settings.workspaceName) {
          setWorkspaceName(settings.workspaceName);
        }
      }
    };

    void load();
  }, []);

  const totals = useMemo(() => {
    return tasks.reduce(
      (acc, task) => {
        acc.planned += task.plannedHours;
        acc.actual += task.actualHours;
        return acc;
      },
      { planned: 0, actual: 0 }
    );
  }, [tasks]);

  const ganttTasks = useMemo(() => toGanttTasks(tasks), [tasks]);
  const handleDateChange = (updated: GanttTask) => {
    setTasks((prev) => {
      const next = prev.map((task) =>
        task.id === updated.id
          ? {
              ...task,
              startDate: toLocalYMD(updated.start),
              endDate: toLocalYMD(updated.end)
            }
          : task
      );
      void sendMessage({ type: "tasks:set", payload: next });
      return next;
    });
  };

  const handleProgressChange = (updated: GanttTask) => {
    setTasks((prev) => {
      const next = prev.map((task) =>
        task.id === updated.id ? { ...task, progress: updated.progress } : task
      );
      void sendMessage({ type: "tasks:set", payload: next });
      return next;
    });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="workspace-header">
          <p className="eyebrow">Workspace</p>
          <h2>{workspaceName}</h2>
        </div>
        <nav className="nav-links">
          <button type="button">Overview</button>
          <button type="button">Roadmap</button>
          <button type="button">Teams</button>
          <button type="button">Calendar</button>
        </nav>
        <div className="project-section">
          <p className="eyebrow">Projects</p>
          <ul>
            {sampleProjects.map((project) => (
              <li key={project.id}>
                <span className="dot" style={{ background: project.color }} />
                {project.name}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="main-panel">
        <header className="main-header">
          <div>
            <h1>Timeline</h1>
            <p>Active delivery plan for the next sprint.</p>
          </div>
          <button className="primary" type="button">
            Add task
          </button>
        </header>
        <section className="gantt-card">
          <Gantt
            tasks={ganttTasks}
            onDateChange={handleDateChange}
            onProgressChange={handleProgressChange}
          />
        </section>
      </main>

      <aside className="right-panel">
        <section className="card">
          <h3>Planned vs Actual</h3>
          <div className="metrics">
            <div>
              <span>Planned</span>
              <strong>{totals.planned}h</strong>
            </div>
            <div>
              <span>Actual</span>
              <strong>{totals.actual}h</strong>
            </div>
          </div>
          <p className="helper">Tracking variance across delivery milestones.</p>
        </section>

        <section className="card">
          <h3>Task Notes</h3>
          <ul className="notes">
            {tasks.map((task) => (
              <li key={task.id}>
                <strong>{task.title}</strong>
                <span>{task.notes ?? "No notes yet."}</span>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}
