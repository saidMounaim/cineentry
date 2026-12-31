import Poster from "@/components/shared/movie/poster";
import ButtonDeleteTicket from "@/components/shared/ticket/button-delete-ticket";
import ButtonDownloadTicket from "@/components/shared/ticket/button-download-ticket";
import { Button } from "@/components/ui/button";
import { getAllBookedTicketsByUserId } from "@/lib/actions/ticket.actions";
import { auth } from "@/lib/auth";
import { formatPrice, formatShowDate } from "@/lib/utils";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import React from "react";

const MyOrders = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  const orders = await getAllBookedTicketsByUserId(session.user.id);

  return (
    <div className="mx-auto max-w-[1080px] px-5 pb-24 pt-10 sm:px-8 lg:pt-16">
      <h1 className="display text-6xl lg:text-8xl">My tickets</h1>

      {orders.length === 0 ? (
        <div className="mt-8 border-t pt-8">
          <p className="text-muted-foreground">
            {"You haven't booked anything yet."}
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/#programme">Browse showtimes</Link>
          </Button>
        </div>
      ) : (
        <ul className="mt-10 space-y-6">
          {orders.map((order) => {
            const seats: string[] = JSON.parse(order.seatNumber);
            const { show } = order;
            return (
              <li
                key={order.id}
                className="paper ticket ticket-wide grid md:grid-cols-[minmax(0,1fr)_15rem] md:[--tear:15rem]"
              >
                <div className="flex gap-5 p-6 sm:gap-7">
                  <Poster
                    title={show.movie.title}
                    posterUrl={show.movie.posterUrl}
                    sizes="112px"
                    decorative
                    className="w-20 shrink-0 self-start rounded sm:w-28"
                  />
                  <div className="flex min-w-0 flex-col">
                    <h2 className="display text-4xl lg:text-5xl">
                      {show.movie.title}
                    </h2>
                    <p className="mt-3 font-medium">
                      {formatShowDate(show.showDate)} at {show.showTime}
                    </p>
                    <p className="mt-1 text-sm">
                      {seats.length === 1 ? "Seat" : "Seats"}{" "}
                      <span className="font-semibold">{seats.join(", ")}</span>
                    </p>
                    <p className="mt-auto break-all pt-5 text-xs text-muted-foreground">
                      Booked {formatShowDate(order.createdAt)}, ref {order.id}
                    </p>
                  </div>
                </div>

                <div className="flex h-44 flex-col justify-between border-t-2 border-dashed p-6 md:h-auto md:border-l-2 md:border-t-0">
                  <div>
                    <p className="text-sm text-muted-foreground">Total</p>
                    <p className="display text-5xl tabular-nums">
                      {formatPrice(show.ticketPrice * seats.length)}
                    </p>
                  </div>
                  <div className="flex gap-2 md:mt-6 md:flex-col">
                    <ButtonDownloadTicket orderId={order.id} />
                    <ButtonDeleteTicket orderId={order.id} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default MyOrders;
