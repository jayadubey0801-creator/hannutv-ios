import handler from "../../api/img.js";

export async function onRequest(context) {
  return handler(context.request);
}
