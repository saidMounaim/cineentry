import SignUpForm from "@/components/shared/forms/sign-up-form";
import FormPage from "@/components/shared/layout/form-page";

const SignUpPage = () => (
  <FormPage
    title="Join Cineentry"
    description="Create an account to choose your seats and keep your tickets in one place."
  >
    <SignUpForm />
  </FormPage>
);

export default SignUpPage;
