import React, {Suspense} from 'react'
import {isAdmin} from "@/lib/admin-session";
import {redirect} from "next/navigation";


// Reading cookies is request-time work, so it goes behind <Suspense>
const AdminGate = async () => {
    if (!(await isAdmin())) redirect("/?admin=true")
    return <p className="text-dark-700 p-10">Admin Dashboard</p>
}

const AdminPage = () => (
    <Suspense fallback={null}>
        <AdminGate />
    </Suspense>
)

export default AdminPage
