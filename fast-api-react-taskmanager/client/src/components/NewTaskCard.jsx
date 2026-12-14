import { useState } from "react";
import { useCreateTask } from "../api/tasks";

const COLORS = ["black", "yellow", "blue", "green", "pink"];
const DAYS = ["mo", "tu", "we", "th", "fr", "sa", "su"];

const INITIAL_REPEAT_DAYS = {
  mo: false,
  tu: false,
  we: false,
  th: false,
  fr: false,
  sa: false,
  su: false,
};

export const NewTaskCard = ({ onCancel, onCreated }) => {
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("black");
  const [hasDate, setHasDate] = useState(false);
  const [dateValue, setDateValue] = useState("");
  const [isRepeating, setIsRepeating] = useState(false);
  const [repeatingDays, setRepeatingDays] = useState(INITIAL_REPEAT_DAYS);

  const { trigger: createTask, isMutating, error } = useCreateTask();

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
        setRepeatingDays(INITIAL_REPEAT_DAYS);
      }
      return next;
    });
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const trimmedDescription = description.trim();
    if (!trimmedDescription) return;

    const hasSelectedDays = Object.values(repeatingDays).some(Boolean);
    const activeRepeatDays = isRepeating ? repeatingDays : INITIAL_REPEAT_DAYS;

    const payload = {
      color,
      description: trimmedDescription,
      due_date: hasDate && dateValue ? new Date(dateValue).toISOString() : null,
      is_archived: false,
      is_favorite: false,
      is_repeating: isRepeating && hasSelectedDays,
      repeating_days: activeRepeatDays,
    };

    try {
      await createTask(payload);
      if (typeof onCreated === "function") {
        onCreated();
      }
    } catch {
      // Ошибка отображается через `error` из useSWRMutation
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
              disabled={isMutating}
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
                  disabled={isMutating}
                >
                  date:{" "}
                  <span className="card__date-status">
                    {hasDate ? "yes" : "no"}
                  </span>
                </button>

                {hasDate && (
                  <fieldset className="card__date-deadline" disabled={isMutating}>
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
                  disabled={isMutating}
                >
                  repeat:{" "}
                  <span className="card__repeat-status">
                    {isRepeating ? "yes" : "no"}
                  </span>
                </button>

                {isRepeating && (
                  <fieldset className="card__repeat-days" disabled={isMutating}>
                    <div className="card__repeat-days-inner">
                      {DAYS.map((day) => {
                        const inputId = `new-repeat-${day}`;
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
                  const inputId = `new-color-${itemColor}`;
                  return (
                    <span key={itemColor}>
                      <input
                        type="radio"
                        id={inputId}
                        name="color"
                        value={itemColor}
                        className={`card__color-input card__color-input--${itemColor} visually-hidden`}
                        checked={color === itemColor}
                        onChange={() => setColor(itemColor)}
                        disabled={isMutating}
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
            <p className="card__error">Ошибка сохранения: {error.message}</p>
          )}

          <div className="card__status-btns">
            <button
              className="card__save"
              type="submit"
              disabled={isMutating || !description.trim()}
            >
              {isMutating ? "SAVING..." : "SAVE"}
            </button>
            <button
              className="card__delete"
              type="button"
              onClick={onCancel}
              disabled={isMutating}
            >
              DELETE
            </button>
          </div>
        </div>
      </form>
    </article>
  );
};