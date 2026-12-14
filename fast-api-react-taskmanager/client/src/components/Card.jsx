import { useEffect, useState } from "react";
import { revalidateTasks, usePatchTask } from "../api/tasks";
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

const getArchivedState = (task) => {
  return Boolean(task.is_archived ?? task.archived);
};

const getFavoriteState = (task) => {
  return Boolean(task.is_favorite ?? task.favorite);
};

export const Card = ({ task, onTaskDeleted, onTaskUpdated }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentTask, setCurrentTask] = useState(task);
  const [isDeleted, setIsDeleted] = useState(false);

  const { trigger: patchTask, isMutating: isPatching } = usePatchTask();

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
          if (typeof onTaskUpdated === "function") {
            onTaskUpdated(updatedTask);
          }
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

  const taskId = currentTask.id ?? currentTask.task_id;
  const isArchive = getArchivedState(currentTask);
  const isFavorite = getFavoriteState(currentTask);

  const handleToggleArchive = async () => {
    if (!taskId || isPatching) return;

    const nextArchived = !isArchive;
    const optimisticTask = {
      ...currentTask,
      is_archived: nextArchived,
      archived: nextArchived,
    };

    setCurrentTask(optimisticTask);
    if (typeof onTaskUpdated === "function") {
      onTaskUpdated(optimisticTask);
    }

    try {
      const response = await patchTask({
        taskId,
        data: { is_archived: nextArchived },
      });
      const mergedTask = {
        ...optimisticTask,
        ...(response && typeof response === "object" ? response : {}),
        is_archived:
          response && typeof response.is_archived === "boolean"
            ? response.is_archived
            : nextArchived,
      };
      setCurrentTask(mergedTask);
      if (typeof onTaskUpdated === "function") {
        onTaskUpdated(mergedTask);
      }
      await revalidateTasks();
    } catch {
      setCurrentTask(currentTask);
      if (typeof onTaskUpdated === "function") {
        onTaskUpdated(currentTask);
      }
    }
  };

  const handleToggleFavorite = async () => {
    if (!taskId || isPatching) return;

    const nextFavorite = !isFavorite;
    const optimisticTask = {
      ...currentTask,
      is_favorite: nextFavorite,
      favorite: nextFavorite,
    };

    setCurrentTask(optimisticTask);
    if (typeof onTaskUpdated === "function") {
      onTaskUpdated(optimisticTask);
    }

    try {
      const response = await patchTask({
        taskId,
        data: { is_favorite: nextFavorite },
      });
      const mergedTask = {
        ...optimisticTask,
        ...(response && typeof response === "object" ? response : {}),
        is_favorite:
          response && typeof response.is_favorite === "boolean"
            ? response.is_favorite
            : nextFavorite,
      };
      setCurrentTask(mergedTask);
      if (typeof onTaskUpdated === "function") {
        onTaskUpdated(mergedTask);
      }
      await revalidateTasks();
    } catch {
      setCurrentTask(currentTask);
      if (typeof onTaskUpdated === "function") {
        onTaskUpdated(currentTask);
      }
    }
  };

  const rawDeadline =
    currentTask.deadline || currentTask.due_date || currentTask.date;
  const colorClass = getCardColorClass(currentTask.color);
  const isRepeating = Boolean(
    currentTask.is_repeating ||
      currentTask.repeating ||
      hasRepeatingDays(currentTask)
  );
  const isOverdue = isTaskOverdue(currentTask, rawDeadline);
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
                isArchive ? "card__btn--archived" : ""
              }`}
              onClick={handleToggleArchive}
              disabled={isPatching}
            >
              archive
            </button>
            <button
                type="button"
                className={`card__btn card__btn--favorites ${
                    isFavorite ? "card__btn--disabled" : ""
                }`}
                onClick={handleToggleFavorite}
                disabled={isPatching}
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