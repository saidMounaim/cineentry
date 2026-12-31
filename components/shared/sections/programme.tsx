import Link from "next/link";
import Poster from "@/components/shared/movie/poster";
import type { getProgramme } from "@/lib/actions/movie.actions";
import { formatPrice, formatShowDate } from "@/lib/utils";

const MAX_SHOWS = 4;

const Programme = ({
  movies,
}: {
  movies: Awaited<ReturnType<typeof getProgramme>>;
}) => (
  <section
    id="programme"
    className="mx-auto max-w-[1440px] scroll-mt-16 px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
  >
    <h2 className="display text-5xl lg:text-7xl">Pick a time</h2>
    <p className="mt-4 max-w-md text-muted-foreground">
      Choose a showing to go straight to the seat map.
    </p>

    <ul className="mt-12 border-t">
      {movies.map((movie) => (
        <li
          key={movie.id}
          className="grid grid-cols-[72px_1fr] gap-x-5 gap-y-5 border-b py-6 lg:grid-cols-[88px_minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-x-8"
        >
          <Poster
            title={movie.title}
            posterUrl={movie.posterUrl}
            sizes="88px"
            decorative
            className="rounded"
          />
          <div className="self-center">
            <h3 className="display text-3xl lg:text-4xl">
              <Link
                href={`/movie/${movie.id}`}
                className="underline-offset-4 hover:underline"
              >
                {movie.title}
              </Link>
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              <span className="capitalize">{movie.genre}</span>,{" "}
              {movie.duration}
            </p>
          </div>

          <div className="col-span-2 flex flex-wrap items-center gap-2 lg:col-span-1 lg:justify-end">
            {movie.shows.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No showings scheduled yet
              </p>
            )}
            {movie.shows.slice(0, MAX_SHOWS).map((show) => {
              const label = (
                <>
                  <span className="block text-lg font-semibold tabular-nums leading-tight">
                    {show.showTime}
                  </span>
                  <span className="block text-xs">
                    {formatShowDate(show.showDate)},{" "}
                    {show.soldOut ? "sold out" : formatPrice(show.ticketPrice)}
                  </span>
                </>
              );
              return show.soldOut ? (
                <span
                  key={show.id}
                  className="rounded-lg border border-dashed px-4 py-2.5 text-muted-foreground"
                >
                  {label}
                </span>
              ) : (
                <Link
                  key={show.id}
                  href={`/book-ticket/${show.id}`}
                  className="rounded-lg border border-foreground/30 px-4 py-2.5 transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {label}
                </Link>
              );
            })}
            {movie.shows.length > MAX_SHOWS && (
              <Link
                href={`/movie/${movie.id}`}
                className="px-3 py-3 text-sm underline underline-offset-4"
              >
                All {movie.shows.length} showings
              </Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  </section>
);

export default Programme;
