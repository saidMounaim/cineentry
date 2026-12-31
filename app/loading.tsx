import { Loader2 } from "lucide-react";

export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[70svh]">
      <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
      <span className="sr-only">Loading...</span>
    </div>
  );
}
