
// استخدام proxy في التطوير المحلي لتجنب مشاكل CORS
const isDevelopment = import.meta.env.DEV;
const BASE_URL = isDevelopment 
    ? '/api'  // سيتم توجيهه عبر Vite proxy
    : 'https://dag-system-7xlv.vercel.app/api';

/**
 * وظيفة Fetch موحدة للتعامل مع الباك أند المرفوع على Vercel
 */
async function apiRequest(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem('authToken');
    
    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const url = `${BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
    
    try {
        const response = await fetch(url, {
            ...options,
            headers,
        });

        // معالجة أخطاء CORS
        if (!response.ok) {
            let errorMessage = `خطأ في الاتصال: ${response.status}`;
            
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorMessage;
                
                // رسائل خطأ محددة
                if (errorData.message?.includes('Cannot call') && errorData.message?.includes('before initial connection')) {
                    errorMessage = 'قاعدة البيانات غير متصلة. يرجى المحاولة لاحقاً.';
                } else if (errorData.message?.includes('Database connection is not ready')) {
                    errorMessage = 'قاعدة البيانات غير جاهزة. يرجى المحاولة لاحقاً.';
                }
            } catch {
                // إذا فشل parsing JSON، نستخدم الرسالة الافتراضية
                if (response.status === 0 || response.type === 'opaque') {
                    errorMessage = 'خطأ في الاتصال بالخادم. تأكد من أن الخادم يعمل وأن CORS مفعل.';
                }
            }
            
            throw new Error(errorMessage);
        }

        // معالجة الردود الفارغة (مثل الحذف أو التحديث الناجح بدون محتوى)
        if (response.status === 204) return { success: true };
        
        return await response.json();
    } catch (error: any) {
        // تحسين رسائل الخطأ
        if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
            console.error(`API Error [${endpoint}]:`, 'فشل الاتصال بالخادم. تأكد من الاتصال بالإنترنت.');
            throw new Error('فشل الاتصال بالخادم. تأكد من الاتصال بالإنترنت.');
        }
        
        console.error(`API Error [${endpoint}]:`, error);
        throw error;
    }
}

const api = {
    get: async (url: string) => {
        try {
            return await apiRequest(url, { method: 'GET' });
        } catch (error) {
            // في حالة فشل الـ API، نعيد null بدلاً من throw error
            // سيتم التعامل معه في getInitialData
            console.warn(`API GET failed for ${url}, will use fallback data:`, error);
            return null;
        }
    },
    post: (url: string, data: any) => apiRequest(url, { method: 'POST', body: JSON.stringify(data) }),
    put: (url: string, data: any) => apiRequest(url, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (url: string) => apiRequest(url, { method: 'DELETE' }),
};

export default api;
