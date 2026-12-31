"use client";

import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { LogOut, Plus, Theater, Ticket } from "lucide-react";
import { getUserInitials } from "@/lib/utils";
import { useRouter } from "next/navigation";

const UserDropdown = () => {
  const router = useRouter();

  const { data: session } = authClient.useSession();

  if (!session) return null;

  const userInitials = getUserInitials(session?.user?.name);
  const avatarUrl = `https://avatar.vercel.sh/${userInitials}.svg?text=${userInitials}`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Account menu"
          className="relative h-10 w-10 rounded-full"
        >
          <Avatar className="h-10 w-10">
            <AvatarImage src={avatarUrl} alt={`User`} />
            <AvatarFallback className="bg-accent text-foreground font-semibold">
              {userInitials}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-56"
        align="end"
        forceMount
      >
        <div className="flex items-center justify-start gap-2 p-2">
          <div className="flex flex-col space-y-1 leading-none">
            <p className="font-medium">{session?.user.name}</p>
            <p className="w-[200px] truncate text-sm text-muted-foreground">
              {session?.user.email}
            </p>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            href="/my-tickets"
            className="flex items-center cursor-pointer"
          >
            <Ticket className="mr-2 h-4 w-4" />
            My Tickets
          </Link>
        </DropdownMenuItem>
        {session?.user?.role === "admin" && (
          <>
            <DropdownMenuItem asChild>
              <Link
                href="/create-movie"
                className="flex items-center cursor-pointer"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create movie
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link
                href="/create-show"
                className="flex items-center cursor-pointer"
              >
                <Theater className="mr-2 h-4 w-4" />
                Create show
              </Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="flex items-center text-destructive focus:text-destructive cursor-pointer"
          onClick={async () => {
            await authClient.signOut({
              fetchOptions: {
                onSuccess: () => {
                  router.push("/sign-in");
                },
              },
            });
          }}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserDropdown;
