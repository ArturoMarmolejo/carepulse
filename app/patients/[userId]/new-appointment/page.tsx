import Image from "next/image";
import AppointmentForm from "@/components/forms/AppointmentForm";
import {getPatient} from "@/lib/actions/patient.actions";
import { redirect } from "next/navigation"
import {Suspense} from "react";

// Awaits the route param and fetches the user: request-time work, so it lives in its own
// component behind <Suspense> (required with cacheComponents: true in next.config.ts)
const NewAppointmentContent = async (
    { params } : Pick<PageProps<"/patients/[userId]/new-appointment">, "params">
) => {

    const { userId } = await params
    const patient = await getPatient(userId)

    // ASigned up but never finished registration: send them back to complete it first
    if (!patient) redirect(`/patients/${userId}/register`)
    return <AppointmentForm userId={userId} patientId={patient!.$id}/>
}

export default function NewAppointment({ params }: PageProps<"/patients/[userId]/new-appointment">) {
    return (
        <div className="flex h-screen max-h-screen">
            <section className="remove-scrollbar container my-auto">
                <div className="sub-container max-w-215 flex-1 justify-between">
                    <Image
                        src="/assets/icons/logo-full.svg"
                        height={1000}
                        width={1000}
                        alt="patient"
                        className="mb-12 h-10 w-fit"
                    />
                    <Suspense fallback={<p className="text-dark-700">Loading...</p>}>
                        <NewAppointmentContent params={params} />
                    </Suspense>
                    <p className="copyright mt-10 py-12">
                        © 2027 CarePulse
                    </p>

                </div>
            </section>

            <Image
                src="/assets/images/appointment-img.png"
                alt="appointment"
                height={1000}
                width={1500}
                className="side-img max-w-97.5 bg-bottom"
            />
        </div>
    );
}
