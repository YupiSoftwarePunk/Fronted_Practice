const BASE_URL = "http://localhost:8000/api/v1/";
const AUTHORIZATION = "Basic hS2sfS44wcl1sa2j";

const fetcher = async (pathname) => {
  const response = await fetch(`${BASE_URL}${pathname}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: AUTHORIZATION,
    },
  });

  if (!response.ok) {
    throw new Error("Ошибка при загрузке данных", {
      cause: { status: response.status },
    });
  }

  return response.json();
};

// async function sendRequest(url, { arg }) {
//   return fetch(`${BASE_URL}/${url}`, {
//     method: "PATCH",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: AUTHORIZATION,
//     },
//     body: JSON.stringify(arg),
//   }).then((res) => res.json());
// }

export { fetcher };
