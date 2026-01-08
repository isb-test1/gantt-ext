export type Task = {
  id: string;
  projectId: string;
  title: string;
  startDate: string;
  endDate: string;
  progress: number;
  plannedHours: number;
  actualHours: number;
  assignee?: string;
  notes?: string;
};

export type Project = {
  id: string;
  name: string;
  color?: string;
};

export type Settings = {
  workspaceName: string;
  showCompleted: boolean;
  syncEnabled: boolean;
};
