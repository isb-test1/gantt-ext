import type { Settings, Task } from "./types";

const TASKS_KEY = "tasks";
const SETTINGS_KEY = "settings";

const defaultSettings: Settings = {
  workspaceName: "Workspace",
  showCompleted: true,
  syncEnabled: false
};

export const taskStorage = {
  async getAll(): Promise<Task[]> {
    const result = await chrome.storage.local.get(TASKS_KEY);
    return (result[TASKS_KEY] as Task[]) ?? [];
  },
  async setAll(tasks: Task[]): Promise<void> {
    await chrome.storage.local.set({ [TASKS_KEY]: tasks });
  },
  async add(task: Task): Promise<void> {
    const tasks = await taskStorage.getAll();
    tasks.push(task);
    await taskStorage.setAll(tasks);
  },
  async update(task: Task): Promise<void> {
    const tasks = await taskStorage.getAll();
    const index = tasks.findIndex((item) => item.id === task.id);
    if (index >= 0) {
      tasks[index] = task;
      await taskStorage.setAll(tasks);
    }
  },
  async remove(taskId: string): Promise<void> {
    const tasks = await taskStorage.getAll();
    await taskStorage.setAll(tasks.filter((task) => task.id !== taskId));
  }
};

export const settingsStorage = {
  async get(): Promise<Settings> {
    const result = await chrome.storage.sync.get(SETTINGS_KEY);
    return { ...defaultSettings, ...(result[SETTINGS_KEY] as Settings) };
  },
  async set(settings: Settings): Promise<void> {
    await chrome.storage.sync.set({ [SETTINGS_KEY]: settings });
  }
};
