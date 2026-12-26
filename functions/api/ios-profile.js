import handler from "../../api/ios-profile.js";

export async function onRequest(context) {
  return handler(context.request);
}
