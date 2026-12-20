import handler from "../../api/gf-proxy.js";

export async function onRequest(context) {
  return handler(context.request);
}
