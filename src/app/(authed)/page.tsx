'use client'
import {useAuthState} from "react-firebase-hooks/auth";
import {auth, firestore} from "@/app/firebase/config";
import Image from "next/image";
import Button from "@/components/Button";
import {useRouter} from "next/navigation";
import { signOut } from "firebase/auth";
import {FormEvent, useState} from "react";
import {
    addDoc,
    arrayUnion,
    collection,
    deleteDoc,
    doc,
    getDocs,
    query,
    setDoc,
    updateDoc,
    where
} from "@firebase/firestore";
import {useCollection, useCollectionData} from "react-firebase-hooks/firestore";
import {RequestInterface, UserInterface} from "@/app/lib/interfaces";
import RequestCard from "@/components/RequestCard";

export default function Home() {
    const [user, loading] = useAuthState(auth);
    const [email, setEmail] = useState("");
    const [incomingRequests] = useCollectionData(query(collection(firestore, "requests"),
        where("recipientID", "==", user?.uid!)));
    const [outgoingRequests] = useCollectionData(query(collection(firestore, "requests"),
        where("senderID", "==", user?.uid!)));
    const sendRequest = async (e: FormEvent) => {
        e.preventDefault();
        const userData= query(collection(firestore, "users"), where("email", "==", email));
        const data = await getDocs(userData);
        if(!data.size) {
            console.log("Email does not exist");
            return
        }
        const {uid: recipientID, displayName: recipientDisplayName,photoURL: recipientPhotoURL} = data.docs[0].data() as UserInterface;
        const {uid: senderID, displayName: senderDisplayName, photoURL: senderPhotoURL} = user!;
        const docData = {
            senderID,
            senderDisplayName,
            recipientID,
            recipientDisplayName,
            senderPhotoURL,
            recipientPhotoURL
        } as RequestInterface;
        await setDoc(doc(firestore, "requests", '${senderId}-${recipientID}'), docData);
    }

    return (
        <article className="h-screen flex flex-col space-x-2 content-start w-3/4">
            <div className="text-white text-2xl pt-4 px-4">
                Add friend
            </div>
            <div className="text-tertiary-text text-base p-1/2 px-2">
                Enter email below
            </div>
            <form onSubmit={(e) => sendRequest(e)}>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                       className="bg-tertiary outline-none text-white p-2 m-2 rounded w-80"
                        placeholder="Type email here"/>

                <button className="bg-blurple p-2 m-2 rounded"> Send request</button>
            </form>
            <h3 className="text-lg mt-2 pl-2">
                Outgoing invites
            </h3>
            {outgoingRequests?.map((data, i) => {
                const info = data as RequestInterface;
                return (
                    <RequestCard key={i} info={info} outgoing={true}/>
                );
            })}
            <h3 className="text-lg mt-2 pl-2">
                Incoming invites
            </h3>
            {incomingRequests?.map((data, i) => {
                const info = data as RequestInterface;
                return (
                    <RequestCard key={i} info={info} outgoing={false}/>
                );
            })}
        </article>
    );
}
