import handler from "../../api/tmdb.js";

export async function onRequest(context) {
  return handler(context.request);
}
