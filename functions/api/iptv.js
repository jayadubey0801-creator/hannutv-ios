import handler from "../../api/iptv.js";

export async function onRequest(context) {
  return handler(context.request);
}
