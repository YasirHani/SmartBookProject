<template>
  <div class="sb-page sb-page--top">
    <div class="sb-container sb-container--wide">
      <div class="sb-logo">
        <h1>Admin Dashboard</h1>
        <p>نظام إدارة المراجعة والموافقة المركزية</p>
      </div>

      <div class="sb-card">
        <div class="sb-section-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
          <h3 class="sb-title" style="margin: 0;">طلبات الانضمام المعلقة</h3>
          <span class="sb-badge sb-badge--green">{{ pendingShops.length }} طلبات</span>
        </div>

        <div v-if="loadingShops" class="sb-loader-wrap" style="text-align: center; padding: 40px;">
          <p style="color: #a78bfa;">جاري جلب بيانات المتاجر...</p>
        </div>
        
        <div v-else-if="pendingShops.length === 0" class="sb-empty" style="text-align: center; padding: 40px; color: #4b4a6a;">
          <p>لا توجد طلبات معلقة حالياً. النظام مستقر.</p>
        </div>
        
        <div v-else class="sb-table-wrapper" style="overflow-x: auto;">
          <table class="sb-table" style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="text-align: right; border-bottom: 1px solid rgba(124,58,237,0.2);">
                <th style="padding: 12px;">المعرف</th>
                <th style="padding: 12px;">اسم المتجر</th>
                <th style="padding: 12px;">نوع النشاط</th>
                <th style="padding: 12px;">الموقع</th>
                <th style="padding: 12px;">النطاق</th>
                <th style="padding: 12px;">القرار</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="shop in pendingShops" :key="shop.id" style="border-bottom: 1px solid rgba(124,58,237,0.1);">
                <td style="font-family: monospace; font-size: 11px; opacity: 0.5; padding: 12px;">
                  {{ shop.owner_id?.substring(0, 8) }}...
                </td>
                <td style="font-weight: bold; padding: 12px;">{{ shop.shop_name }}</td>
                <td style="padding: 12px;">
                  <span class="sb-badge sb-badge--purple">
                    {{ shop.activity_type || 'عام' }}
                  </span>
                </td>
                <td style="color: #10b981; font-family: monospace; padding: 12px; font-size: 12px;">
                  {{ shop.latitude?.toFixed(2) }}, {{ shop.longitude?.toFixed(2) }}
                </td>
                <td style="padding: 12px;">{{ shop.allowed_distance }}m</td>
                <td style="padding: 12px;">
                  <div style="display: flex; gap: 8px;">
                    <button @click="approve(shop.id)" class="sb-btn sb-btn--sm" style="background: #10b981;">قبول</button>
                    <button @click="reject(shop.id)" class="sb-btn sb-btn--sm" style="background: #ef4444;">رفض</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="sb-card">
        <div class="sb-title" style="text-align: right; margin-bottom: 20px;">إدارة تصنيفات النظام</div>
        
        <div style="display: flex; gap: 12px; margin-bottom: 20px;">
          <input 
            v-model="newCatName" 
            placeholder="اسم التصنيف الجديد..." 
            class="sb-input"
            style="flex: 1;"
          />
          <button @click="addCategory" class="sb-btn">إضافة</button>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 10px;">
          <span v-for="cat in categories" :key="cat.id" class="sb-badge sb-badge--purple" style="padding: 8px 16px;">
            {{ cat.name }}
          </span>
        </div>
      </div>
    </div>
    
  </div>
</template>

<script>
import { getPendingShops, adminReviewShop, getCategories, addNewCategory } from "@/backend/module1";

export default {
  data() {
    return {
      pendingShops: [],
      categories: [],
      newCatName: "",
      loadingShops: true,
      adminId: "ADMIN_MASTER"
    };
  },
  async created() {
    await this.fetchData();
  },
  methods: {
    async fetchData() {
      try {
        this.loadingShops = true;
        this.pendingShops = await getPendingShops();
        this.categories = await getCategories();
      } catch (e) {
        console.error("Error fetching admin data:", e);
      } finally {
        this.loadingShops = false;
      }
    },
    async approve(id) {
      if (confirm("هل تؤكد صحة بيانات المتجر وموقعه؟")) {
        await adminReviewShop(id, "Approved", this.adminId);
        await this.fetchData();
      }
    },
    async reject(id) {
      if (confirm("سيتم رفض المتجر نهائياً، هل أنت متأكد؟")) {
        await adminReviewShop(id, "Rejected", this.adminId);
        await this.fetchData();
      }
    },
    async addCategory() {
      if (!this.newCatName.trim()) return;
      try {
        await addNewCategory(this.newCatName);
        this.newCatName = "";
        await this.fetchData();
      } catch (e) {
        alert("فشل إضافة التصنيف");
      }
    },
  },
};
</script>

<style scoped>

@import "@/assets/auth-shared.css";


.sb-table th {
  color: #a78bfa;
  font-size: 14px;
}
.sb-btn--sm {
  padding: 6px 12px;
  font-size: 12px;
  min-width: 60px;
}
</style>