import React from "react";

/** Two-column shell for sign-in, sign-up and the admin forms. */
const FormPage = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) => (
  <div className="mx-auto grid max-w-[1180px] gap-10 px-5 pb-24 pt-12 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-12 lg:pt-24">
    <div className="lg:sticky lg:top-40 lg:self-start">
      <h1 className="display text-6xl lg:text-8xl">{title}</h1>
      <p className="mt-5 max-w-sm text-muted-foreground">{description}</p>
    </div>
    <div className="rounded-lg bg-card p-6 sm:p-9">{children}</div>
  </div>
);

export default FormPage;
