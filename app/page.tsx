import PosterQueue from "@/components/shared/sections/poster-queue";
import Programme from "@/components/shared/sections/programme";
import { getProgramme } from "@/lib/actions/movie.actions";

// Refresh every minute so shows drop off once they start.
export const revalidate = 60;

export default async function Home() {
  const movies = await getProgramme();

  if (movies.length === 0) {
    return (
      <section className="mx-auto max-w-[1440px] px-5 py-32 sm:px-8 lg:px-12">
        <h1 className="display text-6xl lg:text-8xl">Nothing showing yet</h1>
        <p className="mt-5 text-muted-foreground">
          New films will appear here as soon as they are added.
        </p>
      </section>
    );
  }

  const queue = movies.slice(0, 8).map((movie) => ({
    id: movie.id,
    title: movie.title,
    posterUrl: movie.posterUrl,
    genre: movie.genre,
    duration: movie.duration,
    director: movie.director,
    description: movie.description,
  }));

  return (
    <>
      <PosterQueue movies={queue} />
      <Programme movies={movies} />
    </>
  );
}
