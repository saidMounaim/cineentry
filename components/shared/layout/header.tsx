"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import UserDropdown from "../user/user-dropdown";
import { Button } from "@/components/ui/button";

const Header = () => {
  const { data: session } = authClient.useSession();

  return (
    <header className="sticky top-0 z-40 bg-background">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
      >
        <Link
          href="/"
          className="paper ticket display px-4 py-2 text-xl [--notch:0.3rem] [--tear:50%]"
        >
          Cineentry
        </Link>

        <div className="flex items-center gap-5 text-sm font-medium sm:gap-7">
          <Link
            href="/#programme"
            className="py-3 underline-offset-4 hover:underline"
          >
            Showtimes
          </Link>
          {session ? (
            <>
              <Link
                href="/my-tickets"
                className="hidden py-3 underline-offset-4 hover:underline sm:block"
              >
                My tickets
              </Link>
              <UserDropdown />
            </>
          ) : (
            <Button asChild variant="outline" size="sm">
              <Link href="/sign-in">Sign in</Link>
            </Button>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
