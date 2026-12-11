import useSWR, { mutate } from "swr";
import useSWRMutation from "swr/mutation";
import { fetcher, sendRequest } from "./fetcher";

export const TASKS_ENDPOINT = "/api/v1/tasks";

/**
 * GET /api/v1/tasks — получение списка задач
 */
export function useTasks(params) {
  const queryString = params
    ? `?${new URLSearchParams(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== null)
      ).toString()}`
    : "";

  const key = `${TASKS_ENDPOINT}${queryString}`;

  return useSWR(key, fetcher);
}

/**
 * POST /api/v1/tasks — создание задачи
 */
export function useCreateTask() {
  return useSWRMutation(TASKS_ENDPOINT, (url, { arg: newTask }) =>
    sendRequest(url, {
      arg: {
        method: "POST",
        body: newTask,
      },
    })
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