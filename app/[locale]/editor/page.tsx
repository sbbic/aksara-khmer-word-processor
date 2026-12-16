import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth-server"
import { EditorPageContent } from "@/components/editor/editor-page-content"
import { prisma } from "@/lib/prisma"

export default async function EditorPage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  // Check if user's email is verified
  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { emailVerified: true },
  })

  if (!dbUser?.emailVerified) {
    redirect("/verify-email")
  }

  return <EditorPageContent />
}
