import {arrayUnion, deleteDoc, doc, updateDoc} from "@firebase/firestore";
import {firestore} from "@/app/firebase/config";
import {RequestInterface} from "@/app/lib/interfaces";
import Button from "@/components/Button";

export default function RequestCard(info: RequestInterface, outgoing:boolean) {
    const acceptRequest = async () => {
        await deleteDoc(doc(firestore, "requests", `${senderID}-${recipientID}`));
        await updateDoc(doc(firestore, "users"), senderID, {friends: arrayUnion(recipientID)});
        await updateDoc(doc(firestore, "users"), senderID, {friends: arrayUnion(senderID)});
    }
    const cancelRequest = async () => {
        await deleteDoc(doc(firestore, "requests", `${senderID}-${recipientID}`));
    }
    const declineRequest = async () => {
        await deleteDoc(doc(firestore, "requests", `${senderID}-${recipientID}`));
    }
    const {senderDisplayName,senderPhotoURL,recipientDisplayName,recipientPhotoURL, senderID, recipientID} = info

    if(outgoing) {
        return (
            <div className="flex flex-row">
                <img src={recipientPhotoURL}/>
                <span className="flex">
                {recipientDisplayName}
                </span>
                <span className="ml-auto">
                    <button onClick={cancelRequest} className="">
                        Cancel
                    </button>
                </span>
            </div>
        );
    } else {
        return (
            <div className="flex flex-row">
                <img src={senderPhotoURL}/>
                <span className="flex flex-col">
                {senderDisplayName}
                </span>
                <span className="ml-auto">
                    <button onClick={acceptRequest} className="">
                        Accept
                    </button>
                    <button onClick={declineRequest} className="">
                        Decline
                    </button>
                </span>
            </div>
        );
    }
}