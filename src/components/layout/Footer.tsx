import Link from "next/link";
import { ExternalLink, Globe, Mail, MessageCircle } from "lucide-react";
import {
  DEFAULT_STORE_CONFIG,
  type MappedStoreConfig,
} from "@/modules/settings/types";

const FOOTER_COLUMNS = [
  {
    title: "Categorías",
    links: [
      {
        href: "/tienda?category=Partes+de+arriba",
        label: "Partes de arriba",
      },
      {
        href: "/tienda?category=Partes+de+abajo",
        label: "Partes de abajo",
      },
      { href: "/tienda?category=Calzado", label: "Calzado" },
      { href: "/tienda?category=Accesorios", label: "Accesorios" },
    ],
  },
  {
    title: "Marcas",
    links: [
      { href: "/tienda?brand=nike", label: "Nike" },
      { href: "/tienda?brand=adidas", label: "Adidas" },
      { href: "/tienda?brand=puma", label: "Puma" },
      { href: "/tienda?brand=under-armour", label: "Under Armour" },
      { href: "/tienda?brand=new-balance", label: "New Balance" },
      { href: "/tienda?brand=on-cloud", label: "On Cloud" },
    ],
  },
  {
    title: "Cuenta",
    links: [
      { href: "/cuenta", label: "Mi cuenta" },
      { href: "/login", label: "Iniciar sesión" },
      { href: "/registro", label: "Crear cuenta" },
      { href: "/carrito", label: "Bolsa de compras" },
    ],
  },
];

function resolveWhatsappLink(raw: string): { href: string; label: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return { href: trimmed, label: "WhatsApp" };
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length >= 6) {
    return { href: `https://wa.me/${digits}`, label: `WhatsApp · ${trimmed}` };
  }
  return { href: `tel:${trimmed}`, label: trimmed };
}

function resolveInstagramLink(raw: string): { href: string; label: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return { href: trimmed, label: "Instagram" };
  }
  const handle = trimmed.replace(/^@/, "");
  return {
    href: `https://instagram.com/${handle}`,
    label: `Instagram · @${handle}`,
  };
}

export function Footer({
  storeConfig,
}: {
  storeConfig?: MappedStoreConfig;
}) {
  const config = storeConfig ?? DEFAULT_STORE_CONFIG;
  const whatsappLink = resolveWhatsappLink(config.whatsapp);
  const instagramLink = resolveInstagramLink(config.instagram);
  const supportEmail = config.supportEmail.trim();
  const hasContactLinks = Boolean(whatsappLink || instagramLink || supportEmail);

  return (
    <footer className="border-t border-[var(--tpd-border)] bg-[var(--tpd-surface)] text-[var(--tpd-text-muted)]">
      <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-16 sm:px-6 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* 3 Navigation columns */}
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className="lg:col-span-3">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--tpd-text)]">
                {column.title}
              </h2>
              <div
                aria-hidden="true"
                className="mt-2.5 h-[2px] w-6"
                style={{ backgroundColor: "var(--brand-secondary)" }}
              />
              <ul className="mt-5 space-y-2.5 text-sm">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* 4th Column: Store Identity, Contact Links & Region */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-3">
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--tpd-text)]">
                {config.storeName}
              </h2>
              <div
                aria-hidden="true"
                className="mt-2.5 h-[2px] w-6"
                style={{ backgroundColor: "var(--brand-accent)" }}
              />
              <p className="mt-5 text-sm leading-relaxed text-[var(--tpd-text-muted)]">
                {config.footerDescription}
              </p>

              {hasContactLinks ? (
                <ul className="mt-5 space-y-2.5 text-xs">
                  {whatsappLink ? (
                    <li>
                      <a
                        href={whatsappLink.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
                      >
                        <MessageCircle
                          className="h-3.5 w-3.5 shrink-0 text-[var(--tpd-text-subtle)]"
                          aria-hidden="true"
                        />
                        <span>{whatsappLink.label}</span>
                      </a>
                    </li>
                  ) : null}

                  {instagramLink ? (
                    <li>
                      <a
                        href={instagramLink.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
                      >
                        <ExternalLink
                          className="h-3.5 w-3.5 shrink-0 text-[var(--tpd-text-subtle)]"
                          aria-hidden="true"
                        />
                        <span>{instagramLink.label}</span>
                      </a>
                    </li>
                  ) : null}

                  {supportEmail ? (
                    <li>
                      <a
                        href={`mailto:${supportEmail}`}
                        className="inline-flex items-center gap-2 text-[var(--tpd-text-muted)] transition-colors hover:text-[var(--tpd-text)]"
                      >
                        <Mail
                          className="h-3.5 w-3.5 shrink-0 text-[var(--tpd-text-subtle)]"
                          aria-hidden="true"
                        />
                        <span className="break-all">{supportEmail}</span>
                      </a>
                    </li>
                  ) : null}
                </ul>
              ) : null}
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-[2px] border border-[var(--tpd-border)] bg-[var(--tpd-tile)] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--tpd-text)]">
              <Globe
                className="h-3.5 w-3.5 text-[var(--tpd-text-subtle)]"
                aria-hidden="true"
              />
              <span>América Latina · USD</span>
            </div>
          </div>
        </div>

        {/* Clean Bottom Legal Bar */}
        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-[var(--tpd-border)] pt-6 text-xs text-[var(--tpd-text-subtle)] sm:flex-row sm:items-center">
          <p className="font-semibold uppercase tracking-[0.08em]">
            {config.tagline} · Envíos en USD
          </p>
          <p className="shrink-0 text-[var(--tpd-text-subtle)]">
            © {new Date().getFullYear()} {config.storeName}. Todos los derechos
            reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
