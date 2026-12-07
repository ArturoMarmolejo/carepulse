"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import type { z } from "zod"

import CustomFormField, { FormFieldType } from "@/components/CustomFormField"
import SubmitButton from "@/components/SubmitButton"
import {CreateAppointmentSchema} from "@/lib/validation"
import {useRouter} from "next/navigation";
import {createAppointment} from "@/lib/actions/appointment.actions";
import {Doctors} from "@/constants";
import {SelectItem} from "@/components/ui/select";
import Image from "next/image";

type AppointmentFormValues = z.infer<typeof CreateAppointmentSchema>

interface AppointmentFormProps {
    userId: string,
    patientId: string
}

const AppointmentForm = ({ userId, patientId }: AppointmentFormProps) => {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [submitError, setSubmitError] = useState<string | null>(null)

    // 1. Define your form: the schema drives both validation and the field types
    const form = useForm<AppointmentFormValues>({
        resolver: zodResolver(CreateAppointmentSchema),
        defaultValues: {
            primaryPhysician: "",
            schedule: new Date(),
            reason: "",
            note: "",
        },
    })

    // 2. Define a submit handler: a new request always start as "pending"
    const onSubmit = async (values: AppointmentFormValues) => {
        setIsLoading(true)
        setSubmitError(null)

        try {
           const newAppointment = await createAppointment({
               userId,
               patient: patientId,
               primaryPhysician: values.primaryPhysician,
               schedule: values.schedule,
               reason: values.reason,
               status: "pending",
               note: values.note
           })
            if (newAppointment) {
                router.push(`/patients/${userId}/new-appointment/success?appointmentId=${newAppointment.$id}`)
            }
        } catch (error) {
            console.error(error)
            setSubmitError("Something went wrong while requesting your appointment. Please try again")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 space-y-12">
            <section className="mb-12 space-y-4">
                <h1 className="header">New Appointment</h1>
                <p className="text-dark-700">Request a new appointment in 10 seconds.</p>
            </section>

            <section className="space-y-6">
                <CustomFormField
                    fieldType={FormFieldType.SELECT}
                    control={form.control}
                    name="primaryPhysician"
                    label="Doctor"
                    placeholder="Select a doctor"
                >
                    {Doctors.map((doctor) => (
                        <SelectItem key={doctor.name} value={doctor.name}>
                            <div className="flex cursor-pointer items-center gap-2">
                                <Image
                                    src={doctor.image}
                                    width={32}
                                    height={32}
                                    alt={doctor.name}
                                    className="rounded-full border border-dark-500"
                                />
                                <p>{doctor.name}</p>
                            </div>
                        </SelectItem>
                    ))}
                </CustomFormField>

                <CustomFormField
                    fieldType={FormFieldType.DATE_PICKER}
                    control={form.control}
                    name="schedule"
                    label="Expected appointment date"
                    showTimeSelect
                    dateFormat="MM/dd/yyyy - h:mm aa"
                />

                <div className="flex flex-col gap-6 xl:flex-row">
                    <CustomFormField
                        fieldType={FormFieldType.TEXTAREA}
                        control={form.control}
                        name="reason"
                        label="Appointment reason"
                        placeholder="Annual monthly check-up"
                    />
                    <CustomFormField
                        fieldType={FormFieldType.TEXTAREA}
                        control={form.control}
                        name="note"
                        label="Comment/notes"
                        placeholder="Prefer afternoon appointments, if possible"
                    />
                </div>
            </section>
            {submitError && <p className="shad-error text-14-regular">{submitError}</p>}
            <SubmitButton isLoading={isLoading} className="shad-primary-btn w-full">
                Submit Appointment
            </SubmitButton>
        </form>
    )
}

export default AppointmentForm
