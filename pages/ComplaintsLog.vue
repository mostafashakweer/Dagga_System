<script setup lang="ts">
import { ref, computed } from 'vue';
import { Complaint, User, ComplaintStatus, Customer, SystemSettings, ComplaintPriority } from '../types';
import StatusBadge from '../components/StatusBadge.vue';
import { FilterIcon, PlusIcon, TableIcon, ChevronDownIcon } from '../components/icons';

const props = defineProps<{
  complaints: Complaint[];
  users: User[];
  customers: Customer[];
  currentUser: User;
  systemSettings: SystemSettings;
}>();

const emit = defineEmits(['onViewCustomer', 'showNotification']);

const filters = ref({
  status: '' as string,
  assignedTo: '',
  type: '',
  dateOpened: '',
});

const filteredComplaints = computed(() => {
  return props.complaints.filter(c => {
    return (!filters.value.status || c.status === filters.value.status) &&
           (!filters.value.assignedTo || c.assignedTo === filters.value.assignedTo) &&
           (!filters.value.type || c.type === filters.value.type) &&
           (!filters.value.dateOpened || c.dateOpened.startsWith(filters.value.dateOpened));
  }).sort((a, b) => new Date(b.dateOpened).getTime() - new Date(a.dateOpened).getTime());
});

const handleStatusChange = async (complaint: Complaint, newStatus: ComplaintStatus) => {
  try {
    const logAction = `تغيير الحالة إلى ${newStatus}`;
    const now = new Date().toISOString();
    const newLog = [...complaint.log, { user: props.currentUser.name, date: now, action: logAction }];
    
    await window.electron.complaint.update(complaint.complaintId, { 
      status: newStatus, 
      log: newLog,
      version: complaint.version 
    });
    emit('showNotification', 'تم تحديث الحالة بنجاح', 'success');
  } catch (e: any) {
    emit('showNotification', e.message || 'فشل التحديث', 'error');
  }
};
</script>

<template>
  <div class="p-4">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">سجل الشكاوى</h1>
      <button class="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2">
        <PlusIcon class="w-5 h-5" />
        شكوى جديدة
      </button>
    </div>

    <div class="bg-surface p-4 rounded-lg shadow mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
      <select v-model="filters.status" class="p-2 border rounded">
        <option value="">كل الحالات</option>
        <option v-for="s in Object.values(ComplaintStatus)" :key="s" :value="s">{{ s }}</option>
      </select>
      <select v-model="filters.assignedTo" class="p-2 border rounded">
        <option value="">كل الموظفين</option>
        <option v-for="u in users" :key="u.id" :value="u.id">{{ u.name }}</option>
      </select>
      <select v-model="filters.type" class="p-2 border rounded">
        <option value="">كل الأنواع</option>
        <option v-for="t in systemSettings.complaintTypes" :key="t" :value="t">{{ t }}</option>
      </select>
      <input type="date" v-model="filters.dateOpened" class="p-2 border rounded" />
    </div>

    <div class="bg-white rounded-lg shadow overflow-hidden">
      <table class="w-full text-right">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="p-4">العميل</th>
            <th class="p-4">النوع</th>
            <th class="p-4">الحالة</th>
            <th class="p-4">المسؤول</th>
            <th class="p-4">الإجراء</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in filteredComplaints" :key="c.complaintId" class="border-b hover:bg-gray-50">
            <td class="p-4 font-bold text-primary cursor-pointer" @click="emit('onViewCustomer', c.customerId)">
              {{ c.customerName }}
            </td>
            <td class="p-4 text-sm">{{ c.type }}</td>
            <td class="p-4"><StatusBadge :status="c.status" /></td>
            <td class="p-4 text-sm">{{ users.find(u => u.id === c.assignedTo)?.name || 'غير معين' }}</td>
            <td class="p-4">
              <select 
                :value="c.status" 
                @change="(e) => handleStatusChange(c, (e.target as HTMLSelectElement).value as ComplaintStatus)"
                class="text-xs p-1 border rounded"
              >
                <option v-for="s in Object.values(ComplaintStatus)" :key="s" :value="s">{{ s }}</option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>