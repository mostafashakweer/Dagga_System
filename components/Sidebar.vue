<script setup lang="ts">
import { computed } from 'vue';
import { Page, User, UserRole } from '../types';
import * as icons from './icons';

const props = defineProps<{
  activePage: Page;
  currentUser: User;
  isOpen: boolean;
}>();

const emit = defineEmits(['setActivePage', 'setIsOpen']);

const menuItems = computed(() => {
  const role = props.currentUser.role;
  const items = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: icons.DashboardIcon, roles: [UserRole.GeneralManager, UserRole.TeamLeader, UserRole.Staff] },
    { id: 'complaints', label: 'سجل الشكاوى', icon: icons.ComplaintIcon, roles: [UserRole.GeneralManager, UserRole.TeamLeader, UserRole.Moderator, UserRole.Staff, UserRole.AccountsManager] },
    { id: 'customers', label: 'إدارة العملاء', icon: icons.CustomerIcon, roles: [UserRole.GeneralManager, UserRole.TeamLeader, UserRole.Moderator, UserRole.AccountsManager] },
    { id: 'settings', label: 'الإعدادات', icon: icons.SettingsIcon, roles: [UserRole.GeneralManager, UserRole.AccountsManager] },
  ];
  return items.filter(item => item.roles.includes(role));
});

const handleNav = (page: Page) => {
  emit('setActivePage', page);
  emit('setIsOpen', false);
};
</script>

<template>
  <div 
    class="fixed inset-y-0 right-0 w-64 bg-sidebar-background text-sidebar-text transform transition-transform duration-300 z-50 md:translate-x-0"
    :class="isOpen ? 'translate-x-0' : 'translate-x-full'"
  >
    <div class="p-6 text-center text-xl font-bold border-b border-white/10">
      نظام الشكاوى
    </div>
    <nav class="p-4 space-y-2">
      <button 
        v-for="item in menuItems" 
        :key="item.id"
        @click="handleNav(item.id as Page)"
        class="w-full flex items-center gap-3 p-3 rounded-lg transition-all"
        :class="activePage === item.id ? 'bg-sidebar-active-background shadow-lg' : 'hover:bg-white/10'"
      >
        <component :is="item.icon" class="w-5 h-5" />
        <span class="font-medium">{{ item.label }}</span>
      </button>
    </nav>
  </div>
</template>