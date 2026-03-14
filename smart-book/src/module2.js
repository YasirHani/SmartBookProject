import { db } from "./firebase-config";

import { doc, getDoc, updateDoc, collection, query, where, getDocs, orderBy, limit, addDoc, serverTimestamp, onSnapshot } from "firebase/firestore";

import { validateLocation } from "./Module3"; // استيراد "الحارس الجغرافي"



// 1. سيناريو طلب الحجز (Verified Request)

export const requestBooking = async (shopId, userId, userLat, userLon) => {
    // جلب بيانات المحل أولاً للتأكد من موقعه وشروطه

    const shopSnap = await getDoc(doc(db, "SHOP", shopId));

    const shopData = shopSnap.data();

    if(!shopData.is_open) throw Error("المحل مغلق حالياً")
    // استدعاء الموديول الثالث (الربط المنطقي)

    const geoCheck = validateLocation(shopData, userLat, userLon);

    if (!geoCheck.allowed) throw new Error(geoCheck.msg); // إيقاف العملية إذا كان بعيداً

if(shopData.status !== "Active")

    throw new Error("المحل غير مفعل حالياً");
    // البحث عن آخر رقم حجز (queue_number) للمحل لزيادته

    const bookingsRef = collection(db, "BOOKING");

    const q = query(bookingsRef, where("shop_id", "==", shopId), orderBy("queue_number", "desc"), limit(1));

    const snapshot = await getDocs(q);
    // إذا لم يوجد حجوزات نبدأ من 0، وإلا نأخذ الرقم الأخير
    const lastNumber = snapshot.empty ? 0 : snapshot.docs[0].data().queue_number;

    // إضافة وثيقة حجز جديدة في جدول BOOKING
    await addDoc(bookingsRef, {
        shop_id: shopId,
        user_id: userId,
        queue_number: lastNumber + 1, // إعطاء الزبون الرقم التالي
        status: "Waiting",
        timestamp: serverTimestamp()
    });
    return lastNumber + 1;
};

// 2. سيناريو صاحب المحل (Real-time Management)

export const listenToQueue = (shopId, callback) => {
    // استعلام مراقبة (Real-time listener) يجلب الزبائن المنتظرين مرتبين تصاعدياً
    const q = query(
        collection(db, "BOOKING"), 
        where("shop_id", "==", shopId), 
        where("status", "==", "Waiting"), 
        orderBy("queue_number", "asc")
    );
    // onSnapshot: تجعل الواجهة تتحدث تلقائياً فور إضافة أي حجز جديد (بدون Refresh)
    return onSnapshot(q, (snap) => callback(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
};

// سيناريو "التالي" (Next Customer)
export const callNext = async (shopId, currentNum) => {
    // تحديث عداد الخدمة الحالي في جدول المحل ليراه الجميع
    await updateDoc(doc(db, "SHOP", shopId), { 
        current_serving_number: currentNum + 1 
    });
};
// 3. سيناريو الإغلاق (Closing & Reset)
export const closeShopAndReset = async (shopId) => {
    // تحديث حالة المحل لتوقف الحجز وتصفير العداد ليوم جديد
    await updateDoc(doc(db, "SHOP", shopId), {

        is_open: false,
        current_serving_number: 0

    });
};
