<template>
  <div class="sb-page sb-page--top">
    <div class="sb-container">
      <div class="sb-header-nav" style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
        <div class="sb-logo" style="text-align: right;">
          <h1 v-if="shop">{{ shop.shop_name }}</h1>
          <p style="color: #a78bfa;">لوحة التحكم في الطابور المباشر</p>
        </div>
        <button @click="handleLogout" class="sb-btn sb-mt-2">
          تسجيل خروج
        </button>
      </div>

      <div v-if="loading" class="sb-loader-wrap">
        <div class="sb-loader"></div>
        <p>جاري جلب بيانات محلك...</p>
      </div>

      <div v-else-if="!shop" class="sb-card" style="text-align: center;">
        <p style="color:#a78bfa">لم يتم العثور على بيانات محل مرتبطة بحسابك.</p>
      </div>

      <div v-else>
        <div class="sb-card status-card" :class="{'is-open': shop.is_open}">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
            <div>
              <h3 style="margin: 0; color: white;">حالة المحل الآن</h3>
              <p style="font-size: 13px; opacity: 0.8; margin-top: 4px; color:#a78bfa">
                {{ shop.is_open ? 'المحل يستقبل طلبات الزبائن' : 'المحل متوقف عن استقبال الطلبات' }}
              </p>
            </div>
            <button
              @click="toggleShopStatus"
              class="sb-btn"
              :class="shop.is_open ? 'sb-btn--red' : 'sb-btn--green'"
            >
              {{ shop.is_open ? 'إغلاق المحل' : 'فتح المحل' }}
            </button>
          </div>
        </div>

        <div class="sb-flex sb-mt-2 sb-wrap" style="gap: 12px;">
          <div class="sb-card counter-box" style="flex: 1; min-width: 110px;">
            <small>الزبون الحالي</small>
            <div class="big-number">
              {{ shop.current_serving_number > 0 ? '#' + shop.current_serving_number : '—' }}
            </div>
          </div>
          <div class="sb-card counter-box" style="flex: 1; min-width: 110px;">
            <small>في الانتظار</small>
            <div class="big-number" style="color: #a78bfa;">{{ waitingList.length }}</div>
          </div>
          <div class="sb-card counter-box" style="flex: 1; min-width: 110px;">
            <small>تم خدمتهم</small>
            <div class="big-number" style="color: #fbbf24;">{{ servedCount }}</div>
          </div>
        </div>

        <button
          @click="handleCallNext"
          class="sb-btn sb-btn--full sb-mt-2 call-next-btn"
          :disabled="!shop.is_open || (waitingList.length === 0 && shop.current_serving_number === 0)"
        >
          🔔 {{ shop.current_serving_number > 0 ? 'إنهاء واستدعاء التالي' : 'استدعاء أول زبون' }}
        </button>

        <div class="sb-card sb-mt-2">
          <h3 class="sb-title" style="font-size: 16px; margin-bottom: 15px;">قائمة الانتظار (Live)</h3>
          <div v-if="waitingList.length === 0" class="sb-empty" style="padding: 20px;">
            لا يوجد زبائن في الانتظار حالياً
          </div>
          <ul v-else class="waiting-list">
            <li v-for="(booking, index) in waitingList" :key="booking.id" class="waiting-item">
              <span class="q-num">{{ booking.queue_number }}</span>
              <span class="u-id">ID: {{ booking.user_id }}</span>
              <span v-if="index === 0" class="next-badge">القادم</span>
            </li>
          </ul>
        </div>
      </div>

    </div>
  </div>
</template>

<script>
import { getOwnerShop, openShop, logout, listenToAuth } from "@/backend/module1";
import {
  listenToQueue, listenToShop, listenToServedCount,
  callNext, closeShopAndReset
} from "@/backend/module2";

export default {
  data() {
    return {
      shop: null,
      waitingList: [],
      servedCount: 0,
      loading: true,
      ownerId: null,
      unsubscribeQueue: null,
      unsubscribeShop: null,
      unsubscribeServed: null,
      authUnsubscribe: null
    };
  },

  created() {
    this.authUnsubscribe = listenToAuth((user) => {
      if (user) {
        this.ownerId = user.uid;
        this.fetchShopData();
      } else {
        this.loading = false;
        this.$router.push("/login");
      }
    });
  },

  methods: {
    async fetchShopData() {
      this.loading = true;
      try {
        const shopData = await getOwnerShop(this.ownerId);

        if (!shopData) {
          console.warn("ما في محل بهذا الحساب");
          return;
        }

        if (shopData.status !== "Approved") {
          alert(`حالة محلك: ${shopData.status} — يحتاج موافقة الأدمن`);
          await logout();
          this.$router.push("/login");
          return;
        }

        this.shop = shopData;

        this.unsubscribeQueue = listenToQueue(this.shop.id, (data) => {
          this.waitingList = data;
        });

        this.unsubscribeShop = listenToShop(this.shop.id, (data) => {
          this.shop = { ...this.shop, ...data };
        });

        this.unsubscribeServed = listenToServedCount(this.shop.id, (count) => {
          this.servedCount = count;
        });

      } catch (error) {
        console.error("خطأ:", error);
      } finally {
        this.loading = false;
      }
    },

    async toggleShopStatus() {
      if (!this.shop) return;
      try {
        if (this.shop.is_open) {
          await closeShopAndReset(this.shop.id);
        } else {
          await openShop(this.shop.id);
        }
      } catch (error) {
        alert("حدث خطأ أثناء تغيير حالة المحل");
        console.error(error);
      }
    },

    async handleCallNext() {
      try {
        await callNext(this.shop.id);
      } catch (error) {
        alert("فشل تحديث الطابور");
        console.error(error);
      }
    },

    cleanupAll() {
      if (this.unsubscribeQueue)  this.unsubscribeQueue();
      if (this.unsubscribeShop)   this.unsubscribeShop();
      if (this.unsubscribeServed) this.unsubscribeServed();
    },

    async handleLogout() {
      try {
        this.cleanupAll();
        await logout();
        this.$router.push("/login");
      } catch (error) {
        console.error(error);
      }
    }
  },

  beforeUnmount() {
    this.cleanupAll();
    if (this.authUnsubscribe) this.authUnsubscribe();
  }
};
</script>

<style scoped>
@import "@/assets/auth-shared.css";

.status-card { border-right: 5px solid #ef4444; transition: 0.3s; }
.status-card.is-open { border-right: 5px solid #10b981; }

.counter-box { text-align: center; padding: 18px 12px; }
.counter-box small {
  color: #7c6fa8;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.6px;
}

.big-number {
  font-size: 38px;
  font-weight: bold;
  color: #10b981;
  margin-top: 8px;
  line-height: 1;
}

.call-next-btn {
  height: 70px;
  font-size: 20px;
  background: linear-gradient(135deg, #7c3aed, #4f46e5);
  box-shadow: 0 10px 25px rgba(124,58,237,0.4);
}

.waiting-list { list-style: none; }

.waiting-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background: rgba(124,58,237,0.06);
  border: 1px solid rgba(124,58,237,0.15);
  border-radius: 10px;
  margin-bottom: 8px;
  gap: 15px;
}

.q-num {
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  color: white;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: bold;
  flex-shrink: 0;
}

.u-id { font-size: 12px; color: #8b8a9e; flex: 1; font-family: monospace; }

.next-badge {
  background: rgba(16,185,129,0.15);
  color: #10b981;
  border: 1px solid rgba(16,185,129,0.3);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: bold;
}

@media (max-width: 480px) {
  .big-number { font-size: 30px; }
  .call-next-btn { height: 60px; font-size: 17px; }
}
</style>