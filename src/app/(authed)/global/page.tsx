'use client'
import {useAuthState} from "react-firebase-hooks/auth";
import {auth, firestore} from "@/app/firebase/config";
import Image from "next/image";
import Button from "@/components/Button";
import {useRouter} from "next/navigation";
import { signOut } from "firebase/auth";
import {useState} from "react";
import {addDoc, collection, orderBy, query, serverTimestamp} from "@firebase/firestore";
import {useCollection, useCollectionData} from "react-firebase-hooks/firestore";
import {MessageInterface} from "@/app/lib/interfaces";
import MessageCard from "@/components/MessageCard";

export default function Home() {
  const [user, loading] = useAuthState(auth)
  const [text, setText] = useState("");
  const [messages] = useCollectionData(query(collection(firestore, "messages"), orderBy("timestamp", "asc")),
      {snapshotOptions:{serverTimestamps: "estimate"}});
  const sendMessage = async (event: React.FormEvent) => {
      event.preventDefault();
      console.log("Sent message");
      setText("");
      const doc = {text, timestamp: serverTimestamp()} as MessageInterface;
      await addDoc(collection(firestore, "messages"), doc);
  }

  return (
    <main className="flex min-h-screen flex-col w-3/4 justify-end p-2">
        <div className="">
            <div className="mt-auto">
                {messages?.map((data, i) => {
                const {text, timestamp} = data as MessageInterface;
                const {displayName, photoURL} = user!;
                    return (
                        <MessageCard key={i} text={text} displayName={displayName!} photoURL={photoURL!}
                                     timestamp={timestamp}/>)
            })}
            </div>

            <div className="">
                <form onSubmit={sendMessage} >
                    <input className="bg-tertiary outline-none text-white p-2 m-2 rounded w-10/12" value={text}
                           onChange={(e) => setText(e.target.value)}
                           placeholder="Enter text here"/>
                    <input type="submit" className="bg-blurple p-2 m-2 rounded w-1/12" value="Send"/>
                </form>
            </div>
        </div>
    </main>
  );
}
