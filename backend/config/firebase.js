import admin from 'firebase-admin';
let firebaseReady=false;
// Service-account values belong in .env, never source code.
if(process.env.FIREBASE_PROJECT_ID&&process.env.FIREBASE_CLIENT_EMAIL&&process.env.FIREBASE_PRIVATE_KEY){try{admin.initializeApp({credential:admin.credential.cert({projectId:process.env.FIREBASE_PROJECT_ID,clientEmail:process.env.FIREBASE_CLIENT_EMAIL,privateKey:process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g,'\n')}),databaseURL:process.env.FIREBASE_DATABASE_URL});firebaseReady=true;}catch(error){console.error('Firebase initialization failed:',error.message)}}
export {admin,firebaseReady};
