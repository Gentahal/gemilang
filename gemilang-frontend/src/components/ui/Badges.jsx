const PROJECT_STATUS_STYLES = {
  Planning: {
    pill: "bg-slate-100 text-slate-700 border-slate-200/80",
    dot: "bg-slate-400",
    bar: "bg-slate-500",
  },
  "In Progress": {
    pill: "bg-indigo-50 text-indigo-700 border-indigo-200/70",
    dot: "bg-indigo-500",
    bar: "bg-indigo-600",
  },
  "On Hold": {
    pill: "bg-amber-50 text-amber-800 border-amber-200/70",
    dot: "bg-amber-500",
    bar: "bg-amber-500",
  },
  Completed: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    dot: "bg-emerald-500",
    bar: "bg-emerald-600",
  },
};

const TASK_STATUS_STYLES = {
  "To Do": {
    pill: "bg-slate-100 text-slate-700 border-slate-200/80",
    dot: "bg-slate-400",
  },
  "In Progress": {
    pill: "bg-blue-50 text-blue-700 border-blue-200/70",
    dot: "bg-blue-500",
  },
  Review: {
    pill: "bg-violet-50 text-violet-700 border-violet-200/70",
    dot: "bg-violet-500",
  },
  Done: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    dot: "bg-emerald-500",
  },
};

const PRIORITY_STYLES = {
  Low: "bg-slate-100 text-slate-600 border-slate-200/70",
  Medium: "bg-amber-50 text-amber-800 border-amber-200/70",
  High: "bg-orange-50 text-orange-700 border-orange-200/70",
  Urgent: "bg-rose-50 text-rose-700 border-rose-200/80",
};

export function ProjectStatusBadge({ status }) {
  const style =
    PROJECT_STATUS_STYLES[status] || PROJECT_STATUS_STYLES.Planning;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${style.pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      <span>{status}</span>
    </span>
  );
}

export function TaskStatusBadge({ status }) {
  const style = TASK_STATUS_STYLES[status] || TASK_STATUS_STYLES["To Do"];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${style.pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      <span>{status}</span>
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const cls = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${cls}`}
    >
      {priority}
    </span>
  );
}
