import handler from "../../api/hls-proxy.js";

export async function onRequest(context) {
  return handler(context.request);
}
