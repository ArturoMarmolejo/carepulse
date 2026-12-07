"use server"

import {AppwriteException, ID, Query} from "node-appwrite";
import {
    BUCKET_ID, DATABASE_ID, ENDPOINT, PATIENT_TABLE_ID, PROJECT_ID, storage, users, tablesDB
} from "@/lib/appwrite.config";
import {parseStringify} from "@/lib/utils";
import {InputFile} from "node-appwrite/file";
import {Patient} from "@/types/appwrite.types";

export const createUser = async (user: CreateUserParams) => {
    try {
        const newUser = await users.create({
            userId: ID.unique(),
            email: user.email,
            phone: user.phone,
            name: user.name
        })
        return parseStringify(newUser)
    } catch (error) {
        // 409 = a user with this email or phone already exists => return that user instead
        if(error instanceof AppwriteException && error.code === 409) {
            const existing  = await users.list({
               queries: [Query.equal('email', [user.email])]
            })

            return parseStringify(existing.users[0])
        }
        console.error("createUser failed: ", error)
        throw error
    }
}

export const getUser = async (userId: string) => {
    try {
        const user = await users.get({ userId: userId})
        return parseStringify(user)
    } catch (error) {
        // 404 = no user with this ID (e.g. a mistyped URL): the page shows its not-found UI
        if (error instanceof AppwriteException && error.code === 404) return null
        console.error("getUser failed: ",error)
        throw error
    }
}

export const getPatient = async (userId: string) => {
    try {
        const patients = await tablesDB.listRows<Patient>({
            databaseId: DATABASE_ID!,
            tableId: PATIENT_TABLE_ID!,
            queries: [Query.equal("userId", [userId]), Query.limit(1)]
        })
        return patients.rows[0] ? parseStringify(patients.rows[0]) : null
    } catch (error) {
        console.error("getPatient failed: ",error)
        throw error
    }
}

export const registerPatient = async (
    { identificationDocument, ...patient}: RegisterUserParams
) => {
    try {
        // 1. Upload the ID Document first (optional), so the row can point to it
        let fileId: string | null = null
        let fileUrl: string | null = null

        if (identificationDocument) {
            const inputFile = InputFile.fromBuffer(
                identificationDocument.get("blobFile") as Blob,
                identificationDocument.get("fileName") as string
            )

            const file = await storage.createFile({
                bucketId: BUCKET_ID!,
                fileId: ID.unique(),
                file: inputFile
            })

            fileId = file.$id
            fileUrl = `${ENDPOINT}/storage/buckets/${BUCKET_ID}/files/${file.$id}/view?project=${PROJECT_ID}`
        }

        // 2. Create the patient row (with or without a document)
        try {
            const newPatient = await tablesDB.createRow({
                databaseId: DATABASE_ID!,
                tableId: PATIENT_TABLE_ID!,
                rowId: ID.unique(),
                data: {
                    ...patient,
                    birthDate: patient.birthDate.toISOString(),
                    identificationDocumentId: fileId,
                    identificationDocumentUrl: fileUrl,
                },
            })

            return parseStringify(newPatient)
        } catch (error) {
            // Don't leave an orphan file in the bucket if the row couldn't be saved
            if (fileId) await storage.deleteFile({ bucketId: BUCKET_ID!, fileId })
            throw error
        }
    } catch (error) {
        console.error("registerPatient failed: ", error)
        throw error
    }
}