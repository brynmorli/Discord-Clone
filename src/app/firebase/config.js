// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAlGn9Y0ciYTnslst_5mM3uCSb1o3nhJck",
    authDomain: "messanger-2d802.firebaseapp.com",
    projectId: "messanger-2d802",
    storageBucket: "messanger-2d802.appspot.com",
    messagingSenderId: "668462704569",
    appId: "1:668462704569:web:fa3d1f31edfd249accf868"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth();
export const firestore = getFirestore();
export const storage = getStorage();