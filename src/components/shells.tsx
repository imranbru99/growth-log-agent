import Link from "next/link";
import { Disclaimer } from "@/components/disclaimer";
import { Logo } from "@/components/bits";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SessionUser } from "@/lib/types";
import { logout } from "@/server/auth-actions";

const PUBLIC = [
  ["/about", "About"],
  ["/how-it-works", "How it works"],
  ["/tape", "Tape"],
  ["/household", "Household"],
  ["/features", "Features"],
  ["/pricing", "Plans"],
  ["/blog", "Journal"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
] as const;

export function SiteHeader({ user, companyName }: { user: SessionUser | null; companyName: string }) {
  return (
    <header className="site-bar">
      <div className="bar-row">
        <Logo />
        <span className="sr-only">{companyName}</span>
        <nav className="top-nav" aria-label="Public">
          {PUBLIC.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="bar-actions">
          <ThemeToggle />
          {user ? (
            <Link className="btn" href="/dashboard">
              Open book
            </Link>
          ) : (
            <Link className="btn" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ supportEmail }: { supportEmail: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <Disclaimer />
        <div className="footer-row">
          <p style={{ maxWidth: "36rem", margin: 0 }}>
            Software contact: Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>. Book mail: {supportEmail}.
          </p>
          <nav className="footer-links" aria-label="Footer">
            <Link href="/disclaimer">Disclaimer</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/accessibility">Access</Link>
            <Link href="/ledger">What is stored</Link>
            <a href="https://github.com/imranbru99">GitHub</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

const DESK = [
  ["/dashboard", "Dashboard"],
  ["/book", "The book"],
  ["/children", "Children"],
  ["/children/new", "Add a child"],
  ["/measures", "Measures"],
  ["/measures/new", "Add a measure"],
  ["/changes", "Changes"],
  ["/timeline", "Timeline"],
  ["/export", "CSV"],
  ["/guide", "Guide"],
  ["/notifications", "Notices"],
  ["/profile", "Profile"],
  ["/settings", "Preferences"],
] as const;

function current(path: string, href: string) {
  if (href === "/admin" || href === "/dashboard") return path === href;
  if (path === href) return true;
  if (href.endsWith("/new")) return false;
  return path.startsWith(`${href}/`) && !path.includes("/new");
}

export function DeskShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <div className="desk">
      <aside className="spine">
        <Logo />
        <p style={{ margin: "0.8rem 0 0" }}>{user.name}</p>
        <p className="muted spine-muted" style={{ margin: 0 }}>
          {user.role}
        </p>
        <nav aria-label="Your book">
          {DESK.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
          {user.role !== "USER" ? (
            <Link className="nav-link" href="/admin" aria-current={path.startsWith("/admin") ? "page" : undefined}>
              Office
            </Link>
          ) : null}
        </nav>
        <form action={logout} style={{ marginTop: "1rem" }}>
          <button className="btn btn-ghost" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <div className="desk-main">
        {children}
        <Disclaimer />
      </div>
    </div>
  );
}

const OFFICE = [
  ["/admin", "Overview"],
  ["/admin/children", "Children"],
  ["/admin/measures", "Measures"],
  ["/admin/users", "People"],
  ["/admin/roles", "Roles"],
  ["/admin/permissions", "Permissions"],
  ["/admin/jobs", "Jobs"],
  ["/admin/audit", "Audit"],
  ["/admin/settings", "Settings"],
  ["/admin/blog", "Journal"],
  ["/admin/contacts", "Messages"],
  ["/admin/notifications", "Notices"],
  ["/admin/testimonials", "Quotes"],
  ["/admin/pricing", "Plans"],
  ["/admin/media", "Media"],
] as const;

export function AdminShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <div className="desk">
      <aside className="spine">
        <Logo />
        <p style={{ margin: "0.8rem 0 0" }}>Office</p>
        <p className="muted spine-muted" style={{ margin: 0 }}>
          {user.name}
        </p>
        <nav aria-label="Office">
          {OFFICE.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
          <Link className="nav-link" href="/dashboard">
            Your book
          </Link>
        </nav>
        <form action={logout} style={{ marginTop: "1rem" }}>
          <button className="btn btn-ghost" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <div className="desk-main">
        {children}
        <Disclaimer />
      </div>
    </div>
  );
}
