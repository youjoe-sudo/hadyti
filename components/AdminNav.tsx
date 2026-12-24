import Link from 'next/link';

export default function AdminNav({ active }: { active: 'orders' | 'tickets' | 'gifts' | 'songs' | 'settings' }) {
  const items = [
    { key: 'orders', href: '/admin', label: 'الطلبات' },
    { key: 'tickets', href: '/admin/tickets', label: 'التذاكر' },
    { key: 'gifts', href: '/admin/gifts', label: 'الهدايا' },
    { key: 'songs', href: '/admin/songs', label: 'الأغاني' },
    { key: 'settings', href: '/admin/settings', label: 'الإعدادات' },
  ] as const;

  return (
    <nav className="flex items-center gap-1.5">
      {items.map((i) => (
        <Link
          key={i.key}
          href={i.href}
          className={`rounded-xl px-3 py-1.5 text-[12.5px] transition-colors ${
            active === i.key ? 'bg-gold/15 text-gold-light' : 'text-cream/45 hover:text-cream'
          }`}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
