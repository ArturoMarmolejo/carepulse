"use server"

// CREATE APPOINTMENT
import {APPOINTMENT_TABLE_ID, DATABASE_ID, tablesDB} from "@/lib/appwrite.config";
import {AppwriteException, ID, Query} from "node-appwrite";
import {parseStringify} from "@/lib/utils";
import {Appointment} from "@/types/appwrite.types";

export const createAppointment = async (appointment: CreateAppointmentParams) => {
    try {
        // patient is written as the patient row's ID: that's how a relationship is set
        const newAppointment = await tablesDB.createRow({
            databaseId: DATABASE_ID!,
            tableId: APPOINTMENT_TABLE_ID!,
            rowId: ID.unique(),
            data: {
                ...appointment,
                schedule: appointment.schedule.toISOString()
            },
        })

        return parseStringify(newAppointment)

    } catch (error) {
        console.error("createAppointment failed: ", error)
        throw error
    }
}

// GET APPOINTMENT (with its patient)

export const getAppointment = async (appointmentId: string) => {
    try {
        const appointment = await tablesDB.getRow<Appointment>({
            databaseId: DATABASE_ID!,
            tableId: APPOINTMENT_TABLE_ID!,
            rowId: appointmentId,
            // TablesDB doesn't load relationships by default: select the patient explicitly
            queries: [Query.select(["*", "patient.*"])]
        })

        return parseStringify(appointment)
    } catch (error) {
        // 404 = no appointment with this ID: the page shows its not-found UI
        if (error instanceof AppwriteException && error.code === 404) return null
        console.error("getAppointment failed: ", error)
        throw error
    }
}