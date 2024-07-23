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

export default function Home() {
    const [user, loading] = useAuthState(auth);
    const [email, setEmail] = useState("");
    const [incomingRequests] = useCollectionData(collection(firestore, "requests"),
        where("recipientID", "==", user?.uid!));
    const [outgoingRequests] = useCollectionData(collection(firestore, "requests"),
        where("senderID", "==", user?.uid!));
    const sendRequest = async (e: FormEvent) => {
        e.preventDefault();
        const userData= query(collection(firestore, "users"), where("email", "==", email));
        const data = await getDocs(userData);
        if(!data.size) {
            console.log("Email does not exist");
            return
        }
        const {uid: recipientID, displayName: recipientDisplayName} = data.docs[0].data() as UserInterface;
        const {uid: senderID, displayName: senderDisplayName} = user!;
        const docData = {
            senderID,
            senderDisplayName,
            recipientID,
            recipientDisplayName
        } as RequestInterface;
        await setDoc(doc(firestore, "requests", '${senderId}-${recipientID}'), docData);
    }
    const acceptRequest = async (senderID: string, recipientID :string) => {
        await deleteDoc(doc(firestore, "requests", `${senderID}-${recipientID}`));
        await updateDoc(doc(firestore, "users"), senderID, {friends: arrayUnion(recipientID)});
        await updateDoc(doc(firestore, "users"), senderID, {friends: arrayUnion(senderID)});
    }

    return (
        <article className="h-screen flex flex-col">
            <form onSubmit={(e) => sendRequest(e)}>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />

                <button className="bg-blurple"> Accept request </button>
            </form>
            <h3> Outgoing invites </h3>
            {outgoingRequests?.map(data => {
                const{recipientDisplayName, recipientID} = data as RequestInterface;
                return (
                    <p key={recipientID}>
                        You sent {recipientDisplayName} a friend request!
                    </p>
                );
            })}
            <h3> Incoming invites </h3>
            {incomingRequests?.map(data => {
                const{senderDisplayName, senderID, recipientID} = data as RequestInterface;
                return (
                    <p key={senderID}>
                        {senderDisplayName} sent you a friend request!
                        <Button text="Accept request" onClick={() => acceptRequest(senderID, recipientID)}/>
                    </p>
                );
            })}
        </article>
    );
}
