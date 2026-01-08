import type { FC } from "react";

type GanttTask = {
  id: string | number;
  text: string;
  start_date: string;
  duration: number;
  progress?: number;
};

export declare const Gantt: FC<{ tasks: GanttTask[] }>;
