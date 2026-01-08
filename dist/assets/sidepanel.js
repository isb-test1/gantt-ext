const sampleProjects = [
  { id: "proj-core", name: "Core Platform", color: "#4f46e5" },
  { id: "proj-growth", name: "Growth Launch", color: "#0ea5e9" }
];

const sampleTasks = [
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

const root = document.getElementById("root");

const render = (workspaceName, tasks) => {
  const planned = tasks.reduce((sum, task) => sum + task.plannedHours, 0);
  const actual = tasks.reduce((sum, task) => sum + task.actualHours, 0);

  root.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="workspace-header">
          <p class="eyebrow">Workspace</p>
          <h2>${workspaceName}</h2>
        </div>
        <nav class="nav-links">
          <button type="button">Overview</button>
          <button type="button">Roadmap</button>
          <button type="button">Teams</button>
          <button type="button">Calendar</button>
        </nav>
        <div class="project-section">
          <p class="eyebrow">Projects</p>
          <ul>
            ${sampleProjects
              .map(
                (project) => `
              <li>
                <span class="dot" style="background: ${project.color}"></span>
                ${project.name}
              </li>
            `
              )
              .join("")}
          </ul>
        </div>
      </aside>

      <main class="main-panel">
        <header class="main-header">
          <div>
            <h1>Timeline</h1>
            <p>Active delivery plan for the next sprint.</p>
          </div>
          <button class="primary" type="button">Add task</button>
        </header>
        <section class="gantt-card">
          <div class="svar-gantt">
            <div class="svar-gantt__header">
              <span>Task</span>
              <span>Start</span>
              <span>Duration</span>
              <span>Progress</span>
            </div>
            <div class="svar-gantt__body">
              ${tasks
                .map((task) => {
                  const start = new Date(task.startDate);
                  const end = new Date(task.endDate);
                  const duration = Math.max(
                    1,
                    Math.ceil(
                      (end.getTime() - start.getTime()) /
                        (1000 * 60 * 60 * 24)
                    )
                  );
                  return `
                    <div class="svar-gantt__row">
                      <span>${task.title}</span>
                      <span>${task.startDate}</span>
                      <span>${duration}d</span>
                      <span>${task.progress}%</span>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
        </section>
      </main>

      <aside class="right-panel">
        <section class="card">
          <h3>Planned vs Actual</h3>
          <div class="metrics">
            <div>
              <span>Planned</span>
              <strong>${planned}h</strong>
            </div>
            <div>
              <span>Actual</span>
              <strong>${actual}h</strong>
            </div>
          </div>
          <p class="helper">Tracking variance across delivery milestones.</p>
        </section>

        <section class="card">
          <h3>Task Notes</h3>
          <ul class="notes">
            ${tasks
              .map(
                (task) => `
              <li>
                <strong>${task.title}</strong>
                <span>${task.notes ?? "No notes yet."}</span>
              </li>
            `
              )
              .join("")}
          </ul>
        </section>
      </aside>
    </div>
  `;
};

const load = async () => {
  let tasks = sampleTasks;
  let workspaceName = "Workspace";

  if (chrome?.runtime?.sendMessage) {
    try {
      const tasksResponse = await chrome.runtime.sendMessage({ type: "tasks:get" });
      if (tasksResponse?.ok && Array.isArray(tasksResponse.payload)) {
        if (tasksResponse.payload.length > 0) {
          tasks = tasksResponse.payload;
        }
      }

      const settingsResponse = await chrome.runtime.sendMessage({
        type: "settings:get"
      });
      if (settingsResponse?.ok && settingsResponse.payload?.workspaceName) {
        workspaceName = settingsResponse.payload.workspaceName;
      }
    } catch (error) {
      console.warn("Unable to load stored data", error);
    }
  }

  render(workspaceName, tasks);
};

void load();
