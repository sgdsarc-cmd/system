import { Metadata }            from "next";
import { ForgotPasswordForm }  from "@/components/forms/forgot-password-form";

export const metadata: Metadata = { title: "Recuperar Senha" };

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
