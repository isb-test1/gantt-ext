import { useEffect, useState } from "react";
import type { Settings } from "../shared/types";
import { sendMessage } from "../shared/messaging";
import "./options.css";

const defaultSettings: Settings = {
  workspaceName: "Workspace",
  showCompleted: true,
  syncEnabled: false
};

export const App = () => {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const response = await sendMessage({ type: "settings:get" });
      if (response?.ok && response.payload) {
        setSettings(response.payload as Settings);
      }
    };

    void load();
  }, []);

  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const saveSettings = async () => {
    await sendMessage({ type: "settings:set", payload: settings });
    setStatus("Saved settings to chrome.storage.sync");
    window.setTimeout(() => setStatus(null), 2000);
  };

  return (
    <div className="options-shell">
      <header>
        <h1>Signup Planner Settings</h1>
        <p>Configure workspace preferences and sync behavior.</p>
      </header>

      <section className="card">
        <label>
          Workspace name
          <input
            type="text"
            value={settings.workspaceName}
            onChange={(event) => updateSetting("workspaceName", event.target.value)}
          />
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={settings.showCompleted}
            onChange={(event) =>
              updateSetting("showCompleted", event.target.checked)
            }
          />
          Show completed tasks
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={settings.syncEnabled}
            onChange={(event) => updateSetting("syncEnabled", event.target.checked)}
          />
          Enable background sync
        </label>

        <button type="button" onClick={saveSettings}>
          Save settings
        </button>
        {status ? <p className="status">{status}</p> : null}
      </section>
    </div>
  );
};
