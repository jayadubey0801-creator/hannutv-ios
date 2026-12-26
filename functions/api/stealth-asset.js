import handler from "../../api/stealth-asset.js";

export async function onRequest(context) {
  return handler(context.request);
}
