import handler from "../../api/embed-shield.js";

export async function onRequest(context) {
  return handler(context.request);
}
