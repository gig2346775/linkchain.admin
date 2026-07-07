// ==========================================================
// WALLET CONFIG — edit this file to customize the app
// ==========================================================

const CONFIG = {
  appName: "Linkchain",
  appTagline: "Your Solana wallet, in orbit.",

  solana: {
    cluster: "mainnet-beta",
    rpcUrl: "https://api.mainnet-beta.solana.com",
    explorer: "https://explorer.solana.com"
  },

  // Firebase project credentials (Project Settings > General > Your apps > SDK config)
  // Backend powers: saved contacts, cross-device transaction history,
  // and the portfolio dashboard.
  // If reusing the same Firebase project as another site, that's fine —
  // this app stores its data under the "solUsers" collection so it never
  // collides with data from other apps in the same project.
  // Admin portal access — after creating your own admin account in
  // Firebase Console > Authentication > Users > Add user, paste that
  // user's UID here. Only this UID can view the admin.html dashboard.
  adminUid: "VgMH8gybcePdkuzNqbP4vAAIesz2",

  firebaseConfig: {
    apiKey: "AIzaSyBttgrYiImmwDh0TmGyxF8Wh3-bKDOYjzk",
    authDomain: "linkchain-97130.firebaseapp.com",
    projectId: "linkchain-97130",
    storageBucket: "linkchain-97130.firebasestorage.app",
    messagingSenderId: "188751666889",
    appId: "1:188751666889:web:f68196e8a941d03b0ef718"
  }
};