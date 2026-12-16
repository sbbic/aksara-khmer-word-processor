import { redirect } from "@/i18n/navigation"

/** There is no landing page: go to the editor, which asks visitors to sign in. */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  redirect({ href: "/editor", locale })
}
