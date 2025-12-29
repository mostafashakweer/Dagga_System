# سكريبت لحل مشكلة Git Push - Permission Denied
# استخدم هذا السكريبت لحذف الـ credentials القديمة وإعادة الإعداد

Write-Host "=== حل مشكلة Git Push ===" -ForegroundColor Cyan
Write-Host ""

# 1. التحقق من الـ remote الحالي
Write-Host "1. التحقق من الـ remote..." -ForegroundColor Yellow
git remote -v
Write-Host ""

# 2. حذف الـ credentials القديمة
Write-Host "2. حذف الـ credentials القديمة..." -ForegroundColor Yellow
try {
    cmdkey /delete:git:https://github.com 2>$null
    Write-Host "✓ تم حذف الـ credentials القديمة" -ForegroundColor Green
} catch {
    Write-Host "⚠ لم يتم العثور على credentials محفوظة" -ForegroundColor Yellow
}
Write-Host ""

# 3. تحديث الـ remote URL ليشمل username
Write-Host "3. تحديث الـ remote URL..." -ForegroundColor Yellow
git remote set-url origin https://mostafashakweer@github.com/mostafashakweer/Dagga_System.git
Write-Host "✓ تم تحديث الـ remote URL" -ForegroundColor Green
Write-Host ""

# 4. التحقق من الإعدادات
Write-Host "4. التحقق من إعدادات Git..." -ForegroundColor Yellow
Write-Host "User Name: $(git config user.name)"
Write-Host "User Email: $(git config user.email)"
Write-Host ""

# 5. تعليمات للخطوة التالية
Write-Host "=== الخطوات التالية ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. أنشئ Personal Access Token من:" -ForegroundColor Yellow
Write-Host "   https://github.com/settings/tokens" -ForegroundColor White
Write-Host ""
Write-Host "2. اختر الصلاحيات: repo (Full control)" -ForegroundColor Yellow
Write-Host ""
Write-Host "3. عند الـ push، استخدم:" -ForegroundColor Yellow
Write-Host "   Username: mostafashakweer" -ForegroundColor White
Write-Host "   Password: [الصق الـ Token هنا]" -ForegroundColor White
Write-Host ""
Write-Host "4. نفذ الأمر:" -ForegroundColor Yellow
Write-Host "   git push -u origin main" -ForegroundColor White
Write-Host ""

