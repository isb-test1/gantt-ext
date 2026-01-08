import type { Settings, Task } from "./types";

export type RuntimeMessage =
  | { type: "tasks:get" }
  | { type: "tasks:set"; payload: Task[] }
  | { type: "settings:get" }
  | { type: "settings:set"; payload: Settings }
  | { type: "sync:request" };

export type RuntimeResponse =
  | { ok: true; payload?: Task[] | Settings | null }
  | { ok: false; error: string };

export const sendMessage = (message: RuntimeMessage) =>
  chrome.runtime.sendMessage<RuntimeMessage, RuntimeResponse>(message);
