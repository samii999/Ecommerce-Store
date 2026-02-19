myshop/
├── src/
│   ├── app/                           # Next.js App Router
│   │   ├── api/
│   │   │   ├── products/route.ts
│   │   │   ├── orders/route.ts
│   │   │   └── printing/route.ts
│   │   ├── admin/
│   │   │   ├── login/page.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── products/page.tsx
│   │   │   ├── orders/page.tsx
│   │   │   └── printing-orders/page.tsx
│   │   ├── cart/page.tsx
│   │   ├── checkout/page.tsx
│   │   ├── printing/page.tsx
│   │   ├── products/page.tsx
│   │   ├── products/[id]/page.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── Button.tsx
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── ProductCard.tsx
│   │   ├── CartItem.tsx
│   │   ├── PrintingEditor.tsx
│   │   └── AdminNav.tsx
│   │
│   ├── lib/
│   │   └── supabase.ts
│   │
│   ├── styles/
│   │   └── globals.css
│   │
│   └── utils/
│       ├── helpers.ts
│       ├── validators.ts
│       └── printUtils.ts
│
├── public/
│   ├── images/
│   └── icons/
│
├── .env.local
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── next.config.js
