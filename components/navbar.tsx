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
      className="flex items-center gap-2.5 min-h-[44px] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#81b64c] rounded"
    >
      <span
        aria-hidden="true"
        className="relative flex h-7 w-7 items-center justify-center"
      >
        <span className="h-4 w-4 rounded-full bg-[#141414] border border-white/40 -mr-1.5 z-10" />
        <span className="h-4 w-4 rounded-full bg-[#f0f0f0] border border-black/20" />
      </span>
      <span className="text-lg font-bold tracking-tight text-white">
        Overturn
      </span>
    </Link>
  );
}

function NavbarContent() {
  const pathname = usePathname();
  const user = useUser();

  return (
    <header className="sticky top-0 z-40 bg-[#262421] border-b border-white/[0.08] pt-[env(safe-area-inset-top,0px)]">
      <nav
        aria-label="Main navigation"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex items-center justify-between h-14 gap-4">
          <div className="flex items-center gap-6">
            <BrandMark />

            <div className="hidden md:flex items-center gap-1">
              <Link
                href="/game/ai"
                className={cn(
                  "px-3 py-1.5 rounded text-sm font-medium transition-colors",
                  pathname?.startsWith("/game")
                    ? "bg-white/10 text-white"
                    : "text-[#c3c2c0] hover:text-white hover:bg-white/[0.06]",
                )}
              >
                Play
              </Link>
              <Link
                href="/how-to-play"
                className={cn(
                  "px-3 py-1.5 rounded text-sm font-medium transition-colors",
                  pathname === "/how-to-play"
                    ? "bg-white/10 text-white"
                    : "text-[#c3c2c0] hover:text-white hover:bg-white/[0.06]",
                )}
              >
                Learn
              </Link>
              <Link
                href="/leaderboard"
                className={cn(
                  "px-3 py-1.5 rounded text-sm font-medium transition-colors",
                  pathname === "/leaderboard"
                    ? "bg-white/10 text-white"
                    : "text-[#c3c2c0] hover:text-white hover:bg-white/[0.06]",
                )}
              >
                Leaderboard
              </Link>
            </div>
          </div>

          <div className="hidden lg:block flex-1 max-w-xs mx-4">
            <FriendSearch />
          </div>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="gap-2 h-9 text-sm text-[#e0dfdd] hover:text-white hover:bg-white/[0.08]"
                  >
                    <User className="h-4 w-4" />
                    <span className="max-w-[140px] truncate">
                      {user.displayName || user.primaryEmail || "Profile"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 bg-[#262421] border-white/10">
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
              <>
                <Button
                  variant="ghost"
                  asChild
                  size="sm"
                  className="text-[#e0dfdd] hover:text-white hover:bg-white/[0.08]"
                >
                  <Link href="/auth/signin">Log In</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className="bg-[#81b64c] hover:bg-[#95c660] text-white font-semibold"
                >
                  <Link href="/auth/signup">Sign Up</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden flex items-center gap-1">
            {!user && (
              <Button
                asChild
                size="sm"
                className="min-h-[40px] px-3 bg-[#81b64c] hover:bg-[#95c660] text-white font-semibold"
              >
                <Link href="/auth/signin">Log In</Link>
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation menu"
                  className="h-11 w-11 text-[#e0dfdd]"
                >
                  {user ? <User className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 bg-[#262421] border-white/10">
                <DropdownMenuLabel>
                  {user ? user.displayName || "My Account" : "Menu"}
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
                        Log In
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
        <header className="sticky top-0 z-40 bg-[#262421] border-b border-white/[0.08] h-14" />
      }
    >
      <NavbarContent />
    </Suspense>
  );
}
