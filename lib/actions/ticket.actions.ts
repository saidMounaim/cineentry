"use server";

import { getSession } from "../session";
import { prisma } from "../prisma";
import { revalidatePath } from "next/cache";
import { generateSeats, hasShowStarted } from "../utils";

export const bookTicket = async (
  showId: string,
  seatNumbers: string[],
  pathname: string
) => {
  const session = await getSession();

  if (!session?.user?.id) {
    return {
      success: false,
      message: "You must be logged in to book tickets",
    };
  }

  const userId = session.user.id;

  const result = await prisma.$transaction(async (tx) => {
    // Lock the show so two people booking at once are handled one at a time.
    await tx.$queryRaw`SELECT "id" FROM "Show" WHERE "id" = ${showId} FOR UPDATE`;

    const show = await tx.show.findUnique({
      where: { id: showId },
      include: { tickets: { select: { seatNumber: true } } },
    });

    if (!show) {
      return { success: false as const, message: "Show not found" };
    }

    if (hasShowStarted(show)) {
      return {
        success: false as const,
        message: "Booking has closed for this show",
      };
    }

    const seats = [...new Set(seatNumbers)];
    const validSeats = new Set(generateSeats(show.totalSeats).map((s) => s.id));

    if (seats.length === 0 || seats.some((seat) => !validSeats.has(seat))) {
      return { success: false as const, message: "Please pick valid seats" };
    }

    const taken = new Set<string>(
      show.tickets.flatMap((ticket) => JSON.parse(ticket.seatNumber))
    );
    const clashes = seats.filter((seat) => taken.has(seat));

    if (clashes.length > 0) {
      return {
        success: false as const,
        message: `Just taken: ${clashes.join(", ")}. Please pick other seats.`,
        takenSeats: [...taken],
      };
    }

    const ticket = await tx.ticket.create({
      data: {
        showId,
        seatNumber: JSON.stringify(seats),
        price: show.ticketPrice,
        userId,
      },
    });

    return {
      success: true as const,
      message: "Ticket booked successfully",
      ticket,
    };
  });

  if (result.success) {
    revalidatePath(pathname);
    revalidatePath("/");
  }

  return result;
};

export const getAllBookedTicketsByUserId = async (userId: string) => {
  const tickets = await prisma.ticket.findMany({
    where: { userId },
    include: {
      show: {
        include: {
          movie: true,
        },
      },
    },
  });

  return tickets;
};

export const getTicketById = async (ticketId: string) => {
  const session = await getSession();

  if (!session?.user?.id) {
    return null;
  }

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: {
      show: {
        include: {
          movie: true,
        },
      },
    },
  });

  if (!ticket || ticket.userId !== session.user.id) {
    return null;
  }

  return ticket;
};

export const deleteTicketById = async (ticketId: string) => {
  const session = await getSession();

  if (!session?.user?.id) {
    return {
      success: false,
      message: "You must be logged in to delete tickets",
    };
  }

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
  });

  if (!ticket || ticket.userId !== session.user.id) {
    return {
      success: false,
      message: "Ticket not found or you do not have permission to delete it",
    };
  }

  await prisma.ticket.delete({
    where: { id: ticketId },
  });

  revalidatePath("/my-tickets");
  revalidatePath("/");

  return {
    success: true,
    message: "Ticket deleted successfully",
  };
};
