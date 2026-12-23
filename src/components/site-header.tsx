import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { ShoppingBag, FileText, Menu, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { useQuoteBuilder } from "@/lib/quote-context";
import { promotionsQuery } from "@/lib/queries";
import { promoPath } from "@/lib/promotions-defaults";
// The Lovable-hosted asset URL (cimperium-c-mark.png.asset.json) only resolves
// inside Lovable's own preview/hosting — it 404s on Netlify/Vercel. Use the
// copy checked into /public instead, which works on every host.
const logo = "/cimperium-c-mark.png";

const SECTIONS = [
  { id: "about", label: "About Us" },
  { id: "products", label: "Products" },
  { id: "services", label: "Services" },
  { id: "portfolio", label: "Portfolio" },
  { id: "blog", label: "Blog" },
];

// Standalone pages reachable from the top menu (not homepage anchors).
const PAGES = [{ to: "/creative-academy", label: "Creative Academy" }];

export function SiteHeader() {
  const { user, signOut, isAdmin } = useAuth();
  const { count, setOpen } = useCart();
  const { count: quoteCount, setOpen: setQuoteOpen } = useQuoteBuilder();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  // Promotions the admin placed in the top menu (e.g. Idea to Brand). They open in a new tab.
  const { data: promos } = useQuery(promotionsQuery);
  const navPromos = (promos ?? []).filter((p) => p.placement === "nav");

  const goToSection = (id: string) => async (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    if (location.pathname !== "/") {
      await navigate({ to: "/" });
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/75 backdrop-blur-xl"
      // iPhone notch / status bar: viewport-fit=cover lets the page run edge to
      // edge, so keep the bar clear of system UI (0 in normal Safari portrait).
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
      }}
    >
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2" aria-label="C Imperium home">
          <img
            src={logo}
            alt="C Imperium"
            className="h-8 w-8 object-contain"
          />
        </Link>

        <nav className="hidden items-center gap-7 text-xs font-mono uppercase tracking-[0.2em] md:flex">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} onClick={goToSection(s.id)} className="story-link text-muted-foreground hover:text-foreground transition-colors">
              {s.label}
            </a>
          ))}
          {PAGES.map((p) => (
            <Link key={p.to} to={p.to} className="nav-sweep rounded-sm px-3 py-1.5 text-foreground">
              {p.label}
            </Link>
          ))}
          {navPromos.map((p) => (
            <a
              key={p.slug}
              href={promoPath(p.slug)}
              target="_blank"
              rel="noopener"
              className="nav-sweep rounded-sm px-3 py-1.5 text-foreground"
            >
              {p.nav_label || p.title}
            </a>
          ))}
          {user ? (
            <>
              {isAdmin ? (
                <Link to="/dashboard" className="story-link text-muted-foreground hover:text-foreground transition-colors">Dashboard</Link>
              ) : (
                <Link to="/account" className="story-link text-muted-foreground hover:text-foreground transition-colors">My Account</Link>
              )}
              <button onClick={() => signOut()} className="story-link text-muted-foreground hover:text-foreground transition-colors">Sign out</button>
            </>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          {quoteCount > 0 && (
            <button
              onClick={() => setQuoteOpen(true)}
              aria-label="Open quote builder"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:text-imperium"
            >
              <FileText className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-imperium px-1 font-mono text-[9px] font-bold text-charleston">
                {quoteCount}
              </span>
            </button>
          )}
          {count > 0 && (
            <button
              onClick={() => setOpen(true)}
              aria-label="Open cart"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:text-imperium"
            >
              <ShoppingBag className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-imperium px-1 font-mono text-[9px] font-bold text-charleston">
                {count}
              </span>
            </button>
          )}
          <a href="#book" onClick={goToSection("book")} className="btn-cta hidden h-9 px-4 md:inline-flex">
            Let's Talk
          </a>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-border/40 bg-background/95 backdrop-blur-xl">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-sm font-mono uppercase tracking-[0.2em]">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={goToSection(s.id)}
                className="flex items-center py-2.5 text-muted-foreground hover:text-foreground"
              >
                {s.label}
              </a>
            ))}
            {PAGES.map((p) => (
              <Link
                key={p.to}
                to={p.to}
                onClick={() => setMenuOpen(false)}
                className="nav-sweep my-1 flex items-center rounded-sm px-3 py-2.5 text-foreground"
              >
                {p.label}
              </Link>
            ))}
            {navPromos.map((p) => (
              <a
                key={p.slug}
                href={promoPath(p.slug)}
                target="_blank"
                rel="noopener"
                onClick={() => setMenuOpen(false)}
                className="nav-sweep my-1 flex items-center rounded-sm px-3 py-2.5 text-foreground"
              >
                {p.nav_label || p.title}
              </a>
            ))}
            {user ? (
              <>
                {isAdmin ? (
                  <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center py-2.5 text-muted-foreground hover:text-foreground">Dashboard</Link>
                ) : (
                  <Link to="/account" onClick={() => setMenuOpen(false)} className="flex items-center py-2.5 text-muted-foreground hover:text-foreground">My Account</Link>
                )}
                <button onClick={() => { setMenuOpen(false); signOut(); }} className="flex items-center py-2.5 text-left text-muted-foreground hover:text-foreground">Sign out</button>
              </>
            ) : null}
            <a href="#book" onClick={goToSection("book")} className="btn-cta mt-3 h-11 w-full justify-center">
              Let's Talk
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}

