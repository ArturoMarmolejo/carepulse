"use client"

import { type SubmitEvent, useState, useTransition} from 'react'
import {useRouter, useSearchParams} from "next/navigation";
import {verifyAdminPasskey} from "@/lib/actions/admin.actions";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog";
import Image from "next/image";
import {InputOTP, InputOTPGroup, InputOTPSlot} from "@/components/ui/input-otp";
import {REGEXP_ONLY_DIGITS} from "input-otp";
import SubmitButton from "@/components/SubmitButton";


const PASSKEY_LENGTH = 6

const PasskeyModal = () => {
    const router = useRouter()
    const searchParams= useSearchParams()
    // The Admin link goes to /?admin=true: the URL decides whether the dialog is open
    const open = searchParams.get("admin") === "true"

    const [passkey, setPasskey] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition();

    const closeModal = () => {
        setPasskey("")
        setError(null)
        router.replace("/")
    }

    const validatePasskey = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)

        startTransition(async () => {
            // On success the action redirects to /admin, so only a failure returns here
            const result = await verifyAdminPasskey(passkey)
            if(result?.error) {
                setError(result.error)
                setPasskey("")
            }
        })
    }

    return (
        <AlertDialog open={open} onOpenChange={(isOpen => !isOpen && closeModal())}>
            <AlertDialogContent className="shad-alert-dialog sm:max-w-lg!">
                <form onSubmit={validatePasskey} className="space-y-5">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex w-full items-center justify-between">
                            Admin Access Verification
                            <button type="button" onClick={closeModal} aria-label="Close">
                                <Image
                                    src="/assets/icons/close.svg"
                                    alt=""
                                    width={20}
                                    height={20}
                                    className="cursor-pointer"
                                />
                            </button>
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            To access the admin page, please enter the passkey.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <div>
                        <InputOTP
                            maxLength={PASSKEY_LENGTH}
                            pattern={REGEXP_ONLY_DIGITS}
                            value={passkey}
                            onChange={setPasskey}
                            autoFocus
                        >
                         <InputOTPGroup className="shad-otp">
                             {Array.from({ length: PASSKEY_LENGTH }, (_, index) => (
                                 <InputOTPSlot index={index} key={index} className="shad-otp-slot" />
                             ))}
                         </InputOTPGroup>
                        </InputOTP>

                        { error && (
                            <p className="shad-error text-14-regular mt-4 flex justify-center">{error}</p>
                        )}
                    </div>
                    <SubmitButton isLoading={isPending} className="shad-primary-btn w-full">
                        Enter Admin Panel
                    </SubmitButton>
                </form>
            </AlertDialogContent>
        </AlertDialog>
    )
}
export default PasskeyModal
