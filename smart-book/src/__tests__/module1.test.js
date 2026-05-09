// دالة محاكاة تعكس منطق دالة loginUser في الموديول الأول الخاص بك
function testLoginLogic(userRole, shopStatus) {
    if (userRole === 'ShopOwner') {
        if (shopStatus === "Pending") throw new Error("حسابك بانتظار موافقة الأدمن حالياً");
        if (shopStatus === "Rejected") throw new Error("عذراً، تم رفض طلب انضمام المحل");
    }
    return { login: true, role: userRole };
}

describe("🧪 فحص الموديول الأول: منطق تسجيل الدخول والصلاحيات", () => {

    test("❌ منع دخول صاحب المتجر المعلق المعلق Pending", () => {
        expect(() => {
            testLoginLogic("ShopOwner", "Pending");
        }).toThrow("حسابك بانتظار موافقة الأدمن حالياً");
    });

    test("❌ منع دخول صاحب المتجر المرفوض Rejected", () => {
        expect(() => {
            testLoginLogic("ShopOwner", "Rejected");
        }).toThrow("عذراً، تم رفض طلب انضمام المحل");
    });

    test("✅ السماح بدخول صاحب المتجر المقبول Approved", () => {
        const result = testLoginLogic("ShopOwner", "Approved");
        expect(result.login).toBe(true);
    });
});
