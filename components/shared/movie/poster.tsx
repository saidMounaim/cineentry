import Image from "next/image";
import { cn } from "@/lib/utils";

interface PosterProps {
  title: string;
  posterUrl?: string | null;
  sizes: string;
  priority?: boolean;
  decorative?: boolean;
  className?: string;
}

/** Fills a 2:3 box so the poster's own title is never cropped. */
const Poster = ({
  title,
  posterUrl,
  sizes,
  priority,
  decorative,
  className,
}: PosterProps) => (
  <div
    className={cn(
      "relative aspect-[2/3] overflow-hidden rounded-lg bg-accent",
      className
    )}
  >
    {posterUrl ? (
      <Image
        src={posterUrl}
        alt={decorative ? "" : `${title} poster`}
        fill
        sizes={sizes}
        priority={priority}
        draggable={false}
        className="object-cover"
      />
    ) : (
      <span className="display absolute inset-0 flex items-end p-[8%] text-2xl">
        {title}
      </span>
    )}
  </div>
);

export default Poster;
