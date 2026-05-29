import { PublicForm, type PublicFormConfig } from "@/components/PublicForm";
import { useSiteContent } from "@/hooks/useSiteContent";

const JoinUs = () => {
  const { data: config } = useSiteContent<PublicFormConfig>("joinus_form");
  return <PublicForm config={config} table="team_applications" fallbackTitle1="Join the" fallbackTitle2="CSC Team" />;
};

export default JoinUs;
