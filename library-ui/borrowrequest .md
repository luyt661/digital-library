<!DOCTYPE html>

<html class="light" lang="en"><head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>Borrow Requests | Lumina Library MS</title>
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&amp;family=Work+Sans:wght@400;500;600&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<script id="tailwind-config">
        tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    "colors": {
                        "surface-variant": "#e1e3e4",
                        "on-tertiary-fixed-variant": "#404850",
                        "surface-container-high": "#e7e8e9",
                        "surface-bright": "#f8f9fa",
                        "secondary": "#055cb9",
                        "surface-container-lowest": "#ffffff",
                        "on-error-container": "#93000a",
                        "secondary-fixed-dim": "#aac7ff",
                        "error": "#ba1a1a",
                        "on-secondary-fixed-variant": "#00458e",
                        "on-primary-fixed-variant": "#2c486d",
                        "surface-tint": "#455f87",
                        "secondary-fixed": "#d7e3ff",
                        "on-tertiary": "#ffffff",
                        "tertiary-fixed": "#dbe3ed",
                        "surface-dim": "#d9dadb",
                        "primary-fixed-dim": "#adc8f5",
                        "on-secondary": "#ffffff",
                        "on-surface": "#191c1d",
                        "on-primary": "#ffffff",
                        "on-secondary-fixed": "#001b3e",
                        "inverse-on-surface": "#f0f1f2",
                        "surface-container-low": "#f3f4f5",
                        "tertiary-container": "#1c242b",
                        "background": "#f8f9fa",
                        "inverse-primary": "#adc8f5",
                        "primary-container": "#002347",
                        "outline-variant": "#c4c6cf",
                        "on-tertiary-container": "#838b94",
                        "surface": "#f8f9fa",
                        "on-secondary-container": "#00346d",
                        "outline": "#74777f",
                        "on-primary-fixed": "#001c3a",
                        "on-error": "#ffffff",
                        "surface-container-highest": "#e1e3e4",
                        "primary": "#000d21",
                        "tertiary": "#060e15",
                        "on-background": "#191c1d",
                        "on-tertiary-fixed": "#141c23",
                        "on-surface-variant": "#43474e",
                        "error-container": "#ffdad6",
                        "on-primary-container": "#718bb5",
                        "tertiary-fixed-dim": "#bfc7d1",
                        "secondary-container": "#629efe",
                        "surface-container": "#edeeef",
                        "primary-fixed": "#d4e3ff",
                        "inverse-surface": "#2e3132"
                    },
                    "borderRadius": {
                        "DEFAULT": "0.125rem",
                        "lg": "0.25rem",
                        "xl": "0.5rem",
                        "full": "0.75rem"
                    },
                    "spacing": {
                        "margin-mobile": "20px",
                        "container-max": "1280px",
                        "base": "8px",
                        "gutter": "24px",
                        "margin-desktop": "64px"
                    },
                    "fontFamily": {
                        "headline-lg": ["Manrope"],
                        "headline-md": ["Manrope"],
                        "body-md": ["Work Sans"],
                        "display-lg": ["Manrope"],
                        "body-lg": ["Work Sans"],
                        "headline-lg-mobile": ["Manrope"],
                        "label-sm": ["Work Sans"],
                        "label-md": ["Work Sans"]
                    },
                    "fontSize": {
                        "headline-lg": ["32px", {"lineHeight": "40px", "fontWeight": "600"}],
                        "headline-md": ["24px", {"lineHeight": "32px", "fontWeight": "600"}],
                        "body-md": ["16px", {"lineHeight": "24px", "fontWeight": "400"}],
                        "display-lg": ["48px", {"lineHeight": "56px", "letterSpacing": "-0.02em", "fontWeight": "700"}],
                        "body-lg": ["18px", {"lineHeight": "28px", "fontWeight": "400"}],
                        "headline-lg-mobile": ["24px", {"lineHeight": "32px", "fontWeight": "600"}],
                        "label-sm": ["12px", {"lineHeight": "16px", "letterSpacing": "0.05em", "fontWeight": "600"}],
                        "label-md": ["14px", {"lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "500"}]
                    }
                },
            },
        }
    </script>
