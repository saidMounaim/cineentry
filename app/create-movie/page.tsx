import CreateMovieForm from "@/components/shared/forms/create-movie-form";
import FormPage from "@/components/shared/layout/form-page";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

const CreateMoviePage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "admin") {
    redirect("/sign-in");
  }

  return (
    <FormPage
      title="Add a film"
      description="It appears on the homepage as soon as you save it."
    >
      <CreateMovieForm />
    </FormPage>
  );
};

export default CreateMoviePage;
