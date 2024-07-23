'use client'
import {useAuthState} from "react-firebase-hooks/auth";
import {auth, firestore} from "@/app/firebase/config";
import Image from "next/image";
import Button from "@/components/Button";
import {useRouter} from "next/navigation";
import { signOut } from "firebase/auth";
import {useState} from "react";
import {addDoc, collection} from "@firebase/firestore";
import {useCollection, useCollectionData} from "react-firebase-hooks/firestore";

export default function Home() {
  const [user, loading] = useAuthState(auth)
  const router = useRouter();
  const [text, setText] = useState("");
  const [messages] = useCollectionData(collection(firestore, "messages"));
  const sendMessage = async (event: React.FormEvent) => {
      event.preventDefault();
      console.log("Sent message");
      setText("");
      await addDoc(collection(firestore, "messages"), {text})
  }

  return (
    <main className="flex min-h-screen flex-col items-center">
      <div className="p-8 bg-secondary text-white min-w-full text-center">
          Hello user {user?.displayName}
      </div>

        <div className="flex flex-row min-w-full h-full">
            <div className="w-3/12 mt-auto m-6 h-full">
                <Button text="Logout" style="px-4 py-1 m-4" onClick={() => {
                    router.push("/login");
                    signOut(auth);
                }}/>
            </div>

            <div className="h-screen w-full">
                <div className="">
                    {messages?.map((data, i) => {
                    const {text} = data as { text: string };
                    return (
                        <p key={i}>
                            {text}
                        </p>
                    )
                })}
                </div>

                <div className="mt-auto">
                    <form onSubmit={sendMessage}>
                        <input className="bg-primary" value={text} onChange={(e) => setText(e.target.value)}/>
                        <input type="submit" value="Send"/>
                    </form>
                </div>
            </div>
        </div>
    </main>
  );
}