<style>
        body { font-family: 'Work Sans', sans-serif; background-color: #f8f9fa; }
        h1, h2, h3, h4 { font-family: 'Manrope', sans-serif; }
        .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
    </style>
</head>
<body class="text-on-surface">
<!-- TopNavBar -->
<header class="sticky top-0 z-50 flex justify-between items-center px-margin-desktop py-4 w-full bg-surface">
<div class="flex items-center gap-8">
<div class="font-headline-md text-headline-md font-bold text-primary">Lumina Library MS</div>
<nav class="hidden md:flex items-center gap-6">
<a class="text-on-surface-variant font-label-md text-label-md hover:text-secondary transition-colors" href="#">Dashboard</a>
<a class="text-secondary border-b-2 border-secondary pb-1 font-label-md text-label-md" href="#">Inventory</a>
<a class="text-on-surface-variant font-label-md text-label-md hover:text-secondary transition-colors" href="#">Reports</a>
</nav>
</div>
<div class="flex items-center gap-4">
<button class="p-2 rounded-full hover:bg-surface-container transition-colors"><span class="material-symbols-outlined">notifications</span></button>
<button class="p-2 rounded-full hover:bg-surface-container transition-colors"><span class="material-symbols-outlined">settings</span></button>
<div class="w-10 h-10 rounded-full bg-cover bg-center border border-outline-variant" data-alt="A professional headshot of a library administrator in a clean, modern office setting. The lighting is soft and natural, reflecting a scholarly and organized atmosphere. High-end modern SaaS aesthetic with cool navy tones." style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuDeFFaMrFXF2dvUBrBSF7lxuUD6yFI_m1zcbMIeleWADODOHBMjJ8-ZeQDYTVtrBbgsuHPn1Q9OqoDpHUMwc-tKzpSbD1Wl4ZHy8zm5OfBMQgTfQBh8iXiBsf6NypznTqhAQMP_kk1fT873VEpEIXM3a4ylGuOl8VS5lzp5YMWMxP3WL3ZiyXhSuLRgErduIlS5fHtZktDvqQVsIil977AyktDt9mep0AUgGdySamlSSz5a4JC288vZDg')"></div>
</div>
</header>
<div class="flex min-h-screen">
<!-- SideNavBar -->
<aside class="fixed left-0 top-[72px] h-[calc(100vh-72px)] w-64 flex flex-col py-6 px-4 z-40 bg-surface-container-low">
<div class="mb-8 px-4">
<h3 class="font-headline-md text-headline-md text-primary">Admin Console</h3>
<p class="font-label-sm text-label-sm text-on-surface-variant">Main Branch</p>
</div>
<div class="flex flex-col gap-1 flex-1">
<a class="flex items-center gap-3 text-on-surface-variant hover:bg-surface-container-high rounded-xl px-4 py-3 transition-all" href="#">
<span class="material-symbols-outlined">menu_book</span>
<span class="font-label-md text-label-md">Catalog</span>
</a>
<a class="flex items-center gap-3 bg-secondary-container text-on-secondary-container rounded-xl px-4 py-3 transition-all translate-x-1" href="#">
<span class="material-symbols-outlined">swap_horiz</span>
<span class="font-label-md text-label-md">Circulation</span>
</a>
<a class="flex items-center gap-3 text-on-surface-variant hover:bg-surface-container-high rounded-xl px-4 py-3 transition-all" href="#">
<span class="material-symbols-outlined">group</span>
<span class="font-label-md text-label-md">Members</span>
</a>
<a class="flex items-center gap-3 text-on-surface-variant hover:bg-surface-container-high rounded-xl px-4 py-3 transition-all" href="#">
<span class="material-symbols-outlined">shopping_cart</span>
<span class="font-label-md text-label-md">Acquisition</span>
</a>
<a class="flex items-center gap-3 text-on-surface-variant hover:bg-surface-container-high rounded-xl px-4 py-3 transition-all" href="#">
<span class="material-symbols-outlined">analytics</span>
<span class="font-label-md text-label-md">Analytics</span>
</a>
</div>
<div class="pt-6 border-t border-outline-variant flex flex-col gap-1">
<a class="flex items-center gap-3 text-on-surface-variant hover:bg-surface-container-high rounded-xl px-4 py-3 transition-all" href="#">
<span class="material-symbols-outlined">help</span>
<span class="font-label-md text-label-md">Support</span>
</a>
<a class="flex items-center gap-3 text-on-surface-variant hover:bg-surface-container-high rounded-xl px-4 py-3 transition-all" href="#">
<span class="material-symbols-outlined">logout</span>
<span class="font-label-md text-label-md">Sign Out</span>
</a>
</div>
</aside>
<!-- Main Content -->
<main class="flex-1 ml-64 p-8">
<!-- Header & Breadcrumbs -->
<div class="mb-8">
<div class="flex items-center gap-2 text-label-sm font-label-sm text-on-surface-variant mb-2">
<span>Dashboard</span>
<span class="material-symbols-outlined text-[14px]">chevron_right</span>
<span class="text-secondary font-semibold">Borrow Requests</span>
</div>
<h1 class="font-headline-lg text-headline-lg text-primary-container">Borrow Requests</h1>
<p class="font-body-md text-body-md text-on-surface-variant mt-1">Review borrowing requests and reserve physical book copies.</p>
</div>
<!-- Summary Cards -->
<div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
<div class="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
<p class="font-label-md text-label-md text-on-surface-variant">Pending Requests</p>
<h3 class="text-[28px] font-bold text-primary mt-1">24</h3>
</div>
<div class="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
<p class="font-label-md text-label-md text-on-surface-variant">Approved Today</p>
<h3 class="text-[28px] font-bold text-secondary mt-1">12</h3>
</div>
<div class="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
<p class="font-label-md text-label-md text-on-surface-variant">Rejected Today</p>
<h3 class="text-[28px] font-bold text-error mt-1">03</h3>
</div>
<div class="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl shadow-sm">
<p class="font-label-md text-label-md text-on-surface-variant">Avg Processing Time</p>
<h3 class="text-[28px] font-bold text-on-tertiary-fixed-variant mt-1">15m</h3>
</div>
</div>
<!-- Search & Filters -->
<div class="bg-surface-container-lowest border border-outline-variant p-4 rounded-xl flex items-center gap-4 mb-8">
<div class="flex-1 relative">
<span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
<input class="w-full h-14 pl-12 pr-4 rounded-lg border border-outline-variant focus:ring-2 focus:ring-secondary focus:border-transparent outline-none bg-surface-bright transition-all font-body-md" placeholder="Search by Loan ID, Member Name or Book Title..." type="text"/>
</div>
<div class="flex items-center gap-3 h-14 px-4 bg-surface-bright border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-on-surface-variant">tune</span>
<span class="font-label-md text-label-md">Status</span>
</div>
<div class="flex items-center gap-3 h-14 px-4 bg-surface-bright border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-on-surface-variant">calendar_today</span>
<span class="font-label-md text-label-md">Date</span>
</div>
<div class="flex items-center gap-3 h-14 px-4 bg-surface-bright border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-on-surface-variant">category</span>
<span class="font-label-md text-label-md">Category</span>
</div>
</div>
<!-- Master-Detail Layout -->
<div class="flex gap-8 h-[700px]">
<!-- Left Panel (Master) -->
<div class="w-[35%] flex flex-col overflow-hidden bg-surface-container-lowest rounded-xl border border-outline-variant">
<div class="p-4 border-b border-outline-variant bg-surface-container-low">
<span class="font-label-md text-label-md font-bold text-on-surface">Queue (24)</span>
</div>
<div class="overflow-y-auto flex-1 scrollbar-hide">
<!-- Active Request -->
<div class="p-4 border-b border-outline-variant bg-secondary-fixed/30 border-l-4 border-l-secondary cursor-pointer">
<div class="flex items-center justify-between mb-3">
<span class="font-label-sm text-label-sm font-bold text-secondary">#L-9021</span>
<span class="px-2 py-0.5 rounded-full bg-secondary-container/20 text-on-secondary-container text-[10px] font-bold uppercase tracking-wider">Pending</span>
</div>
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-cover bg-center border border-outline-variant" data-alt="A portrait of a male member named James Miller, mid-30s, wearing smart casual attire. He has a friendly and intellectual appearance. The background is a blurred academic setting with neutral tones. High-end modern photography." style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuAl7jhS_gO9rvffymnGPYnLi0JI1OBBL1PoJ5U48E2L1f8Iz4Y9CDyPz1xO9OsT69JBncolru75rogXa8VWhxBkaqtbWe_PPx3Ws1-8NipQJZb1T8KEYn-VTPpnaUbCwxwJa96jrNOGtyzw49B5e86Hlj_czORcAdclKRX0-dLEk0E7-8JpPvICYRgtZ76UN80cL1fodLPx3LofawJLKqxBDf9r6a3S4GXPgwyJLOfo0CzsyD8BAc3KdA')"></div>
<div>
<p class="font-label-md text-label-md font-semibold text-primary">James Miller</p>
<p class="text-[12px] text-on-surface-variant">2h ago • 1 Book Requested</p>
</div>
</div>
</div>
<!-- Other Requests -->
<div class="p-4 border-b border-outline-variant hover:bg-surface-container-low transition-colors cursor-pointer group">
<div class="flex items-center justify-between mb-3">
<span class="font-label-sm text-label-sm font-bold text-on-surface-variant group-hover:text-secondary">#L-9022</span>
<span class="px-2 py-0.5 rounded-full bg-surface-variant text-on-surface-variant text-[10px] font-bold uppercase tracking-wider">Pending</span>
</div>
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-cover bg-center border border-outline-variant" data-alt="A portrait of a female library member, late 20s, with glasses, reflecting a studious and academic persona. Soft natural light, clean minimalist background. High-quality corporate aesthetic." style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuB9ZY3f_Qaz4aIqqKE5iaRQfA5xDKB1gWZUdz-BGVx1VC9yx9cwE5QGmDnc-MQQwXX175_KAbn8mXT59HhbMk5VCnmgdeeIAyE0Li6Lqefmkq-vWb2L6Qr7iiT6UE3hD81LvfyRAWeOs1vLcPdKjduWzH7EgevvI8Zuz4eVULZVXvevzFdChRU_KC25ni8LU5VLNnEGAGU383IoteCQehXsxauhTI76CQddwR_jEdQyaW_l4DaRzIMrVA')"></div>
<div>
<p class="font-label-md text-label-md font-semibold text-primary">Elena Rodriguez</p>
<p class="text-[12px] text-on-surface-variant">3h ago • 2 Books Requested</p>
</div>
</div>
</div>
<div class="p-4 border-b border-outline-variant hover:bg-surface-container-low transition-colors cursor-pointer group">
<div class="flex items-center justify-between mb-3">
<span class="font-label-sm text-label-sm font-bold text-on-surface-variant group-hover:text-secondary">#L-9023</span>
<span class="px-2 py-0.5 rounded-full bg-surface-variant text-on-surface-variant text-[10px] font-bold uppercase tracking-wider">Pending</span>
</div>
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-cover bg-center border border-outline-variant" data-alt="A senior academic researcher, male, in his 50s, with a sophisticated and distinguished look. The lighting is warm and intellectual. Modern enterprise UI style portrait." style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuAwkRC9x_7OMzLDgItlLGNqNsx9O_3rliACOJEXAixmHu6cBlv1jm0r_G7kSv5RVafqZJbeZ8930PWK18WEmvADgsy-uGTfgr0rMprUUiCimBoX2Y4BLscVD_zPnNKKln39LnYuT_SvDOiV2sRH8g55bJ2hdK643HVJ9iYTk-apEC_t_v8cB6qahb4ueFGsDHpdaTv7MYJe_OnAYrZL8Cng98tczda5iLZ5IAFhPtqp_2Ns5lPEP9iCww')"></div>
<div>
<p class="font-label-md text-label-md font-semibold text-primary">Dr. Samuel Chen</p>
<p class="text-[12px] text-on-surface-variant">5h ago • 3 Books Requested</p>
</div>
</div>
</div>
<div class="p-4 border-b border-outline-variant hover:bg-surface-container-low transition-colors cursor-pointer group">
<div class="flex items-center justify-between mb-3">
<span class="font-label-sm text-label-sm font-bold text-on-surface-variant group-hover:text-secondary">#L-9024</span>
<span class="px-2 py-0.5 rounded-full bg-surface-variant text-on-surface-variant text-[10px] font-bold uppercase tracking-wider">Pending</span>
</div>
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-cover bg-center border border-outline-variant" data-alt="Young college student, female, energetic and scholarly appearance. Professional portrait with high-key lighting, modern and clean." style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuCTTZJODGecQ6N7LTznzRUaBS9tj0nWzGlEoOj0FaHl1xkygfkDj_WTaYIXKc__d8cOlm82EhhFQXWntrUGMQt9ZX9hfm7MR2tkJajNzLt_WvLXDOswF70HsZQ5nMqn3E1846SvWS6US3jgRqgkKuHeDbBU5cZo0yOLfKyWXNK4H-lANWPfw2HWEVmTGFg4-sVGVYFJqflNBI8D5mXpz0PEr6U_V1w6Uzr-AHwn85GgEwrUP5x1C6N-RA')"></div>
<div>
<p class="font-label-md text-label-md font-semibold text-primary">Sarah Williams</p>
<p class="text-[12px] text-on-surface-variant">1d ago • 1 Book Requested</p>
</div>
</div>
</div>
</div>
</div>
<!-- Right Panel (Detail) -->
<div class="w-[65%] flex flex-col bg-surface-container-lowest rounded-xl border border-outline-variant relative overflow-hidden">
<!-- Scrollable Content -->
<div class="flex-1 overflow-y-auto p-8 pb-24 scrollbar-hide">
<!-- Detail Header -->
<div class="flex items-start justify-between mb-10">
<div class="flex gap-6">
<div class="w-20 h-20 rounded-2xl bg-cover bg-center border border-outline-variant shadow-sm" data-alt="Enlarged professional headshot of James Miller, a library member. Friendly, approachable male in mid-30s. The image feels crisp, professional, and is set against a scholarly, blurred library background. High-end modern SaaS aesthetics." style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuD8WkYspFSkG_raW1VULyxOrC5vv1fDI-2UPHeyTXtC-6TGCzT1SFJnvv9NiEAILUjpkznnxikG-tD4Vtbu6mz6nXAEVNNe1UmlspavWCl5aDpNH1x-gpp9LpyqXoyrGy0CIGJkx4IBkKuBDEIPOZMLuLGbg8Y4BF2Kdp6H2SDXDbtYI8645KNG-lipT9wubtJRxYLWrH0fKITDia_KELiSd5B1P9UBk_WAgKyCN-I5vBqwjJIe4fHThQ')"></div>
<div>
<div class="flex items-center gap-3 mb-1">
<h2 class="font-headline-md text-headline-md text-primary">James Miller</h2>
<span class="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold uppercase tracking-widest">Gold Member</span>
</div>
<p class="font-label-md text-label-md text-on-surface-variant">Membership #0042 • Registered Jan 2022</p>
<div class="flex items-center gap-4 mt-3">
<div class="flex items-center gap-1.5 text-on-tertiary-fixed-variant">
<span class="material-symbols-outlined text-[18px]">mail</span>
<span class="font-label-sm text-label-sm">james.miller@email.com</span>
</div>
<div class="flex items-center gap-1.5 text-on-tertiary-fixed-variant">
<span class="material-symbols-outlined text-[18px]">phone</span>
<span class="font-label-sm text-label-sm">+1 (555) 012-3456</span>
</div>
</div>
</div>
</div>
<div class="text-right">
<p class="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-1">Loan Identity</p>
<p class="font-headline-md text-headline-md text-secondary">#L-9021</p>
<p class="font-label-md text-label-md text-on-surface-variant mt-1">Requested: Oct 24, 2023</p>
</div>
</div>
<!-- Membership Snapshot -->
<div class="grid grid-cols-3 gap-4 mb-10">
<div class="p-4 bg-surface-container-low rounded-xl border border-outline-variant">
<p class="font-label-sm text-label-sm text-on-surface-variant mb-1">Active Loans</p>
<p class="font-headline-md text-headline-md text-primary">3 / 5</p>
</div>
<div class="p-4 bg-surface-container-low rounded-xl border border-outline-variant">
<p class="font-label-sm text-label-sm text-on-surface-variant mb-1">Overdue Items</p>
<p class="font-headline-md text-headline-md text-on-error">0</p>
</div>
<div class="p-4 bg-surface-container-low rounded-xl border border-outline-variant">
<p class="font-label-sm text-label-sm text-on-surface-variant mb-1">Total Borrows</p>
<p class="font-headline-md text-headline-md text-primary">142</p>
</div>
</div>
<!-- Requested Items Section -->
<div class="mb-10">
<h3 class="font-label-md text-label-md font-bold text-on-surface-variant uppercase tracking-widest mb-4">Requested Items (1)</h3>
<div class="bg-surface-bright border border-outline-variant rounded-xl p-5 mb-6">
<div class="flex gap-6 mb-6">
<div class="w-24 h-36 bg-cover bg-center rounded shadow-md border border-outline-variant" data-alt="Vertical book cover for 'Clean Code' by Robert C. Martin. Minimalist design with high-contrast text. Scholarly and professional book cover aesthetic, set in a clean digital frame. Modern corporate style." style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuCLwTH_yiXjWfOjHlBBpPPAsLH1y7e1YBlXH93paghYMDM-WLV71zxBaPny7-LU013kRf3Mts8OoONv40xzHbOa2dIuzBgPWXJKEbz6UXhov7jFglHCpiXjuDiGlI6HG2rpIehjHKTLklaSlxVZlXDy6YPWqZollZ10Dim8uX5rjpXuk706wfI3XK-6AqA2WJB-cHAC-epgRNjARn_GhsG7iMRJxubbIvhI1VpOkSLE3l3ChIWiK7VMuQ')"></div>
<div class="flex-1">
<div class="flex justify-between items-start">
<div>
<h4 class="font-headline-md text-headline-md text-primary-container">Clean Code</h4>
<p class="font-body-md text-body-md text-on-surface-variant">Robert C. Martin • 2008</p>
</div>
<span class="px-3 py-1 rounded-full bg-success/10 text-green-700 text-[11px] font-bold border border-green-200">AVAILABLE</span>
</div>
<p class="text-on-surface-variant mt-4 text-[13px] leading-relaxed italic">"Even bad code can function. But if code isn’t clean, it can bring a development organization to its knees."</p>
</div>
</div>
<!-- Available Copies List -->
<div class="pt-6 border-t border-outline-variant">
<h4 class="font-label-md text-label-md font-bold text-on-surface-variant mb-4">Available Physical Copies</h4>
<div class="grid grid-cols-1 gap-3">
<!-- Copy Row Selected -->
<div class="group flex items-center justify-between p-4 bg-secondary-fixed/20 border-2 border-secondary rounded-xl cursor-pointer transition-all" id="copy-1" onclick="selectCopy('copy-1')">
<div class="flex items-center gap-6">
<div class="flex flex-col">
<span class="text-[10px] font-bold text-on-surface-variant uppercase">Barcode</span>
<span class="font-label-md text-label-md font-bold text-primary">LL-004392</span>
</div>
<div class="flex flex-col">
<span class="text-[10px] font-bold text-on-surface-variant uppercase">Shelf</span>
<span class="font-label-md text-label-md text-on-surface-variant">A-12-04</span>
</div>
<div class="flex flex-col">
<span class="text-[10px] font-bold text-on-surface-variant uppercase">Condition</span>
<span class="font-label-md text-label-md text-on-surface-variant">New</span>
</div>
</div>
<div class="flex items-center gap-3">
<span class="px-2 py-1 rounded-lg bg-secondary text-on-secondary text-[10px] font-bold tracking-widest uppercase">Selected</span>
<span class="material-symbols-outlined text-secondary" style="font-variation-settings: 'FILL' 1;">check_circle</span>
</div>
</div>
<!-- Copy Row -->
<div class="group flex items-center justify-between p-4 bg-surface-container-low border border-outline-variant hover:border-secondary/50 rounded-xl cursor-pointer transition-all" id="copy-2" onclick="selectCopy('copy-2')">
<div class="flex items-center gap-6">
<div class="flex flex-col">
<span class="text-[10px] font-bold text-on-surface-variant uppercase">Barcode</span>
<span class="font-label-md text-label-md font-bold text-primary">LL-004393</span>
</div>
<div class="flex flex-col">
<span class="text-[10px] font-bold text-on-surface-variant uppercase">Shelf</span>
<span class="font-label-md text-label-md text-on-surface-variant">A-12-05</span>
</div>
<div class="flex flex-col">
<span class="text-[10px] font-bold text-on-surface-variant uppercase">Condition</span>
<span class="font-label-md text-label-md text-on-surface-variant">Good</span>
</div>
</div>
<div class="opacity-0 group-hover:opacity-100 transition-opacity">
<span class="material-symbols-outlined text-outline">radio_button_unchecked</span>
</div>
</div>
</div>
</div>
</div>
</div>
</div>
<!-- Action Bar -->
<div class="absolute bottom-0 left-0 right-0 h-20 bg-surface-container-lowest border-t border-outline-variant px-8 flex items-center justify-between z-10 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
<button class="flex items-center gap-2 px-6 py-3 rounded-xl border border-error text-error font-label-md text-label-md hover:bg-error-container/20 transition-all active:scale-95">
<span class="material-symbols-outlined">block</span>
                            Reject Request
                        </button>
<div class="flex items-center gap-4">
<p class="font-label-sm text-label-sm text-secondary hidden" id="selection-hint">1 Copy Reserved</p>
<button class="flex items-center gap-2 px-8 py-3 rounded-xl bg-primary-container text-white font-label-md text-label-md shadow-md hover:bg-primary transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed" id="approve-btn">
<span class="material-symbols-outlined">check_circle</span>
                                Approve Request
                            </button>
</div>
</div>
</div>
</div>
</main>
</div>
<script>
        function selectCopy(id) {
            // Remove selection from all copies
            const copies = ['copy-1', 'copy-2'];
            copies.forEach(copyId => {
                const el = document.getElementById(copyId);
                el.classList.remove('bg-secondary-fixed/20', 'border-2', 'border-secondary');
                el.classList.add('bg-surface-container-low', 'border', 'border-outline-variant');
                
                // Reset internal elements (this is simplified for the demo)
                const badge = el.querySelector('.px-2');
                const icon = el.querySelector('.material-symbols-outlined');
                const checkbox = el.querySelector('.opacity-0');
                
                if(badge) badge.remove();
                if(icon) {
                    icon.innerText = 'radio_button_unchecked';
                    icon.classList.remove('text-secondary');
                    icon.classList.add('text-outline');
                    icon.style.fontVariationSettings = "'FILL' 0";
                }
            });

            // Set selection on the clicked one
            const selected = document.getElementById(id);
            selected.classList.add('bg-secondary-fixed/20', 'border-2', 'border-secondary');
            selected.classList.remove('bg-surface-container-low', 'border', 'border-outline-variant');

            // Re-render UI for selected state
            const rightCluster = selected.querySelector('div:last-child');
            rightCluster.innerHTML = `
                <span class="px-2 py-1 rounded-lg bg-secondary text-on-secondary text-[10px] font-bold tracking-widest uppercase">Selected</span>
                <span class="material-symbols-outlined text-secondary" style="font-variation-settings: 'FILL' 1;">check_circle</span>
            `;
            rightCluster.classList.remove('opacity-0');

            // Enable Approve Button
            const btn = document.getElementById('approve-btn');
            btn.disabled = false;
            document.getElementById('selection-hint').classList.remove('hidden');
        }

        // Initialize state (first one is selected by default in our static render)
        window.onload = () => {
            const btn = document.getElementById('approve-btn');
            btn.disabled = false;
            document.getElementById('selection-hint').classList.remove('hidden');
        };
    </script>

</body></html>
