-- Supabase SQL Editor で実行する。requirements.md のスキーマに準拠。

create table if not exists store_info (
  key   text primary key,
  value text not null
);

create table if not exists faqs (
  id       uuid default gen_random_uuid() primary key,
  question text not null,
  answer   text not null,
  category text
);

alter table store_info enable row level security;
alter table faqs enable row level security;

create policy "public read store_info" on store_info
  for select to anon using (true);

create policy "public read faqs" on faqs
  for select to anon using (true);

-- シードデータ（当てはめの値。Supabase Studio からいつでも修正可能）

insert into store_info (key, value) values
  ('営業時間', '10:00〜19:00'),
  ('定休日', '毎週火曜日')
on conflict (key) do nothing;

insert into faqs (question, answer, category) values
  ('営業時間を教えてください', '営業時間は10:00〜19:00です。定休日は毎週火曜日です。', '営業時間'),
  ('カットの値段はいくらですか', 'カットは4,500円（税込）です。', '料金'),
  ('予約は取れますか', 'ご予約状況は日によって異なります。お電話またはLINEでお気軽にお問い合わせください。', '予約'),
  ('パーマとカラーは同時にできますか', 'はい、同時施術も可能です。所要時間は3時間程度となります。', 'メニュー'),
  ('駐車場はありますか', '店舗前に2台分の駐車スペースをご用意しております。', 'アクセス');

-- 管理画面（FAQ CRUD・メニュー・会話ログ）用テーブル

create table if not exists menu_items (
  id         uuid default gen_random_uuid() primary key,
  name       text not null,
  price      integer not null,
  note       text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists conversation_logs (
  id           uuid default gen_random_uuid() primary key,
  line_user_id text,
  question     text not null,
  answer       text not null,
  confidence   text,
  category     text,
  created_at   timestamptz not null default now()
);

alter table menu_items enable row level security;
alter table conversation_logs enable row level security;

-- Botの回答生成でも参照するため、メニューはanonにも読み取りを許可する
create policy "public read menu_items" on menu_items
  for select to anon using (true);

-- 会話ログは顧客の質問内容を含むため、anonには一切許可しない（管理画面はservice role keyでアクセス）
