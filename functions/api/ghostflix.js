import handler from "../../api/ghostflix.js";

export async function onRequest(context) {
  return handler(context.request);
}
