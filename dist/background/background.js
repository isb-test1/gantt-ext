const TASKS_KEY = "tasks";
const SETTINGS_KEY = "settings";

const defaultSettings = {
  workspaceName: "Workspace",
  showCompleted: true,
  syncEnabled: false
};

const taskStorage = {
  async getAll() {
    const result = await chrome.storage.local.get(TASKS_KEY);
    return result[TASKS_KEY] ?? [];
  },
  async setAll(tasks) {
    await chrome.storage.local.set({ [TASKS_KEY]: tasks });
  }
};

const settingsStorage = {
  async get() {
    const result = await chrome.storage.sync.get(SETTINGS_KEY);
    return { ...defaultSettings, ...(result[SETTINGS_KEY] ?? {}) };
  },
  async set(settings) {
    await chrome.storage.sync.set({ [SETTINGS_KEY]: settings });
  }
};

const syncTasksWithServer = async () => taskStorage.getAll();
const syncSettingsWithServer = async () => settingsStorage.get();

chrome.runtime.onInstalled.addListener(() => {
  if (chrome.sidePanel?.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const handleMessage = async () => {
    switch (message.type) {
      case "tasks:get": {
        const tasks = await taskStorage.getAll();
        sendResponse({ ok: true, payload: tasks });
        return;
      }
      case "tasks:set": {
        await taskStorage.setAll(message.payload);
        sendResponse({ ok: true, payload: null });
        return;
      }
      case "settings:get": {
        const settings = await settingsStorage.get();
        sendResponse({ ok: true, payload: settings });
        return;
      }
      case "settings:set": {
        await settingsStorage.set(message.payload);
        sendResponse({ ok: true, payload: null });
        return;
      }
      case "sync:request": {
        await Promise.all([syncTasksWithServer(), syncSettingsWithServer()]);
        sendResponse({ ok: true, payload: null });
        return;
      }
      default: {
        sendResponse({ ok: false, error: "Unknown message" });
      }
    }
  };

  void handleMessage();
  return true;
});
