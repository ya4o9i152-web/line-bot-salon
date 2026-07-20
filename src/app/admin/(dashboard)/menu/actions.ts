"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getMenuItem,
  listMenuItems,
} from "@/lib/supabase";

function parseMenuForm(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const price = Math.trunc(Number(formData.get("price") ?? 0));
  const noteRaw = String(formData.get("note") ?? "").trim();
  const note = noteRaw === "" ? null : noteRaw;
  return { name, price, note };
}

function parseSortOrder(formData: FormData): number | null {
  const raw = formData.get("sort_order");
  if (raw === null) return null;
  const str = String(raw).trim();
  if (str === "") return null;
  return Math.trunc(Number(str));
}

export async function createMenuItemAction(formData: FormData) {
  const { name, price, note } = parseMenuForm(formData);
  let sort_order = parseSortOrder(formData);

  if (sort_order === null) {
    const items = await listMenuItems();
    sort_order = items.length * 10;
  }

  await createMenuItem({ name, price, note, sort_order });

  revalidatePath("/admin/menu");
  redirect("/admin/menu");
}

export async function updateMenuItemAction(id: string, formData: FormData) {
  const { name, price, note } = parseMenuForm(formData);
  let sort_order = parseSortOrder(formData);

  if (sort_order === null) {
    const current = await getMenuItem(id);
    sort_order = current.sort_order;
  }

  await updateMenuItem(id, { name, price, note, sort_order });

  revalidatePath("/admin/menu");
  redirect("/admin/menu");
}

export async function deleteMenuItemAction(id: string) {
  await deleteMenuItem(id);

  revalidatePath("/admin/menu");
  redirect("/admin/menu");
}
