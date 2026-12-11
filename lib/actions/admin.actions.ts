"use server"

import {createAdminSession, isValidPasskey} from "@/lib/admin-session";
import {redirect} from "next/navigation";

export const verifyAdminPasskey = async (passkey: string) => {
    if (!isValidPasskey(passkey)) {
        return { error: "Invalid passkey. Please try again." }
    }

    await createAdminSession()
    redirect("/admin")
}