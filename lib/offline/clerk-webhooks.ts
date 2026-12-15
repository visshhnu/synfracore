// E1 offline mode: stand-in for "@clerk/nextjs/webhooks".
// Clerk cannot reach a local machine, so every webhook call is rejected
// (the route answers 400 "Invalid webhook signature").
export async function verifyWebhook(): Promise<never> {
  throw new Error("Clerk webhooks are not available in offline mode.");
}
