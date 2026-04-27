import { auth, db } from "@/firebase-config"; 
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut,
    onAuthStateChanged 
} from "firebase/auth"; 
import { 
    doc, setDoc, getDoc, getDocs, collection, query, where, 
    updateDoc, serverTimestamp, addDoc 
} from "firebase/firestore";


export const registerUser = async (email, password, fullName, role, shopDetails = null) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        await setDoc(doc(db, "USER", uid), {
            user_id: uid,
            full_name: fullName,
            email: email,
            role: role, 
            created_at: serverTimestamp()
        });

        if (role === 'ShopOwner' && shopDetails) {
            await setDoc(doc(db, "SHOP", uid), { 
                owner_id: uid,
                shop_name: shopDetails.name,
                activity_type: shopDetails.activityType,
                latitude: shopDetails.lat,
                longitude: shopDetails.lng,
                allowed_distance: shopDetails.distance,
                status: "Pending",
                is_open: false,
                current_serving_number: 0
            });
        }
        return uid;
    } catch (error) {
        throw error;
    }
};


export const loginUser = async (email, password) => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        const userDoc = await getDoc(doc(db, "USER", uid));
        if (!userDoc.exists()) throw new Error("بيانات المستخدم غير موجودة");

        const userData = userDoc.data();

        if (userData.role === 'ShopOwner') {
            const shopDoc = await getDoc(doc(db, "SHOP", uid));
            if (shopDoc.exists()) {
                const shopData = shopDoc.data();
                if (shopData.status === "Pending") {
                    throw new Error("حسابك بانتظار موافقة الأدمن حالياً");
                } else if (shopData.status === "Rejected") {
                    throw new Error("عذراً، تم رفض طلب انضمام المحل");
                }
            }
        }
        return { uid, role: userData.role, fullName: userData.full_name };
    } catch (error) {
        throw error;
    }
};


export const getPendingShops = async () => {
    const q = query(collection(db, "SHOP"), where("status", "==", "Pending"));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const adminReviewShop = async (shopId, newStatus, adminId) => {
    await updateDoc(doc(db, "SHOP", shopId), {
        status: newStatus,
        approved_by: adminId,
        reviewed_at: serverTimestamp()
    });
};


export const getCategories = async () => {
    try {
        const colRef = collection(db, "CATEGORY");
        const snap = await getDocs(colRef);
        return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error fetching categories:", error);
        throw error;
    }
};

export const addNewCategory = async (categoryName, iconName = "default") => {
    try {
        const colRef = collection(db, "CATEGORY");
        await addDoc(colRef, {
            name: categoryName,
            icon: iconName,
            created_at: serverTimestamp()
        });
    } catch (error) {
        console.error("Error adding category:", error);
        throw error;
    }
};


export const getApprovedShops = async () => {
  const q = query(collection(db, "SHOP"), where("status", "==", "Approved"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};


export const getOwnerShop = async (ownerId) => {
  const snap = await getDoc(doc(db, "SHOP", ownerId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
};


export const openShop = async (shopId) => {
  await updateDoc(doc(db, "SHOP", shopId), { is_open: true });
};


export const logout = async () => {
  await signOut(auth);
};


export const listenToAuth = (callback) => {
  return onAuthStateChanged(auth, callback);
};