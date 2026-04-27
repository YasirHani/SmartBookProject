import { db } from "@/firebase-config";
import {
  doc, getDoc, updateDoc, collection, query, where,
  getDocs, addDoc, serverTimestamp, onSnapshot
} from "firebase/firestore";
import { validateLocation } from "./module3";

export const requestBooking = async (shopId, userId, userLat, userLon) => {
  const shopSnap = await getDoc(doc(db, "SHOP", shopId));
  const shopData = shopSnap.data();

  if (!shopData.is_open) throw new Error("المحل مغلق حالياً");
  if (shopData.status !== "Approved") throw new Error("المحل غير مفعل حالياً");

  const geoCheck = validateLocation(shopData, userLat, userLon);
  if (!geoCheck.allowed) throw new Error(geoCheck.msg);

  const bookingsRef = collection(db, "BOOKING");

   
  const existingQ = query(
    bookingsRef,
    where("shop_id", "==", shopId),
    where("user_id", "==", userId),
    where("status", "in", ["Waiting", "Serving"])
  );
  const existingSnap = await getDocs(existingQ);
  if (!existingSnap.empty) {
    const existing = existingSnap.docs[0].data();
    throw new Error(`لديك حجز سابق في هذا المحل برقم ${existing.queue_number}`);
  }

  
  const allQ = query(bookingsRef, where("shop_id", "==", shopId));
  const allSnap = await getDocs(allQ);
  let lastNumber = 0;
  allSnap.forEach(d => {
    const n = d.data().queue_number;
    if (n > lastNumber) lastNumber = n;
  });

  await addDoc(bookingsRef, {
    shop_id: shopId,
    user_id: userId,
    queue_number: lastNumber + 1,
    status: "Waiting",
    timestamp: serverTimestamp()
  });

  return lastNumber + 1;
};

export const listenToQueue = (shopId, callback, errorCb) => {
  const q = query(
    collection(db, "BOOKING"),
    where("shop_id", "==", shopId),
    where("status", "==", "Waiting")
  );

  return onSnapshot(q,
    (snap) => {
      const data = snap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => a.queue_number - b.queue_number);
      callback(data);
    },
    (err) => {
      console.error("listenToQueue error:", err);
      if (errorCb) errorCb(err);
    }
  );
};

export const listenToShop = (shopId, callback) => {
  return onSnapshot(doc(db, "SHOP", shopId), (snap) => {
    if (snap.exists()) callback({ id: snap.id, ...snap.data() });
  });
};
 
export const listenToServedCount = (shopId, callback) => {
  const q = query(
    collection(db, "BOOKING"),
    where("shop_id", "==", shopId),
    where("status", "==", "Served")
  );
  return onSnapshot(q, (snap) => callback(snap.size));
};

export const callNext = async (shopId) => {
  const bookingsRef = collection(db, "BOOKING");


  const servingQ = query(
    bookingsRef,
    where("shop_id", "==", shopId),
    where("status", "==", "Serving")
  );
  const servingSnap = await getDocs(servingQ);
  for (const d of servingSnap.docs) {
    await updateDoc(doc(db, "BOOKING", d.id), {
      status: "Served",
      served_at: serverTimestamp()
    });
  }

  
  const waitingQ = query(
    bookingsRef,
    where("shop_id", "==", shopId),
    where("status", "==", "Waiting")
  );
  const waitingSnap = await getDocs(waitingQ);

  if (waitingSnap.empty) {
    await updateDoc(doc(db, "SHOP", shopId), { current_serving_number: 0 });
    return 0;
  }

  const next = waitingSnap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => a.queue_number - b.queue_number)[0];

  
  await updateDoc(doc(db, "BOOKING", next.id), {
    status: "Serving",
    serving_at: serverTimestamp()
  });

 
  await updateDoc(doc(db, "SHOP", shopId), {
    current_serving_number: next.queue_number
  });

  return next.queue_number;
};

export const closeShopAndReset = async (shopId) => {
  const bookingsRef = collection(db, "BOOKING");
  const q = query(
    bookingsRef,
    where("shop_id", "==", shopId),
    where("status", "in", ["Waiting", "Serving"])
  );
  const snap = await getDocs(q);

  const updates = snap.docs.map(d =>
    updateDoc(doc(db, "BOOKING", d.id), { status: "Cancelled" })
  );
  await Promise.all(updates);

  await updateDoc(doc(db, "SHOP", shopId), {
    is_open: false,
    current_serving_number: 0
  });
};
