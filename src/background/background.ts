import { settingsStorage, taskStorage } from "../shared/storage";
import type { RuntimeMessage, RuntimeResponse } from "../shared/messaging";

const syncTasksWithServer = async () => {
  const tasks = await taskStorage.getAll();
  return tasks;
};

const syncSettingsWithServer = async () => {
  const settings = await settingsStorage.get();
  return settings;
};

chrome.runtime.onInstalled.addListener(() => {
  if (chrome.sidePanel?.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  }
});

chrome.runtime.onMessage.addListener(
  (
    message: RuntimeMessage,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response: RuntimeResponse) => void
  ) => {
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
  }
);
