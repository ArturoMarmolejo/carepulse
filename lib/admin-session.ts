import {createHmac, timingSafeEqual} from "node:crypto";
import {cookies} from "next/headers";
import {connection} from "next/server";

const ADMIN_COOKIE = "carepulse_admin"
const MAX_AGE = 60 * 60 * 8 // 8 hours, in seconds

const sign = (value: string) => createHmac(
    "sha256", process.env.ADMIN_SESSION_SECRET!
)
.update(value).digest("hex")

// Constant-time comparison, so response timing doesn't leak how many characters matched
const safeEqual = (a: string, b: string) => {
    const bufferA = Buffer.from(a)
    const bufferB = Buffer.from(b)
    return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB)
}

export const isValidPasskey = (passkey: string) => safeEqual(
    passkey, process.env.ADMIN_PASSKEY ?? ""
)

// Cookie value = "<expiry>.<signature>": it can't be forged without ADMIN_SESSION_SECRET
export const createAdminSession = async () => {
    const expires = String(Date.now() + MAX_AGE * 1000)
    const cookieStore = await cookies()

    cookieStore.set(ADMIN_COOKIE, `${expires}.${sign(expires)}`, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: MAX_AGE
    })
}

export const isAdmin = async () => {

    // Session checks depend on the request (cookie + current time): never prerender them
    await connection()

    const cookieStore = await cookies()
    const token = cookieStore.get(ADMIN_COOKIE)?.value
    if (!token) return false

    const [expires, signature] = token.split(".")
    if (!expires || !signature || Number(expires) < Date.now()) return false
    return safeEqual(signature, sign(expires))
}