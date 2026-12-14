export const Header = ({ isCreating = false, onAddTask }) => {
  return (
    <section className="main__control control container">
      <h1 className="control__title">TASKMANAGER</h1>
      <button
        className={`control__button ${
          isCreating ? "control__button--active" : ""
        }`}
        type="button"
        disabled={isCreating}
        onClick={onAddTask}
      >
        + ADD NEW TASK
      </button>
    </section>
  );
};