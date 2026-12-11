import useSWR, { mutate } from "swr";
import useSWRMutation from "swr/mutation";
import { fetcher, sendRequest } from "./fetcher";
import useSWRInfinite from "swr/infinite";

export const TASKS_ENDPOINT = "/tasks";

/**
 * GET /api/v1/tasks — получение списка задач
 */
export function useTasks(params) {
  const searchParams = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) searchParams.append(k, String(v));
    });
  }
  const queryString = searchParams.toString();
  const key = queryString ? `${TASKS_ENDPOINT}?${queryString}` : TASKS_ENDPOINT;

  return useSWR(key, fetcher);
}

export function useTasksPaginated(
  params = {},
  {
    limitParam = "limit",
    offsetParam = "offset",
    pageSize = INITIAL_TASKS_LIMIT,
  } = {}
) {
  const cleanParams = Object.fromEntries(
    Object.entries(params || {}).filter(
      ([, v]) => v !== undefined && v !== null && v !== ""
    )
  );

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
      [limitParam]: String(pageSize),
      [offsetParam]: "0",
    });

    return `${TASKS_ENDPOINT}?${searchParams.toString()}`;
  };

  const swr = useSWRInfinite(getKey, fetcher, {
    revalidateFirstPage: false,
  });

  const tasks = swr.data ? swr.data.flat() : [];
  const firstPage = swr.data?.[0];

  // Если первая страница вернула ровно pageSize элементов (8), скорее всего есть ещё
  const hasMore = Array.isArray(firstPage) && firstPage.length >= pageSize;

  // Догрузить все оставшиеся карточки начиная с текущего количества
  const loadRest = async () => {
    const currentOffset = tasks.length;
    const searchParams = new URLSearchParams({
      ...cleanParams,
      [limitParam]: "10000",
      [offsetParam]: String(currentOffset),
    });

    const restTasks = await fetcher(
      `${TASKS_ENDPOINT}?${searchParams.toString()}`
    );

    await swr.mutate((pages) => {
      if (!pages) return [restTasks];
      return [...pages, restTasks];
    }, false);

    return restTasks;
  };

  return {
    ...swr,
    tasks,
    hasMore,
    loadRest,
  };
}


/**
 * POST /api/v1/tasks — создание задачи
 */
export function useCreateTask() {
  return useSWRMutation(
    TASKS_ENDPOINT,
    (url, { arg: newTask }) =>
      sendRequest(url, { arg: { method: "POST", body: newTask } }),
    {
      onSuccess: () => revalidateTasks(),
    }
  );
}

/**
 * PATCH /api/v1/tasks/{task_id} — частичное обновление задачи
 */
export function usePatchTask() {
  return useSWRMutation(TASKS_ENDPOINT, (url, { arg }) => {
    const { taskId, data } = arg;
    return sendRequest(`${url}/${taskId}`, {
      arg: {
        method: "PATCH",
        body: data,
      },
    });
  });
}

/**
 * DELETE /api/v1/tasks/{task_id} — удаление задачи
 */
export function useDeleteTask() {
  return useSWRMutation(TASKS_ENDPOINT, (url, { arg: taskId }) =>
    sendRequest(`${url}/${taskId}`, {
      arg: {
        method: "DELETE",
      },
    })
  );
}

export function revalidateTasks() {
  return mutate(
    (key) => typeof key === "string" && key.startsWith(TASKS_ENDPOINT)
  );
}