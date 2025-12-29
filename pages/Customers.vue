<script setup lang="ts">
import { ref, computed } from 'vue';
import { Customer, User, CustomerClassification } from '../types';
import { PlusIcon, SearchIcon } from '../components/icons';

const props = defineProps<{
  customers: Customer[];
  currentUser: User;
}>();

const emit = defineEmits(['onViewCustomer', 'showNotification']);

const searchTerm = ref('');
const filterClass = ref('all');

const filteredCustomers = computed(() => {
  return props.customers.filter(c => {
    const matchesSearch = c.name.includes(searchTerm.value) || c.phone.includes(searchTerm.value);
    const matchesClass = filterClass.value === 'all' || c.classification === filterClass.value;
    return matchesSearch && matchesClass;
  });
});
</script>

<template>
  <div class="p-4">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">إدارة العملاء</h1>
      <button class="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2">
        <PlusIcon class="w-5 h-5" />
        عميل جديد
      </button>
    </div>

    <div class="bg-surface p-4 rounded-lg shadow mb-6 flex flex-col md:flex-row gap-4">
      <div class="relative flex-grow">
        <input v-model="searchTerm" placeholder="ابحث بالاسم أو الهاتف..." class="w-full p-2 pr-10 border rounded" />
        <SearchIcon class="w-5 h-5 absolute right-3 top-2.5 text-gray-400" />
      </div>
      <select v-model="filterClass" class="p-2 border rounded md:w-48">
        <option value="all">كل التصنيفات</option>
        <option v-for="c in Object.values(CustomerClassification)" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>

    <div class="bg-white rounded-lg shadow overflow-hidden overflow-x-auto">
      <table class="w-full text-right min-w-[800px]">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="p-4">الاسم</th>
            <th class="p-4">الهاتف</th>
            <th class="p-4">التصنيف</th>
            <th class="p-4">النقاط</th>
            <th class="p-4">إجمالي المشتريات</th>
            <th class="p-4">إجراء</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in filteredCustomers" :key="c.id" class="border-b hover:bg-gray-50">
            <td class="p-4 font-bold">{{ c.name }}</td>
            <td class="p-4 text-sm">{{ c.phone }}</td>
            <td class="p-4">
              <span class="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">{{ c.classification }}</span>
            </td>
            <td class="p-4 font-bold text-accent">{{ c.points }}</td>
            <td class="p-4 text-sm">{{ c.totalPurchases }} جنيه</td>
            <td class="p-4">
              <button @click="emit('onViewCustomer', c.id)" class="text-link font-bold hover:underline">عرض الملف</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>