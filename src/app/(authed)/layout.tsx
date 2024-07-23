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
    }, [loading, user, router])

    return (!loading && user) && <main className="flex">
        <Sidebar/>
        {children}
    </main>;
}