import { PublicForm, type PublicFormConfig } from "@/components/PublicForm";
import { useSiteContent } from "@/hooks/useSiteContent";

const Register = () => {
  const { data: config } = useSiteContent<PublicFormConfig>("register_form");
  const { data: teamCta } = useSiteContent<any>("team_cta");

  // If the team CTA is set to "closed" in the admin panel, mirror that on
  // the registration form: force closed status and use the CTA's note text.
  const merged: PublicFormConfig | null | undefined =
    teamCta?.status === "closed"
      ? {
          ...(config ?? {}),
          status: "closed",
          closed_message:
            (config?.closed_message ??
              "Registrations are currently closed. Please check back soon."),
        }
      : config;

  return (
    <PublicForm
      config={merged}
      table="registrations"
      fallbackTitle1="Register"
      fallbackTitle2="Now"
    />
  );
};

export default Register;
