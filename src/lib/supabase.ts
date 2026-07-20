import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

export type StoreContext = {
  storeInfo: Record<string, string>;
  faqs: { question: string; answer: string; category: string | null }[];
};

export async function getStoreContext(): Promise<StoreContext> {
  const [storeInfoRes, faqsRes] = await Promise.all([
    supabase.from("store_info").select("key, value"),
    supabase.from("faqs").select("question, answer, category"),
  ]);

  if (storeInfoRes.error) throw storeInfoRes.error;
  if (faqsRes.error) throw faqsRes.error;

  const storeInfo = Object.fromEntries(
    storeInfoRes.data.map(({ key, value }) => [key, value])
  );

  return { storeInfo, faqs: faqsRes.data };
}

export async function getFaqsByCategory(
  storeInfo: StoreContext["storeInfo"],
  category: string | null
): Promise<StoreContext> {
  const query = supabase.from("faqs").select("question, answer, category");
  const { data, error } = category
    ? await query.eq("category", category)
    : await query;

  if (error) throw error;

  return { storeInfo, faqs: data };
}
