'use client'
import {GGSans} from "../../../public/fonts/fonts";
import {useAuthState} from "react-firebase-hooks/auth";
import {auth} from "@/app/firebase/config";
import {useRouter} from "next/navigation";
import {useEffect} from "react";
import Sidebar from "@/components/SideBar";

export default function AuthLayout({children,}: Readonly<{ children: React.ReactNode; }>) {
    const [user, loading] = useAuthState(auth);
    const router = useRouter();

    useEffect(() => {
        if(!user && !loading) {
            router.push('/login')
        }
    }, [loading, router, user])

    return (!loading && user) && <main className="flex min-h-screen flex-row items-center justify-between">
        <Sidebar/>
        {children}
    </main>;
}