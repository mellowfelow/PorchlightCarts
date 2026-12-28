'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { ChevronDown, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { SITE } from '@/lib/site';
import { useStore } from './StoreProvider';
import BrandLogo from './BrandLogo';

interface MenuLeaf {
  label: string;
  href: string;
}
interface MenuGroup {
  label: string;
  href?: string;
  children: Array<MenuLeaf | MenuGroup>;
}
type MenuNode = MenuLeaf | MenuGroup;

function hasChildren(item: MenuNode): item is MenuGroup {
  return 'children' in item && Array.isArray((item as MenuGroup).children);
}

/**
 * Top Bar Contract:
 * Exactly 3 zones separated by clean horizontal spacing:
 * Zone 1: Single brand lockup (lantern emblem + single-line wordmark)
 * Zone 2: Top-level menu (Shop dropdown, Parts & Accessories, Blog, About Us, Contact)
 * Zone 3: 1 primary action (Cart button)
 */
export default function Nav() {
  const pathname = usePathname();
  const { cartCount, setCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E3DB]/90 bg-[#FAFAF7]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Brand mark + single-line wordmark */}
        <Link
          href="/"
          aria-label={`${SITE.name} — Home`}
          className="whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
        >
          <BrandLogo variant="dark" size="md" />
        </Link>

        {/* Zone 2: Top-level navigation (Shop dropdown, Parts & Accessories, Blog, About Us, Contact) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-[#525C55]"
        >
          {(SITE.menu as unknown as MenuNode[]).map((item) => {
            const href = 'href' in item ? item.href : undefined;
            const prefix = href?.replace(/\/$/, '') ?? '';
            const active =
              (!!href && pathname === href) || Boolean(href && pathname && pathname.startsWith(prefix));

            if (hasChildren(item)) {
              return (
                <div key={item.label} className="group relative py-1">
                  <Link
                    href={item.href ?? '#'}
                    className={`relative flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#161B18] ${
                      active ? 'text-[#161B18]' : ''
                    }`}
                  >
                    {item.label}
                    <ChevronDown className="h-3 w-3 transition-transform group-hover:rotate-180" />
                    {active ? (
                      <motion.span
                        layoutId="nav-active-underline"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[20px] h-[2px] bg-[#1B4332]"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[20px] h-[2px] origin-left scale-x-0 bg-[#C89446] transition-transform duration-200 ease-out group-hover:scale-x-100"
                      />
                    )}
                  </Link>

                  {/* Dropdown */}
                  <div className="invisible absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 pt-3 opacity-0 transition-[opacity,visibility] duration-150 group-hover:visible group-hover:opacity-100">
                    <div className="rounded-lg border border-[#E5E3DB] bg-white p-2 shadow-lg">
                      {item.children.map((child) => (
                        <div key={child.label}>
                          {hasChildren(child) ? (
                            <div className="px-3 pt-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wide text-[#9CA39C]">
                              {child.label}
                            </div>
                          ) : (
                            <Link
                              href={child.href}
                              className="block rounded-md px-3 py-2 text-sm text-[#161B18] hover:bg-[#F2F1EC]"
                            >
                              {child.label}
                            </Link>
                          )}
                          {hasChildren(child) &&
                            child.children.map((grandchild) => (
                              <Link
                                key={grandchild.label}
                                href={(grandchild as MenuLeaf).href}
                                className="block rounded-md px-3 py-2 pl-5 text-sm text-[#161B18] hover:bg-[#F2F1EC]"
                              >
                                {grandchild.label}
                              </Link>
                            ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#161B18] ${
                  active ? 'text-[#161B18]' : ''
                }`}
              >
                {item.label}
                {active ? (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[20px] h-[2px] bg-[#1B4332]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[20px] h-[2px] origin-left scale-x-0 bg-[#C89446] transition-transform duration-200 ease-out group-hover:scale-x-100"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Search + Cart */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/search/"
            aria-label="Search catalog"
            className="hidden md:inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E5E3DB] bg-white text-[#525C55] hover:border-[#1B4332] hover:text-[#161B18] transition-colors"
          >
            <Search className="h-4 w-4" />
          </Link>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setCartOpen(true)}
            aria-label={`Open shopping cart (${cartCount} items)`}
            className="inline-flex items-center gap-2 rounded-md bg-[#1B4332] px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#143326] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Cart</span>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.8, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                className="font-mono text-[11px] tabular-nums"
              >
                ({cartCount})
              </motion.span>
            )}
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E5E3DB] bg-white text-[#161B18] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Scroll-linked brushed brass reading hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#1B4332] via-[#C89446] to-[#E5BC70]"
      />

      {/* Animated Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-[#E5E3DB] bg-white px-4 py-4 shadow-md md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {(SITE.menu as unknown as MenuNode[]).map((item) =>
                hasChildren(item) ? (
                  <div key={item.label} className="py-1">
                    <Link
                      href={item.href ?? '#'}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-md px-3 py-2.5 text-sm font-semibold text-[#161B18] hover:bg-[#F2F1EC]"
                    >
                      {item.label}
                    </Link>
                    <div className="ml-2 flex flex-col gap-0.5 border-l border-[#ECEAE3] pl-3">
                      {item.children.map((child) =>
                        hasChildren(child) ? (
                          <div key={child.label}>
                            <div className="px-3 pt-2 pb-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#9CA39C]">
                              {child.label}
                            </div>
                            {child.children.map((grandchild) => (
                              <Link
                                key={grandchild.label}
                                href={(grandchild as MenuLeaf).href}
                                onClick={() => setMobileOpen(false)}
                                className="block rounded-md px-3 py-2 pl-5 text-sm text-[#525C55] hover:bg-[#F2F1EC]"
                              >
                                {grandchild.label}
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setMobileOpen(false)}
                            className="block rounded-md px-3 py-2 text-sm text-[#525C55] hover:bg-[#F2F1EC]"
                          >
                            {child.label}
                          </Link>
                        )
                      )}
                    </div>
                  </div>
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md px-3 py-2.5 text-sm font-medium text-[#161B18] hover:bg-[#F2F1EC]"
                  >
                    {item.label}
                  </Link>
                )
              )}
              <div className="my-2 border-t border-[#ECEAE3]" />
              <Link
                href="/faq/"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm text-[#525C55] hover:bg-[#F2F1EC]"
              >
                Shipping &amp; FAQ
              </Link>
              <Link
                href="/search/"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm text-[#525C55] hover:bg-[#F2F1EC]"
              >
                Search Catalog
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
