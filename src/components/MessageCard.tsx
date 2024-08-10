import {collection, doc, getDocs, query, Timestamp, where} from "@firebase/firestore";
import {FileInterface, MessageInterface, UserInterface} from "@/app/lib/interfaces";
import {useCollectionData, useDocumentData} from "react-firebase-hooks/firestore";
import {auth, firestore} from "@/app/firebase/config";
import {useAuthState} from "react-firebase-hooks/auth";
import moment from "moment";
import Link from "next/link";
import {Ref, RefObject} from "react";
import {prettyByteSize} from "@/app/lib/utils";

interface MessageCardInterface {
    messageData: MessageInterface,
    hasOwnership: boolean,
    delFn: () => Promise<void>,
    resendFn: (text: string) => Promise<void>,
    enableEdit: () => void,
    isEdit: boolean,
    editRef: RefObject<HTMLInputElement>,
    editMessage: string,
    setEditMessage: (message: string) => void,
}

export default function MessageCard(
    {messageData, hasOwnership, delFn, resendFn, enableEdit, isEdit, editRef, editMessage, setEditMessage}: MessageCardInterface
) {
    const {photoURL, displayName, timestamp,file,text, edited} = messageData;
    return (
        <li className="flex my-2 hover:bg-hover-d relative group">
            <img src={photoURL} alt={displayName} className="max-w-10 max-h-10 rounded-full mx-4"/>
            <div className="flex flex-col grow">
                <span className="inline-block">
                    <span className="mr-1">{displayName}</span>
                    <span
                        className="text-tertiary-text text-xs">{moment(timestamp?.toDate()).format("DD/MM/YYYY LT")}
                    </span>
                </span>
                {isEdit ?
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            resendFn(editMessage);
                        }}>
                        <input value={editMessage}
                               onChange={(e) => setEditMessage(e.target.value)}
                               ref={editRef}
                               name="text"/>

                        <input className="invisible w-0" type="submit"/>
                    </form>
                    : <p>
                        {text}
                        {edited && <span className="text-sm text-tertiary-text">
                                (edited)
                            </span>}
                    </p>}
                {file && (file.type == "image" ?
                    <img src={file.url} alt={"image"} className="max-w-40 max-h-40 object-contain"/> :
                    <div className="flex bg-secondary rounded-lg min-w-60 p-2 gap-2 mt-2 w-min">
                        <img src="/icons/file.png" alt="file" className="object-contain rounded-l w-10"/>
                        <Link
                            className="text-blurple hover:text-blurple-hover hover:underline active:text-blurple-active"
                            href={file?.url!}>{file?.name}
                        </Link>
                        <p className="text-sm">{prettyByteSize(file?.size ?? 0)}</p>
                    </div>)}
            </div>
            {hasOwnership && <div className="flex bg-secondary absolute right-20 -top-3 group-hover:visible invisible rounded-lg p-1">
                <img src="/icons/edit.png" className="h-6 w-6 hover:brightness-125 hover:cursor-pointer"
                     onClick={() => {
                         setEditMessage(text);
                         enableEdit();
                     }}/>
                <img src="/icons/cancel.png" className="h-6 w-6 hover:brightness-125 hover:cursor-pointer" onClick={delFn}/>
            </div>}
        </li>
    )
}