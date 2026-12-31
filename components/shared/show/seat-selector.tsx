"use client";

import { useState } from "react";
import Poster from "@/components/shared/movie/poster";
import { Button } from "@/components/ui/button";
import { cn, formatPrice, generateSeats } from "@/lib/utils";
import { toast } from "sonner";
import { usePathname } from "next/navigation";
import { bookTicket } from "@/lib/actions/ticket.actions";

type Seat = {
  id: string;
  row: string;
  number: number;
  isAvailable: boolean;
  isSelected: boolean;
};

export default function SeatSelector({
  showId,
  totalSeats,
  price,
  reservedSeats = [],
  movieTitle,
  posterUrl,
  date,
  time,
}: {
  showId: string;
  totalSeats: number;
  price: number;
  reservedSeats?: string[];
  movieTitle: string;
  posterUrl: string | null;
  date: string;
  time: string;
}) {
  const pathname = usePathname();
  const initialSeats = generateSeats(totalSeats).map((seat) => ({
    ...seat,
    isAvailable: !reservedSeats.includes(seat.id),
  }));

  const [loading, setLoading] = useState(false);
  const [seats, setSeats] = useState<Seat[]>(initialSeats);
  const selectedSeats = seats.filter((seat) => seat.isSelected);
  const totalPrice = selectedSeats.length * price;

  const handleSeatClick = (seatId: string) => {
    setSeats((prev) =>
      prev.map((seat) =>
        seat.id === seatId && seat.isAvailable
          ? { ...seat, isSelected: !seat.isSelected }
          : seat
      )
    );
  };

  const handleBooking = async () => {
    setLoading(true);
    try {
      if (selectedSeats.length === 0)
        toast.error("Please select at least one seat");
      else {
        const response = await bookTicket(
          showId,
          selectedSeats.map((seat) => seat.id),
          pathname
        );
        if (!response.success) {
          toast.error(response.message || "Failed to book tickets");
          // Someone got there first: grey those seats out, keep the rest.
          const taken = "takenSeats" in response ? response.takenSeats : null;
          if (taken) {
            setSeats((prev) =>
              prev.map((seat) =>
                taken.includes(seat.id)
                  ? { ...seat, isAvailable: false, isSelected: false }
                  : seat
              )
            );
          }
          return;
        }
        toast.success("Tickets booked successfully!");
        setSeats((prev) =>
          prev.map((seat) =>
            seat.isSelected
              ? { ...seat, isAvailable: false, isSelected: false }
              : seat
          )
        );
      }
    } catch (error) {
      toast.error("An error occurred while booking tickets");
      console.error("Booking error:", error);
    } finally {
      setLoading(false);
    }
  };

  function getSeatColor(seat: Seat) {
    if (!seat.isAvailable)
      return "border-transparent bg-muted text-transparent cursor-not-allowed";
    if (seat.isSelected)
      return "border-secondary bg-secondary text-secondary-foreground";
    return "border-foreground/45 text-foreground/80 hover:bg-foreground hover:text-background";
  }

  const rows = Array.from({ length: Math.ceil(totalSeats / 12) }, (_, i) =>
    String.fromCharCode(65 + i)
  );

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20">
      <div>
        <h1 className="display text-5xl lg:text-7xl">Pick your seats</h1>

        <div className="mx-auto mt-10 max-w-[680px]">
          {/* Screen, seen from the back row */}
          <svg
            viewBox="0 0 680 46"
            className="w-full"
            role="img"
            aria-label="The screen is at the front, above row A"
          >
            <path
              d="M6 40 Q340 -18 674 40"
              fill="none"
              stroke="hsl(var(--foreground))"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
          <p
            aria-hidden="true"
            className="-mt-1 text-center text-sm text-muted-foreground"
          >
            Screen
          </p>

          <div className="mt-8 space-y-1.5 sm:space-y-2">
            {rows.map((row) => (
              <div
                key={row}
                role="group"
                aria-label={`Row ${row}`}
                className="seat-row"
              >
                <span
                  aria-hidden="true"
                  className="text-xs font-medium text-muted-foreground"
                >
                  {row}
                </span>
                {seats
                  .filter((seat) => seat.row === row)
                  .map((seat) => (
                    <button
                      key={seat.id}
                      type="button"
                      onClick={() => handleSeatClick(seat.id)}
                      aria-label={`Seat ${seat.id}${
                        seat.isAvailable ? "" : ", taken"
                      }`}
                      aria-pressed={seat.isSelected}
                      disabled={!seat.isAvailable}
                      style={{
                        // skip the row letter and any aisles to the left
                        gridColumn:
                          seat.number +
                          1 +
                          (seat.number > 3 ? 1 : 0) +
                          (seat.number > 9 ? 1 : 0),
                      }}
                      className={cn(
                        "aspect-square rounded-b-[3px] rounded-t-[35%] border text-[10px] font-semibold tabular-nums transition-colors duration-150 sm:aspect-[10/9] sm:text-xs",
                        getSeatColor(seat)
                      )}
                    >
                      {seat.number}
                    </button>
                  ))}
              </div>
            ))}
          </div>

          <ul className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-2 text-sm text-muted-foreground">
            {[
              ["Free", "border-foreground/45"],
              ["Yours", "border-secondary bg-secondary"],
              ["Taken", "border-transparent bg-muted"],
            ].map(([label, color]) => (
              <li key={label} className="flex items-center gap-2">
                <span
                  className={cn(
                    "h-4 w-4 rounded-b-[2px] rounded-t-[35%] border",
                    color
                  )}
                />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <aside
        aria-label="Your ticket"
        className="paper ticket flex flex-col self-start lg:sticky lg:top-24"
      >
        <div className="flex gap-5 p-6">
          <Poster
            title={movieTitle}
            posterUrl={posterUrl}
            sizes="96px"
            decorative
            className="w-24 shrink-0 self-start rounded"
          />
          <div className="min-w-0">
            <h2 className="display text-4xl">{movieTitle}</h2>
            <p className="mt-3 text-sm font-medium">{date}</p>
            <p className="text-sm font-medium tabular-nums">{time}</p>
          </div>
        </div>

        <div className="flex-1 px-6 pb-6" aria-live="polite">
          <p className="text-sm text-muted-foreground">
            {selectedSeats.length === 1 ? "Seat" : "Seats"}
          </p>
          <p className="display mt-1 min-h-[2.25rem] text-4xl">
            {selectedSeats.length === 0
              ? "None yet"
              : selectedSeats.map((seat) => seat.id).join(", ")}
          </p>
        </div>

        <div className="flex h-44 flex-col justify-between border-t-2 border-dashed p-6">
          <div className="flex items-end justify-between">
            <span className="text-sm text-muted-foreground">
              {selectedSeats.length} at {formatPrice(price)}
            </span>
            <span className="display text-5xl tabular-nums">
              {formatPrice(totalPrice)}
            </span>
          </div>
          <Button
            onClick={handleBooking}
            className="w-full"
            size="lg"
            disabled={selectedSeats.length === 0 || loading}
          >
            {loading
              ? "Booking..."
              : selectedSeats.length === 0
              ? "Choose a seat first"
              : `Book ${selectedSeats.length} ${
                  selectedSeats.length === 1 ? "ticket" : "tickets"
                }`}
          </Button>
        </div>
      </aside>
    </div>
  );
}
