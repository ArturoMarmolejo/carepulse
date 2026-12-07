import {getAppointment} from "@/lib/actions/appointment.actions";
import {notFound} from "next/navigation";
import {Doctors} from "@/constants";
import Image from "next/image";
import {formatDateTime} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import Link from "next/link";
import {Suspense} from "react";

type SuccessProps = PageProps<"/patients/[userId]/new-appointment/success">

// Reads the URL (params + ?appointmentId=) and fetches the appointment: request-time work
const RequestDetails = async ({params, searchParams}: SuccessProps) => {
    const { userId } = await params
    const { appointmentId } = await searchParams
    if (typeof appointmentId !== "string") notFound()
    const appointment = await getAppointment(appointmentId)
    // Only show the appointment to the user it belongs to
    if (!appointment || appointment.userId !== userId) notFound()

    const doctor = Doctors.find((doctor) => doctor.name === appointment.primaryPhysician)

    return (
        <>
            <section className="request-details">
                <p>Requested appointment details</p>
                {doctor && (
                    <div className="flex items-center gap-3">
                        <Image
                            src={doctor.image}
                            alt={doctor.name}
                            width={100}
                            height={100}
                            className="size-6"
                        />
                        <p className="whitespace-nowrap">Dr. {doctor.name}</p>
                    </div>
                )}
                <div className="flex gap-2">
                    <Image
                        src="/assets/icons/calendar.svg"
                        alt="calendar"
                        height={24}
                        width={24}
                    />
                    <p>{formatDateTime(appointment.schedule).dateTime}</p>
                </div>
            </section>

            <Button variant="outline" className="shad-primary-btn" asChild>
                <Link href={`/patients/${userId}/new-appointment`}>New Appointment</Link>
            </Button>
        </>
    )
}

const RequestSuccess = (props: SuccessProps) => {
    return (
        <div className="flex h-screen max-h-screen px-[5%]">
            <div className="success-img">
                <Link href="/">
                    <Image
                        src="/assets/icons/logo-full.svg"
                        alt="logo"
                        height={1000}
                        width={1000}
                        className="h-10 w-fit"
                    />
                </Link>
                <section className="flex flex-col items-center">
                    <Image
                        src="/assets/gifs/success.gif"
                        width={280}
                        height={300}
                        alt="success"
                        unoptimized
                    />
                    <h2 className="header mb-6 max-w-150 text-center">
                        Your <span className="text-green-500">appointment request</span> has been successfully submited!
                    </h2>
                    <p>We&apos;ll be in touch shortly to confirm</p>
                </section>
                <Suspense fallback={<p className="text-dark-700">Loading your appointment...</p>}>
                    <RequestDetails {...props} />
                </Suspense>
                <p className="copyright">© 2027 CarePulse</p>
            </div>
        </div>
    )
}

export default RequestSuccess