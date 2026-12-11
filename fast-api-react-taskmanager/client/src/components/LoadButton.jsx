export const LoadButton = ({
  onClick,
  disabled = false,
  isLoading = false,
  children = "load more",
}) => {
  return (
    <button
      className="load-more"
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
    >
      {isLoading ? "loading..." : children}
    </button>
  );
};