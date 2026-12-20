import handler from "../../api/live-count.js";

export async function onRequest(context) {
  return handler(context.request);
}
