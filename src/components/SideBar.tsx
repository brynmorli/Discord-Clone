import {auth, firestore} from "@/app/firebase/config";
import {useAuthState} from "react-firebase-hooks/auth";
import {useDocumentData, useDocumentDataOnce} from "react-firebase-hooks/firestore";
import {doc} from "@firebase/firestore";
import {UserInterface} from "@/app/lib/interfaces";
import Link from "next/link";
import {useRouter, useSearchParams} from "next/navigation";
import Button from "@/components/Button";
import {signOut} from "firebase/auth";

export default function Sidebar () {
    const [user] = useAuthState(auth);
    const [userData] = useDocumentData(doc(firestore, "users", user?.uid!));
    const uid = user?.uid ?? "";
    const router = useRouter();
    const searchParams = useSearchParams();
    return (
        <section className="flex flex-col bg-secondary w-1/4 min-h-screen p-4 justify-between">
            <Link
                className={"flex items-center bg-primary rounded p-2 hover:bg-hover-l active:bg-active-l text-tertiary-text hover:text-secondary-text active:text-white "}
                href="/"
            >
                <img src="/icons/invite.png" alt="invite" className="w-8 h-8 mr-3"/>
                <p>Invites</p>
            </Link>

            <div className="text-tertiary-text text-lg p-1 mt-3">
                Direct messages
            </div>

            {(userData as UserInterface)?.friends?.map((fid) => {
                return (
                    <FriendCard key={fid} fid={fid} uid={uid}/>
                )
            })}
            <div className="mt-auto">
                <Button text="Logout" style="px-4 py-1 m-4" onClick={() => {
                    router.push("/login");
                    signOut(auth);
                }}/>
            </div>
        </section>
)
    ;
}

export function FriendCard({fid, uid}: { fid: string, uid:string}) {
    const [friendData] = useDocumentData(doc(firestore, "users", fid));

    return (
        <Link
            className={"group flex justify-between items-center text-left rounded p-2 hover:bg-hover-l active:bg-active-l " +
                "text-tertiary-text hover:text-secondary-text active:text-white" + (useSearchParams().get("id") == uid ? "bg-hover-l" : "")}
            href={`/dm?id=${friendData?.uid}`}
        >
            <article className="flex items-center">
                <img src={friendData?.photoURL} alt={friendData?.displayName} className="max-w-9 max-h-9 rounded-full mr-3 my-auto"/>
                <p>{friendData?.displayName}</p>
            </article>
        </Link>
    )
}