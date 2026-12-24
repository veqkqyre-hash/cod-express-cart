import { Link, useNavigate } from "@tanstack/react-router";
import { ShoppingBag, Menu, X, User, Heart, Search, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { supabase } from "@/integrations/supabase/client";

type Category = { id: string; slug: string; name_sq: string; name_en: string };

export function SiteHeader() {
  const { tr, lang, setLang } = useI18n();
  const { count } = useCart();
  const { count: wishCount } = useWishlist();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [isStaff, setIsStaff] = useState(false);
  const [q, setQ] = useState("");
  const megaTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    async function checkStaff(userId?: string) {
      if (!userId) return setIsStaff(false);
      const [a, m, ed] = await Promise.all([
        supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
        supabase.rpc("has_role", { _user_id: userId, _role: "manager" }),
        supabase.rpc("has_role", { _user_id: userId, _role: "editor" }),
      ]);
      setIsStaff(Boolean(a.data || m.data || ed.data));
    }
    supabase.auth.getUser().then(({ data }) => {
      setSignedIn(!!data.user);
      checkStaff(data.user?.id);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setSignedIn(!!session?.user);
      checkStaff(session?.user?.id);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const L = (sq: string, en: string) => (lang === "sq" ? sq : en);
  const bookingLabel = ({ sq: "Cakto termin", en: "Book appointment", de: "Termin buchen", fr: "Prendre rendez-vous" } as const)[lang];
  const infoLinks = [
    { to: "/faq" as const, label: L("Pyetjet e shpeshta", "FAQ") },
    { to: "/shipping" as const, label: L("Transporti", "Shipping") },
    { to: "/returns" as const, label: L("Kthimet", "Returns") },
    { to: "/privacy" as const, label: L("Privatësia", "Privacy") },
    { to: "/terms" as const, label: L("Kushtet", "Terms") },
  ];



  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("id,slug,name_sq,name_en").order("sort_order");
      return (data ?? []) as Category[];
    },
    staleTime: 5 * 60_000,
  });

  function openMega() { if (megaTimer.current) clearTimeout(megaTimer.current); setMegaOpen(true); }
  function closeMegaSoon() { megaTimer.current = setTimeout(() => setMegaOpen(false), 120); }

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    navigate({ to: "/shop", search: q.trim() ? { q: q.trim() } : {} });
  }

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-black text-white text-xs">
        <div className="container-app flex h-9 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2 truncate">
            <span className="hidden sm:inline">✦</span>
            <span className="truncate">{tr("announcementBar")}</span>
          </div>
          <a href="/#rezervo-termin" className="shrink-0 rounded-full bg-[var(--pink-deep)] px-3 py-1 text-[11px] font-semibold text-white hover:opacity-90">
            {bookingLabel}
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="container-app flex h-16 min-w-0 items-center gap-1.5 sm:gap-3 md:h-20 md:gap-5">
          {/* Logo */}
          <Link to="/" className="flex min-w-0 shrink items-center gap-1.5 sm:gap-2.5 lg:shrink-0" aria-label="Dreame Beauty Cosmetics">
            <span className="grid h-8 w-8 shrink-0 place-items-center sm:h-10 sm:w-10 md:h-11 md:w-11">
              <img src="/assets/dreame-symbol.svg" alt="" aria-hidden="true" className="col-start-1 row-start-1 h-7 w-7 object-contain brightness-0 invert sm:h-9 sm:w-9 md:h-10 md:w-10" />
              <svg aria-hidden="true" viewBox="-5 -5 336 392" className="pointer-events-none col-start-1 row-start-1 h-7 w-7 fill-white sm:h-9 sm:w-9 md:h-10 md:w-10">
                <path fillRule="evenodd" d="M52 83 L218 189 L50 295 Z M59 97 L204 187 L60 280 Z" />
              </svg>
            </span>
            <span className="flex min-w-0 flex-col font-display text-[14px] font-semibold leading-[1.05] tracking-tight min-[440px]:inline min-[440px]:text-lg sm:text-xl md:text-2xl"><span>Dreamè</span><span className="whitespace-nowrap text-[11px] min-[440px]:text-[inherit]"> Beauty Cosmetics</span></span>
          </Link>

          {/* Nav */}
          <nav className="hidden xl:flex items-center gap-7 text-sm font-medium">
            <div
              onMouseEnter={openMega}
              onMouseLeave={closeMegaSoon}
              className="relative"
            >
              <button className="inline-flex items-center gap-1 hover:text-[var(--pink-deep)] transition-colors">
                {tr("shop")} <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
            <Link to="/shop" search={{}} className="hover:text-[var(--pink-deep)] transition-colors">{tr("newArrivals")}</Link>
            <Link to="/blog" className="hover:text-[var(--pink-deep)] transition-colors">Blog</Link>
            <Link to="/contact" className="hover:text-[var(--pink-deep)] transition-colors">{tr("contact")}</Link>
            <a href="/#rezervo-termin" className="whitespace-nowrap font-semibold text-[var(--pink-deep)] hover:underline">{bookingLabel}</a>
            <div className="relative" onMouseEnter={() => setInfoOpen(true)} onMouseLeave={() => setInfoOpen(false)}>
              <button className="inline-flex items-center gap-1 hover:text-[var(--pink-deep)] transition-colors">
                Info <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {infoOpen && (
                <div className="absolute left-0 top-full z-50 min-w-44 rounded-xl border border-border bg-background p-2 shadow-elev">
                  {infoLinks.map((l) => (
                    <Link key={l.to} to={l.to} onClick={() => setInfoOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-secondary">
                      {l.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            {signedIn && <Link to="/account" className="hover:text-[var(--pink-deep)] transition-colors">{tr("myOrders")}</Link>}
            {isStaff && (
              <Link to="/admin" className="rounded-full bg-black px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90">
                {L("Paneli i adminit", "Admin panel")}
              </Link>
            )}
          </nav>


          {/* Search */}
          <form onSubmit={onSearchSubmit} className="ml-auto hidden md:flex flex-1 max-w-sm items-center gap-2 rounded-full border border-border bg-secondary/60 px-4 py-2 focus-within:border-[var(--pink-deep)] transition">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={tr("searchProducts")}
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </form>

          {/* Icons */}
          <div className="ml-auto flex shrink-0 items-center gap-0 sm:gap-1 md:ml-0">
            <div className="hidden xl:flex items-center gap-0.5 rounded-full border border-border px-1 py-0.5 text-[10px] mr-1">
              <button onClick={() => setLang("sq")} className={`px-2 py-1 rounded-full transition ${lang === "sq" ? "bg-black text-white" : "text-muted-foreground"}`}>SQ</button>
              <button onClick={() => setLang("en")} className={`px-2 py-1 rounded-full transition ${lang === "en" ? "bg-black text-white" : "text-muted-foreground"}`}>EN</button>
              <button onClick={() => setLang("de")} className={`px-2 py-1 rounded-full transition ${lang === "de" ? "bg-black text-white" : "text-muted-foreground"}`}>DE</button>
              <button onClick={() => setLang("fr")} className={`px-2 py-1 rounded-full transition ${lang === "fr" ? "bg-black text-white" : "text-muted-foreground"}`}>FR</button>
            </div>

            <Link to={signedIn ? "/account" : "/auth"} className="hidden xl:grid h-10 w-10 place-items-center rounded-full hover:bg-secondary transition" aria-label={tr("account")}>
              <User className="h-5 w-5" />
            </Link>

            <Link to="/wishlist" className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-secondary transition" aria-label={tr("wishlist")}>
              <Heart className="h-5 w-5" />
              {wishCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--pink-deep)] px-1 text-[10px] font-semibold text-white">
                  {wishCount}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-secondary transition" aria-label={tr("cart")}>
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--pink-deep)] px-1 text-[10px] font-semibold text-white">
                  {count}
                </span>
              )}
            </Link>

            <button type="button" className="xl:hidden grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-secondary" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open} aria-controls="mobile-site-menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mega menu (desktop) */}
        {megaOpen && categories && categories.length > 0 && (
          <div
            onMouseEnter={openMega}
            onMouseLeave={closeMegaSoon}
            className="hidden xl:block absolute left-0 right-0 border-t border-border bg-background shadow-elev animate-in fade-in slide-in-from-top-2 duration-200"
          >
            <div className="container-app grid grid-cols-4 gap-8 py-8">
              <div className="col-span-3 grid grid-cols-3 gap-x-8 gap-y-3">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    to="/shop"
                    search={{ category: c.slug }}
                    onClick={() => setMegaOpen(false)}
                    className="group flex items-center justify-between text-sm py-1.5 border-b border-transparent hover:border-[var(--pink-deep)] transition"
                  >
                    <span className="font-medium">{lang === "sq" ? c.name_sq : c.name_en}</span>
                    <ChevronDown className="h-3.5 w-3.5 -rotate-90 text-muted-foreground group-hover:text-[var(--pink-deep)] transition" />
                  </Link>
                ))}
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-[var(--pink-soft)] to-white p-5 border border-border text-[var(--ink)]">
                <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--pink-deep)]">{tr("newIn")}</div>
                <div className="mt-2 font-display text-xl leading-tight">{tr("megaPromoTitle")}</div>
                <p className="mt-2 text-xs text-black/60">{tr("megaPromoSub")}</p>
                <Link
                  to="/shop"
                  onClick={() => setMegaOpen(false)}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-black hover:text-[var(--pink-deep)] transition"
                >
                  {tr("shopNow")} →
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Mobile drawer */}
        {open && (
          <div id="mobile-site-menu" className="xl:hidden max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-t border-border/60 bg-background [-webkit-overflow-scrolling:touch]">
            <div className="container-app space-y-4 pt-4 pb-[calc(env(safe-area-inset-bottom)+5rem)]">
              <form onSubmit={(event) => { onSearchSubmit(event); setOpen(false); }} className="flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-4 py-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={tr("searchProducts")}
                  className="w-full bg-transparent text-sm outline-none"
                />
              </form>
              <div className="flex flex-wrap items-center gap-2 border-b border-border/60 pb-3" aria-label="Language">
                {(["sq", "en", "de", "fr"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    aria-pressed={lang === code}
                    className={`min-h-10 min-w-12 rounded-full border px-3 text-xs font-semibold uppercase transition ${lang === code ? "border-[var(--pink-deep)] bg-[var(--pink-deep)] text-white" : "border-border text-foreground"}`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              {/* Categories belong at the TOP of the mobile menu, not below
                  the long navigation list where iPhone Safari obscures them. */}
              <section className="border-b border-border/60 pb-4" aria-label={tr("categories")}>
                <div className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--pink-deep)]">
                  {tr("categories")}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {categories?.map((c) => (
                    <Link
                      key={c.id}
                      to="/shop"
                      search={{ category: c.slug }}
                      onClick={() => setOpen(false)}
                      className="flex min-h-12 min-w-0 items-center rounded-xl bg-secondary/80 px-3 py-2.5 text-[13px] font-medium leading-snug text-foreground break-words transition hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--pink-deep)]"
                    >
                      {lang === "sq" ? c.name_sq : c.name_en}
                    </Link>
                  ))}
                </div>
              </section>
              <nav className="flex flex-col text-sm">
                <Link to="/shop" className="py-2 font-medium" onClick={() => setOpen(false)}>{tr("shop")}</Link>
                <Link to="/wishlist" className="py-2 font-medium" onClick={() => setOpen(false)}>{tr("wishlist")}</Link>
                <Link to="/blog" className="py-2 font-medium" onClick={() => setOpen(false)}>Blog</Link>
                <Link to="/contact" className="py-2 font-medium" onClick={() => setOpen(false)}>{tr("contact")}</Link>
                <a href="/#rezervo-termin" className="py-2 font-semibold text-[var(--pink-deep)]" onClick={() => setOpen(false)}>{bookingLabel}</a>
                {infoLinks.map((l) => (
                  <Link key={l.to} to={l.to} className="py-2 text-muted-foreground" onClick={() => setOpen(false)}>{l.label}</Link>
                ))}
                {signedIn ? (
                  <Link to="/account" className="py-2 font-medium" onClick={() => setOpen(false)}>{tr("myOrders")}</Link>
                ) : (
                  <Link to="/auth" className="py-2 font-medium" onClick={() => setOpen(false)}>{tr("login")}</Link>
                )}
                {isStaff && (
                  <Link to="/admin" className="mt-2 rounded-full bg-black px-4 py-2 text-center text-xs font-semibold text-white" onClick={() => setOpen(false)}>
                    {L("Paneli i adminit", "Admin panel")}
                  </Link>
                )}
              </nav>


            </div>
          </div>
        )}
      </header>
    </>
  );
}
