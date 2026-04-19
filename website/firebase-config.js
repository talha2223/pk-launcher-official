// Firebase configuration - Updated with actual project keys
const firebaseConfig = {
    apiKey: "AIzaSyBHqvyupWeRPtdjbyeIKM8EydGapkt5tr0",
    authDomain: "pk-launcher-og.firebaseapp.com",
    projectId: "pk-launcher-og",
    storageBucket: "pk-launcher-og.firebasestorage.app",
    messagingSenderId: "956241968920",
    appId: "1:956241968920:web:7fe54f2f06deda58ab686d",
    measurementId: "G-1J0RFG5K40"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Configure auth providers
const googleProvider = new firebase.auth.GoogleAuthProvider();
const githubProvider = new firebase.auth.GithubAuthProvider();

// Set up auth persistence
firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL);

// Export for use in other scripts
window.firebaseAuth = {
    auth,
    db,
    googleProvider,
    githubProvider
};
