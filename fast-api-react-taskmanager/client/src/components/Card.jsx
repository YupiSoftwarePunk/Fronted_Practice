import { useEffect, useState } from "react";
import { EditTaskCard } from "./EditTaskCard";

const ALLOWED_CARD_COLORS = ["black", "blue", "yellow", "pink", "red", "green"];

const getCardColorClass = (color) => {
  return ALLOWED_CARD_COLORS.includes(color) ? `card--${color}` : "";
};

const formatDayAndMonth = (rawDate, locale = "ru-RU") => {
  if (!rawDate) return "";

  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) {
    return String(rawDate);
  }

  const day = new Intl.DateTimeFormat(locale, { day: "numeric" }).format(date);
  const month = new Intl.DateTimeFormat(locale, { month: "long" }).format(date);

  return `${day} ${month}`;
};

const isTaskOverdue = (task, rawDate) => {
  if (typeof task.is_overdue === "boolean") {
    return task.is_overdue;
  }
  if (typeof task.overdue === "boolean") {
    return task.overdue;
  }
  if (!rawDate) {
    return false;
  }

  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return false;
  }

  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(String(rawDate).trim());
  const deadlineTime = isDateOnly
    ? new Date(
        parsed.getFullYear(),
        parsed.getMonth(),
        parsed.getDate(),
        23,
        59,
        59,
        999
      ).getTime()
    : parsed.getTime();

  return deadlineTime < Date.now();
};

const hasRepeatingDays = (task) => {
  if (task.repeating_days && typeof task.repeating_days === "object") {
    return Object.values(task.repeating_days).some(Boolean);
  }
  return false;
};

export const Card = ({ task, onTaskDeleted }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentTask, setCurrentTask] = useState(task);
  const [isDeleted, setIsDeleted] = useState(false);

  useEffect(() => {
    setCurrentTask(task);
    setIsDeleted(false);
  }, [task]);

  if (isDeleted) {
    return null;
  }

  if (isEditing) {
    return (
      <EditTaskCard
        task={currentTask}
        onClose={() => setIsEditing(false)}
        onSaved={(updatedTask) => {
          setCurrentTask(updatedTask);
        }}
        onDeleted={(taskId) => {
          setIsDeleted(true);
          if (typeof onTaskDeleted === "function") {
            onTaskDeleted(taskId);
          }
        }}
      />
    );
  }

  const rawDeadline =
    currentTask.deadline || currentTask.due_date || currentTask.date;
  const colorClass = getCardColorClass(currentTask.color);
  const isRepeating = Boolean(
    currentTask.is_repeating ||
      currentTask.repeating ||
      hasRepeatingDays(currentTask)
  );
  const isOverdue = isTaskOverdue(currentTask, rawDeadline);
  const isFavorite = Boolean(currentTask.is_favorite || currentTask.favorite);
  const isArchive = Boolean(currentTask.is_archived || currentTask.archived);
  const deadlineText = formatDayAndMonth(rawDeadline, "ru-RU");
  const taskText =
    currentTask.text || currentTask.title || currentTask.description || "";

  const cardClasses = [
    "card",
    colorClass,
    isRepeating ? "card--repeat" : "",
    isOverdue ? "card--deadline" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={cardClasses}>
      <div className="card__form">
        <div className="card__inner">
          <div className="card__control">
            <button
              type="button"
              className="card__btn card__btn--edit"
              onClick={() => setIsEditing(true)}
            >
              edit
            </button>
            <button
              type="button"
              className={`card__btn card__btn--archive ${
                isArchive ? "card__btn--disabled" : ""
              }`}
            >
              archive
            </button>
            <button
              type="button"
              className={`card__btn card__btn--favorites ${
                isFavorite ? "" : "card__btn--disabled"
              }`}
            >
              favorites
            </button>
          </div>

          <div className="card__color-bar">
            <svg className="card__color-bar-wave" width="100%" height="10">
              <use xlinkHref="#wave"></use>
            </svg>
          </div>

          <div className="card__textarea-wrap">
            <p className="card__text">{taskText}</p>
          </div>

          <div className="card__settings">
            <div className="card__details">
              {deadlineText && (
                <div className="card__dates">
                  <div className="card__date-deadline">
                    <p className="card__input-deadline-wrap">
                      <span className="card__date">{deadlineText}</span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};