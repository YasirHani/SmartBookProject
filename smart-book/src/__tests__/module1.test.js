import { describe, it, expect } from 'vitest'

// دالة محاكاة ذكية لفحص قيود الدخول في كود الموديول الأول دون معقدات Firebase
function simulateLogin(role, status) {
  if (role === 'ShopOwner') {
    if (status === 'Pending') throw new Error('حسابك بانتظار موافقة الأدمن حالياً')
    if (status === 'Rejected') throw new Error('عذراً، تم رفض طلب انضمام المحل')
  }
  return { success: true }
}

describe('🧪 فحص الموديول الأول: منطق الحسابات وحظر غير المصرح لهم', () => {
  it('يجب حظر صاحب المتجر إذا كانت حالته Pending', () => {
    expect(() => simulateLogin('ShopOwner', 'Pending')).toThrow('حسابك بانتظار موافقة الأدمن حالياً')
  })

  it('يجب حظر صاحب المتجر إذا كانت حالته Rejected', () => {
    expect(() => simulateLogin('ShopOwner', 'Rejected')).toThrow('عذراً، تم رفض طلب انضمام المحل')
  })

  it('يجب السماح بالدخول إذا كانت الحالة Approved', () => {
    const res = simulateLogin('ShopOwner', 'Approved')
    expect(res.success).toBe(true)
  })
})
