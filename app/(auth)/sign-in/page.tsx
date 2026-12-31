import SignInForm from "@/components/shared/forms/sign-in-form";
import FormPage from "@/components/shared/layout/form-page";

const SignInPage = () => (
  <FormPage
    title="Welcome back"
    description="Sign in to book seats and see the tickets you already have."
  >
    <SignInForm />
  </FormPage>
);

export default SignInPage;
