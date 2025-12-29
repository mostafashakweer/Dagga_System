<script setup lang="ts">
import { ComplaintStatus } from '../types';

const props = defineProps<{
  status: ComplaintStatus;
}>();

const statusStyles: Record<ComplaintStatus, string> = {
  [ComplaintStatus.Open]: 'bg-badge-info-bg text-badge-info-text',
  [ComplaintStatus.InProgress]: 'bg-badge-warning-bg text-badge-warning-text',
  [ComplaintStatus.PendingCustomer]: 'bg-badge-muted-bg text-badge-muted-text',
  [ComplaintStatus.Resolved]: 'bg-badge-success-bg text-badge-success-text',
  [ComplaintStatus.Escalated]: 'bg-badge-danger-bg text-badge-danger-text',
};
</script>

<template>
  <span
    class="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full"
    :class="statusStyles[props.status]"
  >
    {{ props.status }}
  </span>
</template>