import React from "react";

export const Gantt = ({ tasks = [] }) => {
  return (
    <div className="svar-gantt">
      <div className="svar-gantt__header">
        <span>Task</span>
        <span>Start</span>
        <span>Duration</span>
        <span>Progress</span>
      </div>
      <div className="svar-gantt__body">
        {tasks.map((task) => (
          <div className="svar-gantt__row" key={task.id}>
            <span>{task.text}</span>
            <span>{task.start_date}</span>
            <span>{task.duration}d</span>
            <span>{Math.round((task.progress ?? 0) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};
