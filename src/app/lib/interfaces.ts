import {Timestamp} from "@firebase/firestore";

export interface UserInterface {
    uid: string,
    displayName: string,
    photoURL: string,
    email: string,
    friends: [string]
}

export interface MessageInterface {
    text: string,
    timestamp: Timestamp,
    file?: FileInterface,
    uid: string,
    displayName: string,
    photoURL: string,
    edited?: boolean
}

export interface FileInterface {
    size: number;
    url: string,
    type: "file" | "image",
    name: string
}

export interface RequestInterface {
    senderID: string,
    recipientID: string,
    senderDisplayName: string,
    recipientDisplayName: string,
    senderPhotoURL: string,
    recipientPhotoURL: string
}