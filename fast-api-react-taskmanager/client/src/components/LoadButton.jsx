import { useState } from "react";

export const LoadButton = ({
  hasMore = false,
  onLoadMore,
  disabled = false,
  children = "load more",
  loadingText = "loading...",
}) => {
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  if (!hasMore || typeof onLoadMore !== "function") {
    return null;
  }

  const handleClick = async () => {
    try {
      setIsLoadingMore(true);
      await onLoadMore();
    } 
    finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <button
      className="load-more"
      type="button"
      onClick={handleClick}
      disabled={disabled || isLoadingMore}
    >
      {isLoadingMore ? loadingText : children}
    </button>
  );
};