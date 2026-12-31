"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "../prisma";
import { CreateMovieSchema } from "../validations";
import { getSession } from "../session";
import { uploadToImageKit } from "../upload";
import { hasShowStarted } from "../utils";

export const createMovie = async (formData: FormData) => {
  const session = await getSession();

  if (session?.user.role !== "admin") {
    return {
      error: "Unauthorized",
    };
  }

  const validatedFields = CreateMovieSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    genre: formData.get("genre"),
    duration: formData.get("duration"),
    director: formData.get("director"),
    releaseDate: new Date(formData.get("releaseDate") as string),
    poster: formData.get("poster"),
  });

  if (!validatedFields.success) {
    return {
      error: "Invalid fields",
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { title, description, genre, duration, director, releaseDate, poster } =
    validatedFields.data;

  let posterUrl = "";
  if (poster && typeof poster !== "string") {
    posterUrl = await uploadToImageKit(poster);
  }

  const movie = await prisma.movie.create({
    data: {
      title,
      description,
      genre,
      duration,
      director,
      releaseDate,
      posterUrl: posterUrl || undefined,
      userId: session.user.id,
    },
  });

  revalidatePath("/");

  return {
    success: true,
    message: "Movie created successfully",
    movie,
  };
};

export const getNowShowingMovies = async () => {
  const movies = await prisma.movie.findMany({
    orderBy: {
      releaseDate: "desc",
    },
  });

  return movies;
};

export const getMovieById = async (id: string) => {
  const movie = await prisma.movie.findUnique({
    where: { id },
  });

  return movie;
};

export const getProgramme = async () => {
  const movies = await prisma.movie.findMany({
    orderBy: { releaseDate: "desc" },
    include: {
      show: {
        orderBy: [{ showDate: "asc" }, { showTime: "asc" }],
        include: { tickets: { select: { seatNumber: true } } },
      },
    },
  });

  return movies.map(({ show, ...movie }) => ({
    ...movie,
    shows: show.filter((s) => !hasShowStarted(s)).map(({ tickets, ...s }) => ({
      id: s.id,
      showDate: s.showDate,
      showTime: s.showTime,
      ticketPrice: s.ticketPrice,
      soldOut:
        tickets.reduce((n, t) => n + JSON.parse(t.seatNumber).length, 0) >=
        s.totalSeats,
    })),
  }));
};
