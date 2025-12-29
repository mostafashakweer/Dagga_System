
<script setup lang="ts">
import { computed } from 'vue';
import { Complaint, User, ComplaintStatus } from '../types';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js';
import { Pie, Bar } from 'vue-chartjs';

ChartJS.register(ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

const props = defineProps<{
  complaints: Complaint[];
  users: User[];
}>();

const hasData = computed(() => props.complaints.length > 0);

const kpi = computed(() => {
  const active = props.complaints.filter(c => c.status !== ComplaintStatus.Resolved).length;
  const resolved = props.complaints.filter(c => c.status === ComplaintStatus.Resolved).length;
  const urgent = props.complaints.filter(c => c.priority === 'عاجلة' && c.status !== ComplaintStatus.Resolved).length;
  return { active, resolved, urgent };
});

const pieData = computed(() => {
  const counts: Record<string, number> = {};
  props.complaints.forEach(c => counts[c.status] = (counts[c.status] || 0) + 1);
  return {
    labels: Object.keys(counts),
    datasets: [{
      data: Object.values(counts),
      backgroundColor: ['#3B82F6', '#F59E0B', '#10B981', '#DC2626', '#6B7280']
    }]
  };
});

const barData = computed(() => {
  const sortedUsers = [...props.users].slice(0, 5);
  const labels = sortedUsers.map(u => u.name);
  const data = sortedUsers.map(u => props.complaints.filter(c => c.assignedTo === u.id && c.status === ComplaintStatus.Resolved).length);
  return {
    labels,
    datasets: [{
      label: 'الشكاوى المحلولة',
      data,
      backgroundColor: '#1E40AF'
    }]
  };
});
</script>

<template>
  <div class="space-y-6">
    <!-- KPIs -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-white p-6 rounded-xl shadow-sm border-r-4 border-primary">
        <h3 class="text-gray-500 text-sm">شكاوى نشطة</h3>
        <p class="text-3xl font-bold text-gray-800">{{ kpi.active }}</p>
      </div>
      <div class="bg-white p-6 rounded-xl shadow-sm border-r-4 border-accent">
        <h3 class="text-gray-500 text-sm">تم إغلاقها</h3>
        <p class="text-3xl font-bold text-gray-800">{{ kpi.resolved }}</p>
      </div>
      <div class="bg-white p-6 rounded-xl shadow-sm border-r-4 border-danger">
        <h3 class="text-gray-500 text-sm">حالات عاجلة</h3>
        <p class="text-3xl font-bold text-gray-800">{{ kpi.urgent }}</p>
      </div>
    </div>

    <!-- Charts -->
    <div v-if="hasData" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white p-6 rounded-xl shadow-sm border h-[400px]">
        <h3 class="font-bold mb-4 text-gray-700">توزيع الحالات</h3>
        <Pie :data="pieData" :options="{ maintainAspectRatio: false }" />
      </div>
      <div class="bg-white p-6 rounded-xl shadow-sm border h-[400px]">
        <h3 class="font-bold mb-4 text-gray-700">إنتاجية الموظفين</h3>
        <Bar :data="barData" :options="{ maintainAspectRatio: false, indexAxis: 'y' }" />
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="bg-white p-12 rounded-xl shadow-sm border text-center text-gray-400">
       <p class="text-lg italic">لا توجد شكاوى مسجلة في النظام حالياً.</p>
       <p class="text-sm mt-2">استخدم زر "شكوى جديدة" لبدء العمل.</p>
    </div>
  </div>
</template>
