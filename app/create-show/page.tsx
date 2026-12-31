import { getNowShowingMovies } from "@/lib/actions/movie.actions";
import CreateShowForm from "@/components/shared/forms/create-show-form";
import FormPage from "@/components/shared/layout/form-page";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const CreateShow = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "admin") {
    redirect("/sign-in");
  }

  const movies = await getNowShowingMovies();

  return (
    <FormPage
      title="Schedule a show"
      description="Choose a film, a time and a price. Seats open for booking straight away."
    >
      <CreateShowForm movies={movies} />
    </FormPage>
  );
};

export default CreateShow;
