import {Timestamp} from "@firebase/firestore";
import exp from "node:constants";

export interface UserInterface {
    uid: string,
    displayName: string,
    photoURL: string,
    email: string,
    friends: [string]
}

export interface MessageInterface {
    text: string,
    timestamp: Timestamp
}

export interface RequestInterface {
    senderID: string,
    recipientID: string,
    senderDisplayName: string,
    recipientDisplayName: string
}