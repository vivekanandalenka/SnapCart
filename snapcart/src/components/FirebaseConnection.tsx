"use client";

import { useEffect } from "react";
import { auth } from "@/lib/firebase";

function FirebaseConnection() {
    useEffect(() => {
        console.log("Firebase Auth connected:", auth);
    }, []);

    return null;
}

export default FirebaseConnection;