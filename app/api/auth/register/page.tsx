import { Metadata }     from "next";
import { RegisterForm } from "@/components/forms/register-form";

export const metadata: Metadata = { title: "Solicitar Acesso" };

export default function RegisterPage() {
  return <RegisterForm />;
}
