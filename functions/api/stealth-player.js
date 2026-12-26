import handler from "../../api/stealth-player.js";

export async function onRequest(context) {
  return handler(context.request);
}
