import handler from "../../api/server-dubs.js";

export async function onRequest(context) {
  return handler(context.request);
}
