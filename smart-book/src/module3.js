
// دالة حساب المسافة بالأمتار
const calculateMeters = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // نصف قطر الأرض بالكم
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1*(Math.PI/180)) * Math.cos(lat2*(Math.PI/180)) * Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distanceInKm = R * c;
    return distanceInKm * 1000; // تحويل الكيلومتر إلى أمتار
};

export const validateLocation = (shopData, userLat, userLon) => {
    // نفترض أن allowed_distance مخزنة بالأمتار في قاعدة البيانات (مثل 500 متر)
    const distanceInMeters = calculateMeters(userLat, userLon, shopData.latitude, shopData.longitude);
    
    if (distanceInMeters <= shopData.allowed_distance) {
        return { allowed: true };
    }
    return { allowed: false, msg: `أنت بعيد بمسافة ${Math.round(distanceInMeters)} متر` };
};
