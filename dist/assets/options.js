const root = document.getElementById("root");

const render = (settings) => {
  root.innerHTML = `
    <div class="options-shell">
      <header>
        <h1>Signup Planner Settings</h1>
        <p>Configure workspace preferences and sync behavior.</p>
      </header>
      <section class="card">
        <label>
          Workspace name
          <input id="workspaceName" type="text" value="${settings.workspaceName}" />
        </label>
        <label class="checkbox">
          <input id="showCompleted" type="checkbox" ${
            settings.showCompleted ? "checked" : ""
          } />
          Show completed tasks
        </label>
        <label class="checkbox">
          <input id="syncEnabled" type="checkbox" ${
            settings.syncEnabled ? "checked" : ""
          } />
          Enable background sync
        </label>
        <button id="saveSettings" type="button">Save settings</button>
        <p class="status" id="statusMessage"></p>
      </section>
    </div>
  `;

  const status = document.getElementById("statusMessage");

  document.getElementById("saveSettings").addEventListener("click", async () => {
    const updated = {
      workspaceName: document.getElementById("workspaceName").value,
      showCompleted: document.getElementById("showCompleted").checked,
      syncEnabled: document.getElementById("syncEnabled").checked
    };

    await chrome.runtime.sendMessage({ type: "settings:set", payload: updated });
    status.textContent = "Saved settings to chrome.storage.sync";
    window.setTimeout(() => {
      status.textContent = "";
    }, 2000);
  });
};

const load = async () => {
  const fallback = {
    workspaceName: "Workspace",
    showCompleted: true,
    syncEnabled: false
  };

  try {
    const response = await chrome.runtime.sendMessage({ type: "settings:get" });
    if (response?.ok && response.payload) {
      render(response.payload);
      return;
    }
  } catch (error) {
    console.warn("Unable to load settings", error);
  }

  render(fallback);
};

void load();
