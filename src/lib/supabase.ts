import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

// 管理画面のCRUD・会話ログ書き込み専用。サーバーサイドのみで使用する。
export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export type Faq = {
  id: string;
  question: string;
  answer: string;
  category: string | null;
};

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  note: string | null;
  sort_order: number;
};

export type ConversationLog = {
  id: string;
  line_user_id: string | null;
  question: string;
  answer: string;
  confidence: string | null;
  category: string | null;
  created_at: string;
};

export type StoreContext = {
  storeInfo: Record<string, string>;
  faqs: { question: string; answer: string; category: string | null }[];
  menuItems: { name: string; price: number; note: string | null }[];
};

async function getMenuItems(): Promise<StoreContext["menuItems"]> {
  const { data, error } = await supabase
    .from("menu_items")
    .select("name, price, note")
    .order("sort_order");
  if (error) throw error;
  return data;
}

export async function getStoreContext(): Promise<StoreContext> {
  const [storeInfoRes, faqsRes, menuItems] = await Promise.all([
    supabase.from("store_info").select("key, value"),
    supabase.from("faqs").select("question, answer, category"),
    getMenuItems(),
  ]);

  if (storeInfoRes.error) throw storeInfoRes.error;
  if (faqsRes.error) throw faqsRes.error;

  const storeInfo = Object.fromEntries(
    storeInfoRes.data.map(({ key, value }) => [key, value])
  );

  return { storeInfo, faqs: faqsRes.data, menuItems };
}

export async function getFaqsByCategory(
  storeInfo: StoreContext["storeInfo"],
  category: string | null
): Promise<StoreContext> {
  const query = supabase.from("faqs").select("question, answer, category");
  const [{ data, error }, menuItems] = await Promise.all([
    category ? await query.eq("category", category) : await query,
    getMenuItems(),
  ]);

  if (error) throw error;

  return { storeInfo, faqs: data, menuItems };
}

// ---- 管理画面: FAQ ----

export async function listFaqs(): Promise<Faq[]> {
  const { data, error } = await supabaseAdmin
    .from("faqs")
    .select("id, question, answer, category")
    .order("category");
  if (error) throw error;
  return data;
}

export async function getFaq(id: string): Promise<Faq> {
  const { data, error } = await supabaseAdmin
    .from("faqs")
    .select("id, question, answer, category")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function createFaq(input: Omit<Faq, "id">): Promise<void> {
  const { error } = await supabaseAdmin.from("faqs").insert(input);
  if (error) throw error;
}

export async function updateFaq(
  id: string,
  input: Omit<Faq, "id">
): Promise<void> {
  const { error } = await supabaseAdmin
    .from("faqs")
    .update(input)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteFaq(id: string): Promise<void> {
  const { error } = await supabaseAdmin.from("faqs").delete().eq("id", id);
  if (error) throw error;
}

// ---- 管理画面: メニュー ----

export async function listMenuItems(): Promise<MenuItem[]> {
  const { data, error } = await supabaseAdmin
    .from("menu_items")
    .select("id, name, price, note, sort_order")
    .order("sort_order");
  if (error) throw error;
  return data;
}

export async function getMenuItem(id: string): Promise<MenuItem> {
  const { data, error } = await supabaseAdmin
    .from("menu_items")
    .select("id, name, price, note, sort_order")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function createMenuItem(
  input: Omit<MenuItem, "id">
): Promise<void> {
  const { error } = await supabaseAdmin.from("menu_items").insert(input);
  if (error) throw error;
}

export async function updateMenuItem(
  id: string,
  input: Omit<MenuItem, "id">
): Promise<void> {
  const { error } = await supabaseAdmin
    .from("menu_items")
    .update(input)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteMenuItem(id: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("menu_items")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

// ---- 管理画面: 会話ログ ----

export async function logConversation(
  entry: Omit<ConversationLog, "id" | "created_at">
): Promise<void> {
  const { error } = await supabaseAdmin.from("conversation_logs").insert(entry);
  if (error) throw error;
}

export async function listConversationLogs(
  offset: number,
  limit: number
): Promise<{ logs: ConversationLog[]; hasMore: boolean }> {
  const { data, error } = await supabaseAdmin
    .from("conversation_logs")
    .select("id, line_user_id, question, answer, confidence, category, created_at")
    .order("created_at", { ascending: false })
    .range(offset, offset + limit);
  if (error) throw error;

  return { logs: data.slice(0, limit), hasMore: data.length > limit };
}
