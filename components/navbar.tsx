"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUser } from "@stackframe/stack";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  User,
  LogOut,
  Trophy,
  Settings,
  Menu,
  BookOpen,
  LogIn,
  UserPlus,
} from "lucide-react";
import { Suspense } from "react";
import { FriendSearch } from "@/components/friend-search";

function BrandMark() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 group min-h-[44px] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg"
    >
      <span
        aria-hidden="true"
        className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-900/40 border border-emerald-400/30 shadow-inner"
      >
        <span className="h-4 w-4 rounded-full bg-slate-950 ring-1 ring-white/40 -mr-1.5 z-10 shadow" />
        <span className="h-4 w-4 rounded-full bg-slate-100 ring-1 ring-slate-300 shadow" />
      </span>
      <span className="font-display text-xl font-extrabold tracking-tight text-foreground group-hover:text-emerald-300 transition-colors">
        Overturn
      </span>
    </Link>
  );
}

function NavbarContent() {
  const pathname = usePathname();
  const user = useUser();

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-white/[0.08] pt-[env(safe-area-inset-top,0px)]">
      <nav
        aria-label="Main navigation"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex items-center justify-between h-16 sm:h-18 gap-4">
          <div className="flex-shrink-0">
            <BrandMark />
          </div>

          {/* Desktop Friend Search */}
          <div className="hidden lg:block flex-1 max-w-sm mx-4">
            <FriendSearch />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            <Link
              href="/how-to-play"
              className={cn(
                "px-3.5 py-2 rounded-lg text-sm font-medium transition-colors min-h-[40px] inline-flex items-center",
                pathname === "/how-to-play"
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/[0.06]",
              )}
            >
              How to Play
            </Link>
            <Link
              href="/leaderboard"
              className={cn(
                "px-3.5 py-2 rounded-lg text-sm font-medium transition-colors min-h-[40px] inline-flex items-center",
                pathname === "/leaderboard"
                  ? "bg-amber-400/15 text-amber-200 border border-amber-400/30"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/[0.06]",
              )}
            >
              Leaderboard
            </Link>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="gap-2 min-h-[40px] border border-white/10 bg-white/[0.03] hover:bg-white/[0.08]"
                  >
                    <User className="h-4 w-4 text-emerald-400" />
                    <span className="max-w-[140px] truncate">
                      {user.displayName || user.primaryEmail || "Profile"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/leaderboard" className="cursor-pointer">
                      <Trophy className="mr-2 h-4 w-4" />
                      Leaderboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="cursor-pointer">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => user.signOut()}
                    className="cursor-pointer text-red-400 focus:text-red-300"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2 ml-1">
                <Button variant="ghost" asChild className="min-h-[40px]">
                  <Link href="/auth/signin">Sign In</Link>
                </Button>
                <Button
                  asChild
                  className="min-h-[40px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold"
                >
                  <Link href="/auth/signup">Sign Up</Link>
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu (accessible for both signed-in and guest users) */}
          <div className="md:hidden flex items-center gap-1">
            {!user && (
              <Button
                asChild
                size="sm"
                className="min-h-[44px] px-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold"
              >
                <Link href="/auth/signin">Sign In</Link>
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation menu"
                  className="h-11 w-11"
                >
                  {user ? (
                    <User className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  {user ? user.displayName || "My Account" : "Navigation"}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/how-to-play" className="cursor-pointer">
                    <BookOpen className="mr-2 h-4 w-4" />
                    How to Play
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/leaderboard" className="cursor-pointer">
                    <Trophy className="mr-2 h-4 w-4" />
                    Leaderboard
                  </Link>
                </DropdownMenuItem>
                {user ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/profile" className="cursor-pointer">
                        <User className="mr-2 h-4 w-4" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/settings" className="cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => user.signOut()}
                      className="cursor-pointer text-red-400 focus:text-red-300"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/auth/signin" className="cursor-pointer">
                        <LogIn className="mr-2 h-4 w-4" />
                        Sign In
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/auth/signup" className="cursor-pointer">
                        <UserPlus className="mr-2 h-4 w-4" />
                        Sign Up
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-white/[0.08]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="w-32 h-8 bg-white/5 rounded-lg animate-pulse" />
            <div className="flex items-center gap-2">
              <div className="w-20 h-8 bg-white/5 rounded-lg animate-pulse" />
              <div className="w-20 h-8 bg-white/5 rounded-lg animate-pulse" />
            </div>
          </div>
        </header>
      }
    >
      <NavbarContent />
    </Suspense>
  );
}
