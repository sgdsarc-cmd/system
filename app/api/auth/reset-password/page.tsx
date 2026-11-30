import { Metadata }          from "next";
import { Suspense }           from "react";
import { Loader2 }            from "lucide-react";
import { ResetPasswordForm }  from "@/components/forms/reset-password-form";

export const metadata: Metadata = { title: "Redefinir Senha" };

export default function ResetPasswordPage() {
  return (
    // Suspense obrigatório quando o componente usa useSearchParams()
    <Suspense
      fallback={
        <div className="bg-white rounded-xl shadow-2xl p-8 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-900 mx-auto" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
