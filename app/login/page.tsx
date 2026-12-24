import { AuthForm } from "@/components/AuthForm";
import { safeBack } from "@/lib/back";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ back?: string }>;
}) {
  return <AuthForm back={safeBack((await searchParams).back)} />;
}
