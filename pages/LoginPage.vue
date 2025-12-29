
<script setup lang="ts">
import { ref } from 'vue';
import { User } from '../types';

const props = defineProps<{
  onLogin: (user: User) => void;
}>();

const username = ref('');
const password = ref('');
const error = ref('');
const isLoading = ref(false);

const handleLogin = async () => {
  isLoading.value = true;
  error.value = '';
  try {
      const result = await window.electron.auth.login(username.value, password.value);
      props.onLogin(result.user);
  } catch (err: any) {
      error.value = err.message || 'اسم المستخدم أو كلمة المرور غير صحيحة.';
  } finally {
      isLoading.value = false;
  }
};

const resetDatabase = async () => {
  if (confirm('هل تريد حقاً مسح كافة البيانات وإعادة ضبط المصنع؟')) {
    // @ts-ignore
    await window.electron.auth.resetData();
    window.location.reload();
  }
};
</script>

<template>
  <div class="bg-gray-100 min-h-screen flex items-center justify-center p-4">
    <div class="w-full max-w-sm bg-white p-8 rounded-2xl shadow-xl">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-primary mb-2">نظام إدارة الشكاوى</h1>
        <p class="text-gray-500">سجل الدخول للمتابعة</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <div v-if="error" class="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center border border-red-100">
          {{ error }}
        </div>

        <div>
          <label class="block mb-1 text-sm font-medium text-gray-700">اسم المستخدم</label>
          <input
            type="text"
            v-model="username"
            placeholder="mahmoud"
            class="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            required
            :disabled="isLoading"
          />
        </div>

        <div>
          <label class="block mb-1 text-sm font-medium text-gray-700">كلمة المرور</label>
          <input
            type="password"
            v-model="password"
            placeholder="123"
            class="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            required
            :disabled="isLoading"
          />
        </div>

        <button
          type="submit"
          class="w-full py-3 bg-primary text-white font-bold rounded-lg hover:bg-blue-800 transition-colors shadow-md disabled:bg-gray-400"
          :disabled="isLoading"
        >
          {{ isLoading ? 'جاري التحقق...' : 'دخول' }}
        </button>
      </form>

      <div class="mt-8 pt-6 border-t border-gray-100 text-center">
        <button @click="resetDatabase" class="text-xs text-gray-400 hover:text-danger transition-colors">
          ⚠️ إعادة ضبط قاعدة البيانات
        </button>
        <p class="mt-2 text-[10px] text-gray-300">بيانات الدخول الافتراضية: mahmoud / 123</p>
      </div>
    </div>
  </div>
</template>
