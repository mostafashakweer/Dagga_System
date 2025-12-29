
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { Page, User, AppState } from './types.ts';
import Sidebar from './components/Sidebar.vue';
import Dashboard from './pages/Dashboard.vue';
import ComplaintsLog from './pages/ComplaintsLog.vue';
import Customers from './pages/Customers.vue';
import LoginPage from './pages/LoginPage.vue';
import { MenuIcon, LogoutIcon } from './components/icons.ts';

const state = reactive<AppState>({
    users: [], 
    customers: [], 
    complaints: [], 
    products: [],
    dailyInquiries: [], 
    branches: [], 
    followUpTasks: [], 
    dailyFeedbackTasks: [],
    activityLog: [],
    systemSettings: { companyName: 'جاري التحميل...' } as any, 
    theme: { colors: {} } as any,
});

const currentUser = ref<User | null>(null);
const activePage = ref<Page>('dashboard');
const isSidebarOpen = ref(false);
const isDataLoaded = ref(false);

const syncData = async () => {
    try {
        const data = await window.electron.getInitialData();
        Object.assign(state, data);
        isDataLoaded.value = true;
    } catch (e) {
        console.error("Data Sync Fail", e);
    }
};

onMounted(async () => {
    await syncData();
    const savedUser = localStorage.getItem('last_user');
    if (savedUser) currentUser.value = JSON.parse(savedUser);
});

const handleLogin = (user: User) => {
    currentUser.value = user;
    localStorage.setItem('last_user', JSON.stringify(user));
    syncData();
};

const handleLogout = () => {
    window.electron.auth.logout();
    currentUser.value = null;
};
</script>

<template>
  <div v-if="isDataLoaded" class="min-h-screen bg-gray-50 flex font-sans" dir="rtl">
    <LoginPage v-if="!currentUser" @onLogin="handleLogin" />
    <template v-else>
      <Sidebar 
        :activePage="activePage" 
        :currentUser="currentUser" 
        :isOpen="isSidebarOpen"
        @setActivePage="p => { activePage = p; syncData(); }"
        @setIsOpen="v => isSidebarOpen = v"
      />
      <div class="flex-grow flex flex-col md:mr-64 transition-all duration-300">
        <header class="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm sticky top-0 z-30">
          <div class="flex items-center gap-4">
            <button @click="isSidebarOpen = !isSidebarOpen" class="md:hidden p-2 text-gray-600">
              <MenuIcon class="w-6 h-6" />
            </button>
            <div>
              <h2 class="font-bold text-gray-800">مرحباً، {{ currentUser.name }}</h2>
              <p class="text-[10px] text-gray-400">{{ state.systemSettings.companyName }}</p>
            </div>
          </div>
          <button @click="handleLogout" class="p-2 text-gray-400 hover:text-red-500">
            <LogoutIcon class="w-6 h-6" />
          </button>
        </header>
        <main class="p-4 md:p-8">
          <Dashboard v-if="activePage === 'dashboard'" :complaints="state.complaints" :users="state.users" />
          <ComplaintsLog v-else-if="activePage === 'complaints'" :complaints="state.complaints" :users="state.users" :customers="state.customers" :currentUser="currentUser" :systemSettings="state.systemSettings" @refresh="syncData" />
          <Customers v-else-if="activePage === 'customers'" :customers="state.customers" :currentUser="currentUser" @refresh="syncData" />
        </main>
      </div>
    </template>
  </div>
  <div v-else class="h-screen w-full flex items-center justify-center bg-white">
     <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>
</template>
