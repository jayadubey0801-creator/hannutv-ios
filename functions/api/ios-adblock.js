import handler from "../../api/ios-adblock.js";

export async function onRequest(context) {
  return handler(context.request);
}
