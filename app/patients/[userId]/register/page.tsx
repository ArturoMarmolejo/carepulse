import React, {Suspense} from 'react'
import Image from "next/image";
import RegisterForm from "@/components/forms/RegisterForm";
import {getUser} from "@/lib/actions/patient.actions";
import {notFound} from "next/navigation";

// Awaits the route param and fetches the user: request-time work, so it lives in its own
// component behind <Suspense> (required with cacheComponents: true in next.config.ts)
const RegisterContent = async (
    { params } : Pick<PageProps<"/patients/[userId]/register">, "params">
) => {

    const { userId } = await params

    const user = await getUser(userId)

    if (!user) notFound()
    return <RegisterForm user={user}/>
}

const Register = ({ params }: PageProps<"/patients/[userId]/register">) => {

    return (
        <div className="flex h-screen max-h-screen">
            <section className="remove-scrollbar container">
                <div className="sub-container max-w-215 flex-1 flex-col py-10">
                    <Image
                        src="/assets/icons/logo-full.svg"
                        height={1000}
                        width={1000}
                        alt="patient"
                        className="mb-12 h-10 w-fit"
                    />
                    <Suspense fallback={<p className="text-dark-700">Loading your details...</p>}>
                        <RegisterContent params={params} />
                    </Suspense>
                    <p className="copyright py-12">
                        © 2027 CarePulse
                    </p>
                </div>
            </section>

            <Image
                src="/assets/images/register-img.png"
                alt="patient"
                height={1000}
                width={1000}
                className="side-img max-w-97.5"
            />
        </div>
    )
}
export default Register
