import Link from "next/link";

const cards = [
  {
    href: "/admin/faq",
    title: "よくある質問",
    description: "お客様への回答を登録・編集します",
  },
  {
    href: "/admin/menu",
    title: "メニュー・料金",
    description: "メニューと価格を編集します",
  },
  {
    href: "/admin/logs",
    title: "お客様とのやり取り",
    description: "これまでの質問と回答を確認します",
  },
];

export default function AdminHomePage() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">やりたいことを選んでください。</p>
      {cards.map((card) => (
        <Link
          key={card.href}
          href={card.href}
          className="block min-h-11 rounded-xl border border-border bg-accent px-4 py-5 text-accent-foreground"
        >
          <p className="text-lg font-bold">{card.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {card.description}
          </p>
        </Link>
      ))}
    </div>
  );
}
