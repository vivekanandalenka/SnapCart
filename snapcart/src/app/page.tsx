
import connectDb from "@/lib/db";
import User from "@/models/user.model";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

import Nav from "@/components/Nav";
import EditRoleMobile from "@/components/EditRoleMobile";
import UserDashboard from "@/components/UserDashboard";
import AdminDashboard from "@/components/AdminDashboard";
import DeliveryBoy from "@/components/DeliveryBoy";
import GeoUpdater from "@/components/GeoUpdater";
import Grocery, { IGrocery } from "@/models/grocery.models";
import Footer from "@/components/Footer";

// Firebase import
import FirebaseConnection from "@/components/FirebaseConnection";

export default async function Home(props: {
    searchParams: Promise<{
        q?: string;
    }>;
}) {
    const searchParams = await props.searchParams;

    const session = await auth();

    if (!session?.user?.id) {
        redirect("/login");
    }

    await connectDb();

    const user = await User.findById(session.user.id);

    if (!user) {
        redirect("/api/auth/signout");
    }

    // Check whether profile information is incomplete
    const incomplete = !user.mobile || !user.role;

    if (incomplete) {
        return <EditRoleMobile />;
    }

    // Convert MongoDB document into a plain object
    const plainUser = JSON.parse(JSON.stringify(user));

    let groceryList: IGrocery[] = [];

    if (user.role === "user") {
        const q = searchParams.q || "";

        let groceries;

        if (q) {
            groceries = await Grocery.find({
                $or: [
                    { name: { $regex: q, $options: "i" } },
                    { category: { $regex: q, $options: "i" } },
                ],
            });
        } else {
            groceries = await Grocery.find({});
        }

        groceryList = JSON.parse(JSON.stringify(groceries));
    }

    return (
        <div className="min-h-screen">
            <Nav user={plainUser} />

            {/* Firebase connection */}
            <FirebaseConnection />

            <GeoUpdater userId={plainUser._id.toString()} />

            {user.role == "user" ? (
                <UserDashboard groceryList={groceryList} />
            ) : user.role == "admin" ? (
                <AdminDashboard />
            ) : (
                <DeliveryBoy />
            )}

            <main className="pt-28 px-4">
                {/* Design your home page here */}
            </main>

            <Footer />
        </div>
    );
}
