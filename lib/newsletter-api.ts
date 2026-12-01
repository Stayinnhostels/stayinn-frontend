import { apiFetch } from "@/lib/api-client";

/** Footer "Your email" sign-up → POST /api/v1/newsletter. */
export async function subscribeNewsletter(email: string): Promise<string> {
  const data = await apiFetch<{ success: boolean; message?: string }>("/api/v1/newsletter", {
    method: "POST",
    body: JSON.stringify({ email: email.trim().toLowerCase(), source: "website_footer" }),
  });
  if (!data.success) throw new Error(data.message ?? "Could not subscribe");
  return data.message ?? "You're on the list.";
}
