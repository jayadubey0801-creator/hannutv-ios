import handler from "../../api/adframe.js";

export async function onRequest(context) {
  return handler(context.request);
}
