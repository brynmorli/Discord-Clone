'use client'
import {useAuthState} from "react-firebase-hooks/auth";
import {auth, firestore, storage} from "@/app/firebase/config";
import {createRef, RefObject, useEffect, useRef, useState} from "react";
import {useCollection, useCollectionData, useDocumentData, useDocumentDataOnce} from "react-firebase-hooks/firestore";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
    DocumentData
} from "@firebase/firestore";
import {MessageInterface, UserInterface} from "@/app/lib/interfaces";
import MessageCard from "@/components/MessageCard";
import {useSearchParams} from "next/navigation";
import {getDownloadURL, ref} from "@firebase/storage";
import {useUploadFile} from "react-firebase-hooks/storage";

export default function DM() {
    const [user, loading] = useAuthState(auth);
    const [text, setText] = useState("");
    const searchParams = useSearchParams();
    const friendData = useDocumentData(doc(firestore, "users", searchParams.get("id") || ""));
    const dmID = [searchParams.get("id"), user?.uid].toSorted().join("-");
    const [file,setFile] = useState<File | undefined>(undefined);
    const [messages] = useCollection(query(collection(firestore, "dm", dmID, "messages"), orderBy("timestamp", "asc")),);
    const [uploadFile] = useUploadFile();
    const textBox = createRef<HTMLInputElement>();
    const editBoxes = useRef<Map<string, RefObject<HTMLInputElement>>>();
    const [editMessageId, setEditMessageId] = useState("");
    const [editMessage, setEditMessage] = useState("");
    const sendMessage = async (event: React.FormEvent) => {
        const {uid, displayName, photoURL} = user!;
        const doc = {
            uid,
            displayName,
            photoURL,
            text,
            timestamp: serverTimestamp(),
            edited: false
        } as MessageInterface;
        event.preventDefault();
        console.log("Sent message");
        setText("");

        if(file) {
            const type = file.type.includes("image") ? "image" : "file";
            const path = `${file.type.includes("image")}/${dmID}/${file.name}`;
            await uploadFile(ref(storage, path), file);
            setFile(undefined);
            const url = await getDownloadURL(ref(storage, path));
            doc.file = {url, type, name: file.name, size: file.size};
        }

        await addDoc(collection(firestore, "dm", dmID, "messages"), doc);
    }

    useEffect(() => {
        function handleKeyDown(ev: KeyboardEvent) {
            editMessageId == "" ? textBox.current?.focus() : editBoxes?.current?.get(editMessageId)?.current?.focus();
            if(editMessageId && ev.key == "Escape") {
                setEditMessageId("");
            }
        }
        window.addEventListener("keydown", handleKeyDown)
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        }
    });

    const deleteMessage = async (mid: string) => {
        await deleteDoc(doc(firestore, "dm", dmID, "messages", mid));
    }

    const resendMessage = async (docData: DocumentData, mid: string, text: string) => {
        await updateDoc(doc(firestore, "dm", dmID, "messages", mid), {...docData, text, edited: true});
        setEditMessageId("");
    }

    return (
        <main className="flex min-h-screen flex-col w-3/4 justify-end p-2">
            <div className="">
                <div className="mt-auto">
                    {messages?.docs.map((doc) => {
                        const id = doc.id;
                        const ref = createRef<HTMLInputElement>();
                        editBoxes.current?.set(id, ref)
                        const messageData = doc.data({serverTimestamps: "estimate"}) as MessageInterface;
                        return (
                            <MessageCard key={id} messageData={messageData as MessageInterface}
                                         hasOwnership={messageData?.uid == user?.uid} delFn={() => deleteMessage(id)}
                                         enableEdit={() => setEditMessageId(id)} isEdit={editMessageId == id}
                                         editRef={ref} setEditMessage={setEditMessage} editMessage={editMessage}
                                         resendFn={text => resendMessage(messageData, id, text)}/>)
                    })}
                </div>

                <div className="">
                    {file && <FileBox file={file} delFile={() => setFile(undefined)}/>}
                    <form onSubmit={sendMessage} >
                        <label htmlFor="fileButton" className="group hover:cursor-pointer">
                            <img src="/icons/upload.png" alt="upload" className="w-6 h-6 group-hover:brightness-125">

                            </img>
                        </label>
                        <input type="file" className="invisible" id="fileButton" onChange={(e) => setFile(e.target.files[0])} />
                        <input className="bg-tertiary outline-none text-white p-2 m-2 rounded w-10/12" value={text} ref={textBox}
                               onChange={(e) => setText(e.target.value)}
                               placeholder="Enter text here"/>
                        <input type="submit" className="bg-blurple p-2 m-2 rounded w-1/12" value="Send"/>
                    </form>
                </div>
            </div>
        </main>)
}

function FileBox({file, delFile}: { file: File, delFile: () => void }) {
    return (
        <div>
            <div className="w-72 h-72 rounded-xl m-4 bg-primary flex flex-col justify-center items-center relative">
                <button className="group" onClick={delFile}>
                    <img src="/icons/bin.png" alt="bin"
                         className="w-6 h-6 absolute top-0 right-0 -m-2 group-hover:scale-110"/>
                </button>
                {
                    file.type.includes("image") ?
                        <img src={URL.createObjectURL(file)} alt={file.name}
                             className="object-contain rounded-xl w-60 h-60 m-2 bg-line"/> :
                        <img src="/icons/file.png" alt={file.name}
                             className="object-contain rounded-xl w-24 h-24 m-20 bg-line"/>
                }
                <p>{file.name}</p>
            </div>
            <hr className="text-line rounded-full mx-2"/>
        </div>
    );
}