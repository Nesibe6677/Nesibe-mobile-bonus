
const firebaseConfig = {
  apiKey: "AIzaSyDwZcLZ6GyofFegiSqzESCSz9MkEAHGPiU",
  authDomain: "nesibe-mobile-bonus.firebaseapp.com",
  projectId: "nesibe-mobile-bonus",
  storageBucket: "nesibe-mobile-bonus.firebasestorage.app",
  messagingSenderId: "834230756069",
  appId: "1:834230756069:web:0729a4d5468ba69a736a0c",
  measurementId: "G-13VLK74VF6"
};

let auth;
let db;

function loadFirebaseScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

const firebaseReady = (async () => {
  await loadFirebaseScript(
    "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"
  );
  await loadFirebaseScript(
    "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js"
  );
  await loadFirebaseScript(
    "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"
  );

  firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();
})();

const denominations = [20, 30, 40, 50, 60, 70, 80, 100];

async function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!username || !password) {
    alert("Email we parol giriziň!");
    return;
  }

  try {
    await firebaseReady;
    await auth.signInWithEmailAndPassword(username, password);

    document.getElementById("login").style.display = "none";
    document.getElementById("dashboard").style.display = "block";

    alert("Hoş geldiňiz!");
  } catch (error) {
    alert("Ýalňyşlyk: " + error.code + " — " + error.message);
  }
}

async function logout() {
  await firebaseReady;
  await auth.signOut();

  document.getElementById("login").style.display = "block";
  document.getElementById("dashboard").style.display = "none";
}

async function addPoints(amount) {
  await firebaseReady;

  if (!auth.currentUser) {
    alert("Ilki ulgama giriň!");
    return;
  }

  const phone = document.getElementById("phone").value.trim();

  if (!phone) {
    alert("Müşderiniň telefon belgisini giriziň!");
    return;
  }

  try {
    const customer = db.collection("customers").doc(phone);

    await db.runTransaction(async (transaction) => {
      const doc = await transaction.get(customer);
      const data = doc.exists ? doc.data() : {};
      const points = data.points || {};

      points[amount] = (points[amount] || 0) + 1;

      transaction.set(customer, {
        phone: phone,
        points: points
      }, { merge: true });
    });

    alert(phone + " belgili müşderä " + amount + " manatlyk 1 bal goşuldy.");
  } catch (error) {
    alert("Ýalňyşlyk: " + error.message);
  }
}

async function getCustomerPoints(phone) {
  await firebaseReady;

  const doc = await db.collection("customers").doc(phone).get();

  if (!doc.exists) return {};
  return doc.data().points || {};
}

async function redeemBonus(phone, amount, type) {
  await firebaseReady;

  if (!auth.currentUser) {
    alert("Ilki ulgama giriň!");
    return;
  }

  if (!phone) {
    alert("Telefon belgisini giriziň!");
    return;
  }

  const required = type === "glass" ? 5 : 8;
  const customer = db.collection("customers").doc(phone);

  try {
    await db.runTransaction(async (transaction) => {
      const doc = await transaction.get(customer);

      if (!doc.exists) {
        throw new Error("Müşderi tapylmady!");
      }

      const points = doc.data().points || {};
      const current = points[amount] || 0;

      if (current < required) {
        throw new Error("Bu sowgat üçin " + required + " bal gerek!");
      }

      points[amount] = current - required;

      transaction.update(customer, { points: points });
    });

    alert(
      "Gutlaýarys!\n" +
      (type === "glass" ? "Gorag aýnasy" : "Çehol") +
      " mugt berildi.\nUlanylan bal: " + required
    );
  } catch (error) {
    alert(error.message);
  }
}
