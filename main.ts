
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import api from './services/api';
import { 
    mockComplaints, mockCustomers, mockProducts, 
    mockUsers, mockBranches, mockDailyInquiries, 
    mockFollowUpTasks, mockDailyFeedbackTasks 
} from './services/mockData';

// جسر البيانات (Bridge) الذي تتحدث معه المكونات
// يتم الآن تمرير جميع الطلبات إلى الـ API المرفوع على Vercel
window.electron = {
    getInitialData: async () => {
        // Helper function لضمان أن البيانات دائماً arrays
        const ensureArray = <T>(data: any, fallback: T[]): T[] => {
            // إذا كان null أو undefined، نستخدم fallback مباشرة
            if (data === null || data === undefined) return fallback;
            
            // إذا كان array، نعيده مباشرة
            if (Array.isArray(data)) return data;
            
            // إذا كان object يحتوي على data property وهو array
            if (data && typeof data === 'object' && data.data && Array.isArray(data.data)) {
                return data.data;
            }
            
            // في أي حالة أخرى، نستخدم fallback
            return fallback;
        };

        try {
            // محاولة جلب البيانات من الـ endpoints الحقيقية في Vercel
            // api.get الآن يعيد null عند الفشل بدلاً من throw error
            const [complaintsData, customersData, usersData, inquiriesData] = await Promise.all([
                api.get('/v1/complaint'),
                api.get('/v1/customers'),
                api.get('/v1/users'),
                api.get('/v1/daily-inquiries')
            ]);

            // استخراج البيانات من الـ responses مع ضمان أنها arrays
            // إذا كان null أو undefined، نستخدم mock data
            const complaints = ensureArray(complaintsData, mockComplaints);
            const customers = ensureArray(customersData, mockCustomers);
            const users = ensureArray(usersData, mockUsers);
            const inquiries = ensureArray(inquiriesData, mockDailyInquiries);

            return {
                complaints,
                customers,
                users,
                dailyInquiries: inquiries,
                products: mockProducts,
                branches: mockBranches,
                followUpTasks: mockFollowUpTasks,
                dailyFeedbackTasks: mockDailyFeedbackTasks,
                activityLog: [],
                systemSettings: { 
                    companyName: 'نظام ضجة (متصل بالسحابة)', 
                    complaintTypes: ['جودة المنتج', 'تأخير شحن', 'خدمة عملاء', 'خطأ في الطلب'],
                    pointValue: 1,
                    classification: { silver: 1000, gold: 5000, platinum: 10000 }
                } as any,
                theme: { colors: {} } as any
            };
        } catch (error) {
            console.error("Critical: Could not load data from Vercel backend.", error);
            // في حالة فشل الاتصال الكلي، نستخدم البيانات التجريبية لكي لا يتوقف التطبيق
            return {
                complaints: mockComplaints, customers: mockCustomers, users: mockUsers,
                products: mockProducts, branches: mockBranches, dailyInquiries: [],
                followUpTasks: [], dailyFeedbackTasks: [], activityLog: [],
                systemSettings: { companyName: 'الوضع الاحتياطي (خطأ اتصال)' } as any,
                theme: { colors: {} } as any
            };
        }
    },
    auth: {
        login: async (username, password) => {
            const res = await api.post('/v1/auth/login', { userName: username, password });
            if (res && res.token) {
                localStorage.setItem('authToken', res.token);
            }
            return res;
        },
        logout: () => {
            localStorage.removeItem('authToken');
            localStorage.removeItem('last_user');
        },
        getToken: () => localStorage.getItem('authToken'),
    },
    complaint: {
        create: (data) => api.post('/v1/complaint', data),
        update: (id, data) => api.put(`/v1/complaint/${id}`, data),
        delete: (id) => api.delete(`/v1/complaint/${id}`)
    },
    customer: {
        create: (data) => api.post('/v1/customers', data),
        update: (id, data) => api.put(`/v1/customers/${id}`, data),
        delete: (id) => api.delete(`/v1/customers/${id}`)
    },
    user: {
        create: (data) => api.post('/v1/users', data),
        update: (id, data) => api.put(`/v1/users/${id}`, data),
        delete: (id) => api.delete(`/v1/users/${id}`)
    },
    dailyInquiry: {
        create: (data) => api.post('/v1/daily-inquiries', data),
        update: (id, data) => api.put(`/v1/daily-inquiries/${id}`, data),
        delete: (id) => api.delete(`/v1/daily-inquiries/${id}`)
    },
    dailyFeedbackTask: {
        create: (data) => api.post('/v1/invoices', data),
        update: (id, data) => api.put(`/v1/invoices/${id}`, data),
        delete: (id) => api.delete(`/v1/invoices/${id}`)
    },
    // تفعيل باقي الخدمات بوعود فارغة لضمان عدم حدوث أخطاء في الواجهة
    product: { create: (d) => Promise.resolve(), update: (id, d) => Promise.resolve(), delete: (id) => Promise.resolve() },
    branch: { create: (d) => Promise.resolve(), update: (id, d) => Promise.resolve(), delete: (id) => Promise.resolve() },
    followUpTask: { create: (d) => Promise.resolve(), update: (id, d) => Promise.resolve(), delete: (id) => Promise.resolve() },
    activityLog: { create: (d) => Promise.resolve(), update: (id, d) => Promise.resolve(), delete: (id) => Promise.resolve() },
    settings: { update: (s) => api.post('/v1/settings', s) },
    onUpdate: () => () => {},
};

const root = ReactDOM.createRoot(document.getElementById('app')!);
root.render(
  React.createElement(React.StrictMode, null,
    React.createElement(App, null)
  )
);
