import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-36">
      <h1 className="display text-7xl lg:text-9xl">Wrong screen</h1>
      <p className="mt-6 max-w-md text-muted-foreground">
        {"This page doesn't exist, or the film has left the programme."}
      </p>
      <Button asChild size="lg" className="mt-8">
        <Link href="/">See what is showing</Link>
      </Button>
    </div>
  );
}
