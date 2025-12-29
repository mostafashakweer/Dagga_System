# Backend Integration Documentation

## Authentication Endpoint

### Backend Route Structure
```javascript
app.use('/api/v1/auth', authRoute);
router.post('/login', login);
```

**Full Endpoint:** `/api/v1/auth/login`  
**Method:** `POST`

### Request Body Structure
الـ Frontend يرسل:
```json
{
  "userName": "string",
  "password": "string"
}
```

**ملاحظة:** الـ Backend يتوقع `userName` (بـ N كبيرة) وليس `username`

### Response Structure (Expected)
```json
{
  "token": "string",
  "user": {
    "id": "string",
    "name": "string",
    "userName": "string",
    "role": "string",
    "phone": "string",
    "email": "string"
  }
}
```

## Frontend Implementation

### API Configuration
- **Development:** يستخدم Vite proxy → `/api/v1/auth/login`
- **Production:** يستخدم URL مباشر → `https://dag-system-7xlv.vercel.app/api/v1/auth/login`

### Code Location
- **API Service:** `services/api.ts`
- **Login Handler:** `main.ts` (line 57-63)
- **Login Page:** `pages/LoginPage.tsx`

### Current Implementation
```typescript
// main.ts
auth: {
    login: async (username, password) => {
        const res = await api.post('/v1/auth/login', { 
            userName: username,  // ✓ متطابق مع Backend
            password 
        });
        if (res && res.token) {
            localStorage.setItem('authToken', res.token);
        }
        return res; // يجب أن يحتوي على { token, user }
    }
}
```

## Backend Model Structure

### User Model (Backend)
```javascript
{
  userName: String,      // required, unique
  password: String,     // required (hashed with bcrypt)
  role: String,         // enum: ['Staff', 'Moderator', 'TeamLeader', ...]
  phoneNumber: String,
  gender: String,       // enum: ['male', 'female']
  age: Number,
  address: String,
  points: Number,
  // ... other fields
}
```

### Frontend User Type
```typescript
// types.ts
export type User = {
  id: string;
  name: string;
  userName: string;  // ✓ متطابق
  password?: string;
  role: UserRole;
  phone?: string;
  email?: string;
  // ...
}
```

## Checklist للتأكد من التطابق

- [x] **Endpoint Path:** `/api/v1/auth/login` ✓
- [x] **Request Method:** `POST` ✓
- [x] **Request Body:** `{ userName, password }` ✓
- [x] **User Model Field:** `userName` (not `username`) ✓
- [x] **Response Structure:** `{ token, user }` ✓
- [x] **Token Storage:** `localStorage.setItem('authToken', token)` ✓
- [x] **Authorization Header:** `Bearer ${token}` ✓

## ملاحظات مهمة

1. **CORS:** تم إضافة Vite proxy لحل مشاكل CORS في التطوير
2. **Error Handling:** تم تحسين معالجة الأخطاء في `api.ts`
3. **Database Connection:** الـ Backend يجب أن يتأكد من اتصال MongoDB قبل معالجة الطلبات

## Backend Requirements

تأكد من أن الـ Backend يحتوي على:

1. **CORS Headers:**
```javascript
app.use(cors({
  origin: ['http://localhost:5173', 'https://your-production-domain.com'],
  credentials: true
}));
```

2. **MongoDB Connection Check:**
```javascript
// في login handler
if (mongoose.connection.readyState !== 1) {
  await mongoose.connect(process.env.MONGODB_URI);
}
```

3. **Password Comparison:**
```javascript
const isPasswordMatch = await bcrypt.compare(password, user.password);
```

4. **JWT Token Generation:**
```javascript
const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);
```

