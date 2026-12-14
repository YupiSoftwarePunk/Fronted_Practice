import useSWR, { mutate } from "swr";
import useSWRMutation from "swr/mutation";
import { fetcher, sendRequest } from "./fetcher";
import useSWRInfinite from "swr/infinite";
import { useEffect, useState } from "react";

export const TASKS_ENDPOINT = "/tasks";
export const INITIAL_TASKS_LIMIT = 8;
export const MAX_SERVER_LIMIT = 1000;

/**
 * GET /api/v1/tasks — получение списка задач
 */
export const useTasks = (params) => {
  const searchParams = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) searchParams.append(k, String(v));
    });
  }
  const queryString = searchParams.toString();
  const key = queryString ? `${TASKS_ENDPOINT}?${queryString}` : TASKS_ENDPOINT;

  return useSWR(key, fetcher);
};

export const useTasksPaginated = (
  params = {},
  {
    limitParam = "limit",
    offsetParam = "offset",
    pageSize = INITIAL_TASKS_LIMIT,
    maxLimit = MAX_SERVER_LIMIT,
  } = {}
) => {
  const [isAllLoaded, setIsAllLoaded] = useState(false);

  const cleanParams = Object.fromEntries(
    Object.entries(params || {}).filter(
      ([, v]) => v !== undefined && v !== null && v !== ""
    )
  );

  const paramsKey = JSON.stringify(cleanParams);
  const safePageSize = Math.min(pageSize, maxLimit);
  const safeRestLimit = maxLimit;

  useEffect(() => {
    setIsAllLoaded(false);
  }, [paramsKey]);

  const getKey = (pageIndex, previousPageData) => {
    if (pageIndex > 0) return null;

    if (
      previousPageData &&
      Array.isArray(previousPageData) &&
      previousPageData.length === 0
    ) {
      return null;
    }

    const searchParams = new URLSearchParams({
      ...cleanParams,
      [limitParam]: String(safePageSize),
      [offsetParam]: "0",
    });

    return `${TASKS_ENDPOINT}?${searchParams.toString()}`;
  };

  const swr = useSWRInfinite(getKey, fetcher, {
    revalidateFirstPage: true,
    revalidateOnFocus: true,
  });

  useEffect(() => {
    if (!swr.data || swr.data.length <= 1) {
      setIsAllLoaded(false);
    }
  }, [swr.data]);

  const tasks = swr.data ? swr.data.flat() : [];
  const firstPage = swr.data?.[0];

  const hasFirstPageFull =
    Array.isArray(firstPage) && firstPage.length >= safePageSize;

  const hasMore = hasFirstPageFull && !isAllLoaded;

  const loadRest = async () => {
    let currentOffset = tasks.length;
    const collectedChunks = [];
    let reachedEnd = false;

    while (true) {
      const searchParams = new URLSearchParams({
        ...cleanParams,
        [limitParam]: String(safeRestLimit),
        [offsetParam]: String(currentOffset),
      });

      const chunk = await fetcher(
        `${TASKS_ENDPOINT}?${searchParams.toString()}`
      );

      if (!Array.isArray(chunk) || chunk.length === 0) {
        reachedEnd = true;
        break;
      }

      collectedChunks.push(chunk);
      currentOffset += chunk.length;

      if (chunk.length < safeRestLimit) {
        reachedEnd = true;
        break;
      }
    }

    if (collectedChunks.length > 0) {
      await swr.mutate((pages) => {
        if (!pages) return collectedChunks;
        return [...pages, ...collectedChunks];
      }, false);
    }

    if (reachedEnd || collectedChunks.length === 0) {
      setIsAllLoaded(true);
    }

    return collectedChunks.flat();
  };

  return {
    ...swr,
    tasks,
    hasMore,
    loadRest,
  };
};

/**
 * POST /api/v1/tasks — создание задачи
 */
export const useCreateTask = () => {
  return useSWRMutation(
    TASKS_ENDPOINT,
    (url, { arg: newTask }) =>
      sendRequest(url, { arg: { method: "POST", body: newTask } }),
    {
      onSuccess: () => revalidateTasks(),
    }
  );
};

/**
 * PATCH /api/v1/tasks/{task_id} — частичное обновление задачи
 */
export const usePatchTask = () => {
  return useSWRMutation(
    TASKS_ENDPOINT,
    (url, { arg }) => {
      const { taskId, data } = arg;
      return sendRequest(`${url}/${taskId}`, {
        arg: {
          method: "PATCH",
          body: data,
        },
      });
    },
    {
      onSuccess: () => revalidateTasks(),
    }
  );
};

/**
 * DELETE /api/v1/tasks/{task_id} — удаление задачи
 */
export const useDeleteTask = () => {
  return useSWRMutation(
    TASKS_ENDPOINT,
    (url, { arg: taskId }) =>
      sendRequest(`${url}/${taskId}`, {
        arg: {
          method: "DELETE",
        },
      }),
    {
      onSuccess: () => revalidateTasks(),
    }
  );
};

export const revalidateTasks = () => {
  return mutate(
    (key) => typeof key === "string" && key.startsWith(TASKS_ENDPOINT)
  );
};