import { AuthForm } from "@/components/AuthForm";
import { safeBack } from "@/lib/back";
export default async function Register({
  searchParams,
}: {
  searchParams: Promise<{ back?: string }>;
}) {
  return <AuthForm register back={safeBack((await searchParams).back)} />;
}
