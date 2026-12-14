import { useState } from "react";
import { revalidateTasks, useDeleteTask, usePatchTask } from "../api/tasks";

const COLORS = ["black", "yellow", "blue", "green", "pink"];
const DAYS = ["mo", "tu", "we", "th", "fr", "sa", "su"];

const EMPTY_REPEAT_DAYS = {
  mo: false,
  tu: false,
  we: false,
  th: false,
  fr: false,
  sa: false,
  su: false,
};

function toDateInputValue(rawDate) {
  if (!rawDate) return "";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

function normalizeRepeatDays(rawDays) {
  return DAYS.reduce((acc, day) => {
    acc[day] = Boolean(rawDays && rawDays[day]);
    return acc;
  }, { ...EMPTY_REPEAT_DAYS });
}

export const EditTaskCard = ({ task, onClose, onSaved, onDeleted }) => {
  const taskId = task.id ?? task.task_id;
  const initialRawDate = task.due_date || task.deadline || task.date;
  const initialDays = normalizeRepeatDays(task.repeating_days);
  const initialHasRepeat = Boolean(
    task.is_repeating || task.repeating || Object.values(initialDays).some(Boolean)
  );

  const [description, setDescription] = useState(
    task.description || task.text || task.title || ""
  );
  const [color, setColor] = useState(
    COLORS.includes(task.color) ? task.color : "black"
  );
  const [hasDate, setHasDate] = useState(Boolean(initialRawDate));
  const [dateValue, setDateValue] = useState(toDateInputValue(initialRawDate));
  const [isRepeating, setIsRepeating] = useState(initialHasRepeat);
  const [repeatingDays, setRepeatingDays] = useState(initialDays);

  const {
    trigger: patchTask,
    isMutating: isSaving,
    error: saveError,
  } = usePatchTask();

  const {
    trigger: deleteTask,
    isMutating: isDeleting,
    error: deleteError,
  } = useDeleteTask();

  const isBusy = isSaving || isDeleting;
  const error = saveError || deleteError;

  const toggleDay = (day) => {
    setRepeatingDays((prev) => ({
      ...prev,
      [day]: !prev[day],
    }));
  };

  const handleToggleRepeat = () => {
    setIsRepeating((prev) => {
      const next = !prev;
      if (!next) {
        setRepeatingDays({ ...EMPTY_REPEAT_DAYS });
      }
      return next;
    });
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const trimmedDescription = description.trim();
    if (!trimmedDescription || !taskId) return;

    const hasSelectedDays = Object.values(repeatingDays).some(Boolean);
    const activeRepeatDays = isRepeating
      ? repeatingDays
      : { ...EMPTY_REPEAT_DAYS };

    const data = {
      color,
      description: trimmedDescription,
      due_date: hasDate && dateValue ? new Date(dateValue).toISOString() : null,
      is_repeating: isRepeating && hasSelectedDays,
      repeating_days: activeRepeatDays,
    };

    try {
      const response = await patchTask({ taskId, data });
      const mergedTask = {
        ...task,
        ...data,
        ...(response && typeof response === "object" ? response : {}),
      };

      if (typeof onSaved === "function") {
        onSaved(mergedTask);
      }
      await revalidateTasks();
      if (typeof onClose === "function") {
        onClose();
      }
    } catch {
      // Ошибка отображается через `error`
    }
  };

  const handleDelete = async () => {
    if (!taskId) return;
    try {
      await deleteTask(taskId);
      if (typeof onDeleted === "function") {
        onDeleted(taskId);
      }
      await revalidateTasks();
      if (typeof onClose === "function") {
        onClose();
      }
    } catch {
      // Ошибка отображается через `error`
    }
  };

  const hasAnyRepeatDay = Object.values(repeatingDays).some(Boolean);

  const cardClasses = [
    "card",
    "card--edit",
    `card--${color}`,
    isRepeating && hasAnyRepeatDay ? "card--repeat" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={cardClasses}>
      <form className="card__form" onSubmit={handleSave}>
        <div className="card__inner">
          <div className="card__color-bar">
            <svg className="card__color-bar-wave" width="100%" height="10">
              <use xlinkHref="#wave"></use>
            </svg>
          </div>

          <div className="card__textarea-wrap">
            <textarea
              className="card__text"
              placeholder="Start typing your text here..."
              name="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isBusy}
              autoFocus
            />
          </div>

          <div className="card__settings">
            <div className="card__details">
              <div className="card__dates">
                <button
                  className="card__date-deadline-toggle"
                  type="button"
                  onClick={() => setHasDate((prev) => !prev)}
                  disabled={isBusy}
                >
                  date:{" "}
                  <span className="card__date-status">
                    {hasDate ? "yes" : "no"}
                  </span>
                </button>

                {hasDate && (
                  <fieldset className="card__date-deadline" disabled={isBusy}>
                    <label className="card__input-deadline-wrap">
                      <input
                        type="date"
                        className="card__date"
                        value={dateValue}
                        onChange={(e) => setDateValue(e.target.value)}
                      />
                    </label>
                  </fieldset>
                )}
              </div>

              <div className="card__repeat-wrap">
                <button
                  className="card__repeat-toggle"
                  type="button"
                  onClick={handleToggleRepeat}
                  disabled={isBusy}
                >
                  repeat:{" "}
                  <span className="card__repeat-status">
                    {isRepeating ? "yes" : "no"}
                  </span>
                </button>

                {isRepeating && (
                  <fieldset className="card__repeat-days" disabled={isBusy}>
                    <div className="card__repeat-days-inner">
                      {DAYS.map((day) => {
                        const inputId = `edit-${taskId}-repeat-${day}`;
                        return (
                          <span key={day}>
                            <input
                              type="checkbox"
                              id={inputId}
                              className="visually-hidden card__repeat-day-input"
                              name="repeat"
                              value={day}
                              checked={Boolean(repeatingDays[day])}
                              onChange={() => toggleDay(day)}
                            />
                            <label
                              htmlFor={inputId}
                              className="card__repeat-day"
                            >
                              {day}
                            </label>
                          </span>
                        );
                      })}
                    </div>
                  </fieldset>
                )}
              </div>
            </div>

            <div className="card__colors-inner">
              <h3 className="card__colors-title">Color</h3>
              <div className="card__colors-wrap">
                {COLORS.map((itemColor) => {
                  const inputId = `edit-${taskId}-color-${itemColor}`;
                  return (
                    <span key={itemColor}>
                      <input
                        type="radio"
                        id={inputId}
                        name={`edit-color-${taskId}`}
                        value={itemColor}
                        className={`card__color-input card__color-input--${itemColor} visually-hidden`}
                        checked={color === itemColor}
                        onChange={() => setColor(itemColor)}
                        disabled={isBusy}
                      />
                      <label
                        htmlFor={inputId}
                        className={`card__color card__color--${itemColor}`}
                      >
                        {itemColor}
                      </label>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {error && (
            <p className="card__error">Ошибка: {error.message}</p>
          )}

          <div className="card__status-btns">
            <button
              className="card__save"
              type="submit"
              disabled={isBusy || !description.trim()}
            >
              {isSaving ? "SAVING..." : "SAVE"}
            </button>
            <button
              className="card__delete"
              type="button"
              onClick={handleDelete}
              disabled={isBusy}
            >
              {isDeleting ? "DELETING..." : "DELETE"}
            </button>
          </div>
        </div>
      </form>
    </article>
  );
};