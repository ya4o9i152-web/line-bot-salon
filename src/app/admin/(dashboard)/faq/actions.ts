"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createFaq, deleteFaq, updateFaq } from "@/lib/supabase";

function toFaqInput(formData: FormData) {
  const question = String(formData.get("question") ?? "").trim();
  const answer = String(formData.get("answer") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();

  return {
    question,
    answer,
    category: category === "" ? null : category,
  };
}

export async function createFaqAction(formData: FormData) {
  const input = toFaqInput(formData);
  await createFaq(input);
  revalidatePath("/admin/faq");
  redirect("/admin/faq");
}

export async function updateFaqAction(id: string, formData: FormData) {
  const input = toFaqInput(formData);
  await updateFaq(id, input);
  revalidatePath("/admin/faq");
  redirect("/admin/faq");
}

export async function deleteFaqAction(id: string) {
  await deleteFaq(id);
  revalidatePath("/admin/faq");
  redirect("/admin/faq");
}
