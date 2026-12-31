import SeatSelector from "@/components/shared/show/seat-selector";
import { getAllSeatsReserved, getShowById } from "@/lib/actions/show.actions";
import { formatShowDate, hasShowStarted } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function BookTicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const show = await getShowById(id);

  if (!show) {
    return notFound();
  }

  if (hasShowStarted(show)) {
    return (
      <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-36">
        <h1 className="display text-6xl lg:text-8xl">Booking has closed</h1>
        <p className="mt-6 max-w-md text-muted-foreground">
          {`This showing of ${show.movie.title} was on ${formatShowDate(
            show.showDate
          )} at ${show.showTime}.`}
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link href={`/movie/${show.movieId}`}>See other showtimes</Link>
        </Button>
      </div>
    );
  }

  const reservedSeats = await getAllSeatsReserved(show.id);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-6 sm:px-8 lg:px-12 lg:pt-10">
      <SeatSelector
        totalSeats={show.totalSeats || 0}
        price={show.ticketPrice || 15}
        showId={show.id}
        reservedSeats={reservedSeats.flat()}
        movieTitle={show.movie.title}
        posterUrl={show.movie.posterUrl}
        date={formatShowDate(show.showDate)}
        time={show.showTime}
      />
    </div>
  );
}
