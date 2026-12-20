import handler from "../../api/proxy.js";

export async function onRequest(context) {
  return handler(context.request);
}
