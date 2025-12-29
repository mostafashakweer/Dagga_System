# حل مشكلة Git Push - Permission Denied (403)

## المشكلة:
```
remote: Permission to mostafashakweer/Dagga_System.git denied to Abdelrahman2064.
fatal: unable to access 'https://github.com/mostafashakweer/Dagga_System.git/': The requested URL returned error: 403
```

**السبب:** الـ credentials المحفوظة في Windows هي لـ `Abdelrahman2064` وليس `mostafashakweer`

## الحلول:

### الحل 1: استخدام Personal Access Token (الأفضل)

1. **إنشاء Personal Access Token:**
   - اذهب إلى: https://github.com/settings/tokens
   - اضغط على "Generate new token (classic)"
   - اختر الصلاحيات: `repo` (Full control of private repositories)
   - انسخ الـ Token

2. **حذف الـ credentials القديمة:**
   ```powershell
   # فتح Windows Credential Manager
   cmdkey /list
   
   # حذف الـ credentials القديمة
   cmdkey /delete:git:https://github.com
   ```

3. **عند الـ push، استخدم Token كـ password:**
   ```powershell
   git push -u origin main
   # Username: mostafashakweer
   # Password: [الصق الـ Token هنا]
   ```

### الحل 2: استخدام SSH (الأكثر أماناً)

1. **إنشاء SSH Key:**
   ```powershell
   ssh-keygen -t ed25519 -C "mostafashakweer37@gmil.com"
   # اضغط Enter للقيم الافتراضية
   ```

2. **إضافة SSH Key إلى GitHub:**
   ```powershell
   # عرض الـ public key
   cat ~/.ssh/id_ed25519.pub
   # انسخ المحتوى
   ```
   - اذهب إلى: https://github.com/settings/keys
   - اضغط "New SSH key"
   - الصق الـ key

3. **تغيير Remote URL:**
   ```powershell
   git remote set-url origin git@github.com:mostafashakweer/Dagga_System.git
   git push -u origin main
   ```

### الحل 3: تحديث الـ credentials مباشرة

1. **حذف الـ remote وإعادة إضافته:**
   ```powershell
   git remote remove origin
   git remote add origin https://mostafashakweer@github.com/mostafashakweer/Dagga_System.git
   git push -u origin main
   ```

2. **عند الطلب، أدخل:**
   - Username: `mostafashakweer`
   - Password: [Personal Access Token]

### الحل 4: استخدام Git Credential Manager

```powershell
# تفعيل Git Credential Manager
git config --global credential.helper manager-core

# حذف الـ credentials القديمة
git credential-manager-core erase
# ثم أدخل: https://github.com

# إعادة المحاولة
git push -u origin main
```

## التحقق من الإعدادات:

```powershell
# التحقق من الـ remote
git remote -v

# التحقق من الـ user config
git config user.name
git config user.email

# يجب أن يكون:
# user.name=Mostafa_Shakweer
# user.email=mostafashakweer37@gmil.com
```

## ملاحظات مهمة:

1. **Personal Access Token** أفضل من كلمة المرور العادية
2. **SSH** أكثر أماناً ولا يحتاج إدخال credentials في كل مرة
3. تأكد من أن الـ repository موجود وأن لديك صلاحيات push إليه
4. إذا كان الـ repository private، تأكد من أن الـ Token لديه صلاحية `repo`

## الأوامر السريعة:

```powershell
# حذف credentials القديمة
cmdkey /delete:git:https://github.com

# تغيير remote URL
git remote set-url origin https://mostafashakweer@github.com/mostafashakweer/Dagga_System.git

# Push
git push -u origin main
```

