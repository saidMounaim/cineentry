import Poster from "@/components/shared/movie/poster";
import { Button } from "@/components/ui/button";
import { getMovieById } from "@/lib/actions/movie.actions";
import { getShowsByMovieId } from "@/lib/actions/show.actions";
import { cn, formatPrice, formatShowDate } from "@/lib/utils";
import { format } from "date-fns";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function MovieDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const movie = await getMovieById(id);

  if (!movie) {
    return notFound();
  }

  const shows = await getShowsByMovieId(movie.id);

  const facts = [
    ["Director", movie.director],
    ["Running time", movie.duration],
    ["Genre", movie.genre],
    ["Released", format(movie.releaseDate, "d MMMM yyyy")],
  ];

  return (
    <div className="mx-auto grid max-w-[1440px] gap-10 px-5 pb-24 pt-6 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12 lg:pt-10">
      <div className="w-[62%] sm:w-[45%] lg:sticky lg:top-24 lg:col-span-5 lg:w-[min(100%,calc((100svh-8.5rem)*2/3))] lg:self-start">
        <Poster
          title={movie.title}
          posterUrl={movie.posterUrl}
          sizes="(min-width: 1024px) 520px, 70vw"
          priority
        />
      </div>

      <div className="lg:col-span-7">
        <h1
          className={cn(
            "display",
            movie.title.length > 18
              ? "text-[clamp(2.75rem,5.5vw,5.5rem)]"
              : "text-[clamp(3.75rem,8.5vw,8.5rem)]"
          )}
        >
          {movie.title}
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed">
          {movie.description}
        </p>

        <dl className="mt-8 grid max-w-xl grid-cols-2 gap-x-8 gap-y-4 text-sm">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="mt-0.5 font-medium first-letter:uppercase">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <h2 className="display mt-14 text-4xl lg:text-5xl">Showtimes</h2>
        {shows.length === 0 ? (
          <p className="mt-5 border-t pt-5 text-muted-foreground">
            No showings scheduled for this film yet.
          </p>
        ) : (
          <ul className="mt-5 border-t">
            {shows.map((show) => {
              const soldOut = show.availableSeats <= 0;
              return (
                <li
                  key={show.id}
                  className="flex items-center justify-between gap-4 border-b py-4"
                >
                  <div
                    className={cn(
                      "flex items-center gap-5 sm:gap-8",
                      soldOut && "text-muted-foreground"
                    )}
                  >
                    <span className="display w-[4.25rem] shrink-0 text-4xl tabular-nums sm:w-24 sm:text-5xl">
                      {show.showTime}
                    </span>
                    <div className="text-sm">
                      <p className="font-medium">
                        {formatShowDate(show.showDate)}
                      </p>
                      <p className="mt-0.5 text-muted-foreground">
                        {formatPrice(show.ticketPrice)}
                        {!soldOut &&
                          `, ${show.availableSeats} of ${show.totalSeats} seats left`}
                      </p>
                    </div>
                  </div>
                  {soldOut ? (
                    <span className="px-2 text-sm text-muted-foreground">
                      Sold out
                    </span>
                  ) : (
                    <Button asChild>
                      <Link href={`/book-ticket/${show.id}`}>Pick seats</Link>
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
