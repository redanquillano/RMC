'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu } from 'lucide-react'
import { NAV_ITEMS, SITE } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Logo3D } from '@/components/Logo3D'
import { Button } from '@/components/ui/button'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

const aboutItem = NAV_ITEMS.find((item) => item.href === '/about')
const careersItem = NAV_ITEMS.find((item) => item.href === '/careers')
const partnershipsItem = NAV_ITEMS.find((item) => item.href === '/partnerships')
const servicesItem = NAV_ITEMS.find((item) => item.href === '/services')
const solutionsItem = NAV_ITEMS.find((item) => item.href === '/solutions')

const navLinkClass =
  'relative rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

export function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="container-page flex h-[4.25rem] items-center justify-between gap-4 lg:h-[4.5rem]">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-label={`${SITE.name} home`}
        >
          <Logo3D variant="compact" />
          <span className="truncate text-[0.95rem] font-semibold tracking-tight sm:text-base">
            {SITE.name}
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          <nav aria-label="Primary navigation" className="hidden lg:block">
            <NavigationMenu>
              <NavigationMenuList className="gap-0.5">
                {aboutItem && (
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link
                        href={aboutItem.href}
                        className={cn(
                          navLinkClass,
                          isActive(pathname, aboutItem.href) &&
                            'text-foreground after:absolute after:inset-x-3 after:bottom-0.5 after:h-px after:bg-primary'
                        )}
                        aria-current={isActive(pathname, aboutItem.href) ? 'page' : undefined}
                      >
                        {aboutItem.label}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                )}

                {servicesItem?.children && (
                  <NavigationMenuItem>
                    <NavigationMenuTrigger
                      className={cn(
                        navLinkClass,
                        'h-auto px-3 py-2',
                        isActive(pathname, servicesItem.href) &&
                          'text-foreground after:absolute after:inset-x-3 after:bottom-0.5 after:h-px after:bg-primary'
                      )}
                    >
                      {servicesItem.label}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div className="w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-border/60 bg-popover/95 p-2 shadow-xl backdrop-blur-xl">
                        <NavigationMenuLink asChild>
                          <Link
                            href={servicesItem.href}
                            className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted/70"
                          >
                            All services
                            <span aria-hidden="true" className="text-primary" data-arrow>
                              &rarr;
                            </span>
                          </Link>
                        </NavigationMenuLink>
                        <div className="mt-1 grid gap-0.5">
                          {servicesItem.children.map((child) => (
                            <NavigationMenuLink asChild key={child.href}>
                              <Link
                                href={child.href}
                                className="rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                              >
                                {child.label}
                              </Link>
                            </NavigationMenuLink>
                          ))}
                        </div>
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )}

                {solutionsItem && (
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link
                        href={solutionsItem.href}
                        className={cn(
                          navLinkClass,
                          isActive(pathname, solutionsItem.href) &&
                            'text-foreground after:absolute after:inset-x-3 after:bottom-0.5 after:h-px after:bg-primary'
                        )}
                        aria-current={isActive(pathname, solutionsItem.href) ? 'page' : undefined}
                      >
                        {solutionsItem.label}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                )}

                {careersItem && (
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link
                        href={careersItem.href}
                        className={cn(
                          navLinkClass,
                          isActive(pathname, careersItem.href) &&
                            'text-foreground after:absolute after:inset-x-3 after:bottom-0.5 after:h-px after:bg-primary'
                        )}
                        aria-current={isActive(pathname, careersItem.href) ? 'page' : undefined}
                      >
                        {careersItem.label}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                )}

                {partnershipsItem && (
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link
                        href={partnershipsItem.href}
                        className={cn(
                          navLinkClass,
                          isActive(pathname, partnershipsItem.href) &&
                            'text-foreground after:absolute after:inset-x-3 after:bottom-0.5 after:h-px after:bg-primary'
                        )}
                        aria-current={
                          isActive(pathname, partnershipsItem.href) ? 'page' : undefined
                        }
                      >
                        {partnershipsItem.label}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                )}
              </NavigationMenuList>
            </NavigationMenu>
          </nav>

          <Button asChild className="ml-2 hidden h-9 rounded-full px-5 sm:inline-flex">
            <Link href="/contact" prefetch={false}>
              Contact us
            </Link>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-9 rounded-full lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[min(88vw,22rem)] gap-0 border-l border-black/5 bg-card/95 p-0 backdrop-blur-xl"
            >
              <SheetHeader className="border-b border-border/70 p-6 text-left">
                <div className="flex items-center gap-3">
                  <Logo3D variant="compact" />
                  <div>
                    <SheetTitle>Menu</SheetTitle>
                    <SheetDescription>Navigate {SITE.name}.</SheetDescription>
                  </div>
                </div>
              </SheetHeader>

              <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
                <SheetClose asChild>
                  <Link
                    href="/"
                    className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    Home
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/about"
                    className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    About
                  </Link>
                </SheetClose>

                <p className="mt-3 px-3 pt-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Services
                </p>
                <SheetClose asChild>
                  <Link
                    href="/services"
                    className="rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    All services
                  </Link>
                </SheetClose>
                {servicesItem?.children?.map((child) => (
                  <SheetClose asChild key={child.href}>
                    <Link
                      href={child.href}
                      className="rounded-lg py-2 pr-3 pl-6 text-sm text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                    >
                      {child.label}
                    </Link>
                  </SheetClose>
                ))}

                {solutionsItem && (
                  <SheetClose asChild>
                    <Link
                      href={solutionsItem.href}
                      className={cn(
                        'mt-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                        isActive(pathname, solutionsItem.href) && 'bg-muted/80 text-foreground'
                      )}
                      aria-current={isActive(pathname, solutionsItem.href) ? 'page' : undefined}
                    >
                      {solutionsItem.label}
                    </Link>
                  </SheetClose>
                )}

                <SheetClose asChild>
                  <Link
                    href="/careers"
                    className="mt-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    Careers
                  </Link>
                </SheetClose>
                {partnershipsItem && (
                  <SheetClose asChild>
                    <Link
                      href={partnershipsItem.href}
                      className={cn(
                        'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                        isActive(pathname, partnershipsItem.href) && 'bg-muted/80 text-foreground'
                      )}
                      aria-current={isActive(pathname, partnershipsItem.href) ? 'page' : undefined}
                    >
                      {partnershipsItem.label}
                    </Link>
                  </SheetClose>
                )}
              </div>

              <SheetFooter className="border-t border-border/70 p-4">
                <SheetClose asChild>
                  <Button asChild className="w-full rounded-full">
                    <Link href="/contact" prefetch={false}>
                      Contact us
                    </Link>
                  </Button>
                </SheetClose>
                <a
                  href={SITE.phoneHref}
                  className="text-center text-sm text-muted-foreground hover:text-foreground"
                >
                  {SITE.phone}
                </a>
                <a
                  href={SITE.emailHref}
                  className="text-center text-sm text-muted-foreground hover:text-foreground"
                >
                  {SITE.email}
                </a>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
