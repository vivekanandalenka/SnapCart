import connectDb from "@/lib/db";
import User from "@/models/user.model";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import EditRoleMobile from "@/components/EditRoleMobile";

export default async function SelectRolePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  await connectDb();
  const user = await User.findById(session.user.id);

  if (!user) {
    redirect("/api/auth/signout");
  }

  // already completed: no need to see this page again
  if (user.mobile) {
    redirect("/");
  }

  return <EditRoleMobile />;
}