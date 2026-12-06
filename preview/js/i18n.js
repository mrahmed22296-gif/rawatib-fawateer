'use strict';
/* Arabic / English UI strings */
const T={
ar:{
 appTitle:'أدوات محاسبة بالعربي: رواتب وفواتير',appSub:'كشف رواتب، قسائم راتب، فاتورة وعرض سعر PDF بالتفقيط. مجاني وبدون تسجيل، والبيانات تبقى في جهازك.',
 dash:'لوحة التحكم',emps:'الموظفون',payroll:'مسير الرواتب',reports:'التقارير',invs:'الفواتير',settingsTab:'الإعدادات والنسخ',
 dark:'ليلي',light:'نهاري',
 co:'اسم المنشأة',coEn:'اسم المنشأة بالإنجليزية',coPh:'مثال: مؤسسة النور',phone:'الهاتف',email:'البريد الإلكتروني',address:'العنوان',logo:'شعار المنشأة (اختياري)',dm:'أيام الشهر لحساب خصم الغياب',save:'حفظ',saved:'تم الحفظ',
 empCount:'عدد الموظفين',totBasic:'إجمالي الأساسي',totAllow:'إجمالي البدلات',totDed:'إجمالي الخصومات',totNet:'صافي الرواتب',bankFiles:'ملفات بنكية جاهزة',complete:'اكتمال بيانات الموظفين',lastOps:'آخر العمليات',noOps:'لا عمليات بعد',latestRun:'أحدث مسير',noRun:'لا يوجد مسير محفوظ بعد',
 addEmp:'+ إضافة موظف',editEmp:'تعديل موظف',empNo:'الرقم الوظيفي',nameAr:'الاسم بالعربية',nameEn:'الاسم بالإنجليزية',civilId:'الرقم المدني',jobTitle:'المسمى الوظيفي',dept:'القسم',hireDate:'تاريخ التعيين',basic:'الراتب الأساسي',housing:'بدل السكن',transport:'بدل المواصلات',otherAllow:'بدلات أخرى',iban:'IBAN',bank:'اسم البنك',status:'الحالة',active:'نشط',inactive:'موقوف',
 search:'بحث بالاسم أو الرقم الوظيفي أو المدني',filterDept:'كل الأقسام',filterStatus:'كل الحالات',edit:'تعديل',del:'حذف',confirmDelEmp:'حذف هذا الموظف؟',
 bulkEdit:'تعديل جماعي للمحدد',bulkField:'الحقل',bulkVal:'القيمة',bulkApply:'تطبيق',bulkDone:'تم التعديل الجماعي',
 impExcel:'استيراد Excel',expExcel:'تصدير Excel',tmplExcel:'تحميل نموذج Excel فارغ',impResult:'تم الاستيراد: {a} إضافة، {u} تحديث',impBad:'تعذر قراءة الملف، تأكد أنه ملف Excel بالتنسيق الصحيح',
 month:'الشهر',newRun:'إنشاء / فتح المسير',saveRun:'حفظ المسير',runSaved:'تم حفظ المسير',delRun:'حذف المسير',confirmDelRun:'حذف مسير هذا الشهر؟',runHist:'المسيرات السابقة',open:'فتح',noRuns:'لا مسيرات محفوظة',
 ot:'إضافي',bonus:'مكافآت',absDays:'أيام غياب',late:'خصم تأخير',otherDed:'خصومات أخرى',pct:'تأمينات %',absAmt:'خصم الغياب',insAmt:'التأمينات',gross:'الاستحقاقات',net:'الصافي',name:'الاسم',totals:'المجموع',
 slip:'قسيمة',allSlips:'كل القسائم PDF',sheetPdf:'كشف الرواتب PDF',wa:'واتساب',waMissing:'لا يوجد رقم واتساب لهذا الموظف',
 rFull:'كشف رواتب شامل',rDept:'كشف حسب القسم',rOne:'كشف موظف واحد',rTotals:'إجمالي الرواتب والبدلات والخصومات',rBank:'تقرير التحويلات البنكية',rMissing:'موظفون ببيانات بنكية ناقصة',rType:'نوع التقرير',rShow:'عرض',rPrint:'طباعة / PDF',rExcel:'Excel',pickEmp:'اختر الموظف',noData:'لا بيانات لعرضها',okData:'مكتمل',badData:'ناقص',
 settings:'بيانات المنشأة',backup:'نسخة احتياطية',restore:'استرجاع نسخة',restored:'تم الاسترجاع',badFile:'ملف غير صالح',audit:'سجل العمليات',clearAll:'مسح كل البيانات',confirmClear:'سيمسح كل الموظفين والمسيرات والإعدادات من هذا المتصفح. متأكد؟',lang:'English',
 invType:'النوع',invNo:'رقم المستند',invDate:'التاريخ',invVal:'صالح حتى (للعرض)',invSeller:'اسمك / اسم النشاط',invPhone:'هاتفك',invClient:'اسم العميل',invCPhone:'هاتف العميل (واتساب)',invLogo:'شعارك (اختياري)',
 invItems:'البنود',invDesc:'الوصف',invQty:'الكمية',invPrice:'السعر',invTotal:'الإجمالي',invDisc:'خصم (مبلغ)',invTax:'ضريبة % (اتركها ٠ إن لم تنطبق)',invNote:'شروط / ملاحظات',invPaid:'الحالة',unpaid:'غير مسدد',paid:'مسدد',partial:'مسدد جزئياً',
 addItem:'+ إضافة بند',printPdf:'طباعة / PDF',waShare:'مشاركة بالواتساب',newDoc:'مستند جديد (رقم تالي)',net2:'الصافي',inv:'فاتورة',quote:'عرض سعر',
 note1:'لحفظ PDF: اضغط الطباعة واختر "حفظ كـ PDF". خصم الغياب = الأساسي ÷ أيام الشهر × أيام الغياب. نسبة التأمينات تحطها أنت لكل موظف (الافتراضي ٠)، تأكد منها من الجهة الرسمية.',
 footer:'أداة مجانية لحساب الرواتب والفواتير. لا يتم إرسال بياناتك لأي خادم.',
 empNeeded:'أضف موظفاً واحداً على الأقل',errImg:'الصورة كبيرة، جرب شعاراً أصغر',
 secTitle:'تشفير البيانات المحفوظة',secOn:'التشفير مفعّل: بيانات الموظفين والرواتب محفوظة مشفرة في هذا المتصفح.',secOff:'التشفير غير مفعّل: البيانات تبقى في متصفحك فقط ولا تغادر جهازك، لكنها محفوظة بدون تشفير. فعّل كلمة السر لحمايتها.',secPass:'كلمة السر',secPass2:'تأكيد كلمة السر',secOld:'كلمة السر الحالية',secNew:'كلمة السر الجديدة',secEnable:'تفعيل التشفير',secDisable:'إيقاف التشفير',secChange:'تغيير كلمة السر',secWrong:'كلمة السر غير صحيحة',secShort:'كلمة السر قصيرة (٤ أحرف على الأقل)',secMismatch:'كلمتا السر غير متطابقتين',secNote:'تنبيه: لا نستطيع استرجاع كلمة السر. إن نسيتها لا يمكن فتح البيانات المشفرة.',secBackupPass:'كلمة سر النسخة الاحتياطية',unlock:'البيانات مشفرة',unlockNote:'أدخل كلمة السر لفتح بيانات الرواتب المحفوظة في هذا المتصفح.',eraseData:'مسح البيانات المشفرة',confirmErase:'سيمسح كل البيانات المشفرة نهائياً من هذا المتصفح. متأكد؟',open:'فتح'
},
en:{
 appTitle:'Arabic Accounting Tools: Payroll & Invoices',appSub:'Payroll sheet, payslips, invoice and quotation PDF with amount in words. Free, no signup, data stays on your device.',
 dash:'Dashboard',emps:'Employees',payroll:'Payroll Run',reports:'Reports',invs:'Invoices',settingsTab:'Settings & Backup',
 dark:'Dark',light:'Light',
 co:'Company name',coEn:'Company name (EN)',coPh:'e.g. Al Noor Est.',phone:'Phone',email:'Email',address:'Address',logo:'Company logo (optional)',dm:'Days in month for absence deduction',save:'Save',saved:'Saved',
 empCount:'Employees',totBasic:'Total basic',totAllow:'Total allowances',totDed:'Total deductions',totNet:'Net payroll',bankFiles:'Bank files ready',complete:'Employee data completeness',lastOps:'Recent activity',noOps:'No activity yet',latestRun:'Latest run',noRun:'No saved run yet',
 addEmp:'+ Add employee',editEmp:'Edit employee',empNo:'Emp. no.',nameAr:'Name (Arabic)',nameEn:'Name (English)',civilId:'Civil ID',jobTitle:'Job title',dept:'Department',hireDate:'Hire date',basic:'Basic salary',housing:'Housing allow.',transport:'Transport allow.',otherAllow:'Other allow.',iban:'IBAN',bank:'Bank name',status:'Status',active:'Active',inactive:'Inactive',
 search:'Search by name, emp. no. or civil ID',filterDept:'All departments',filterStatus:'All statuses',edit:'Edit',del:'Delete',confirmDelEmp:'Delete this employee?',
 bulkEdit:'Bulk edit selected',bulkField:'Field',bulkVal:'Value',bulkApply:'Apply',bulkDone:'Bulk edit applied',
 impExcel:'Import Excel',expExcel:'Export Excel',tmplExcel:'Download blank Excel template',impResult:'Import done: {a} added, {u} updated',impBad:'Could not read the file, make sure it is a valid Excel file',
 month:'Month',newRun:'Create / open run',saveRun:'Save run',runSaved:'Run saved',delRun:'Delete run',confirmDelRun:'Delete this month\'s run?',runHist:'Previous runs',open:'Open',noRuns:'No saved runs',
 ot:'Overtime',bonus:'Bonus',absDays:'Absence days',late:'Late deduction',otherDed:'Other deductions',pct:'Insurance %',absAmt:'Absence ded.',insAmt:'Insurance',gross:'Earnings',net:'Net',name:'Name',totals:'Total',
 slip:'Payslip',allSlips:'All payslips PDF',sheetPdf:'Payroll sheet PDF',wa:'WhatsApp',waMissing:'No WhatsApp number for this employee',
 rFull:'Full payroll sheet',rDept:'Payroll by department',rOne:'Single employee',rTotals:'Totals (salaries, allowances, deductions)',rBank:'Bank transfers report',rMissing:'Employees with missing bank data',rType:'Report type',rShow:'Show',rPrint:'Print / PDF',rExcel:'Excel',pickEmp:'Pick employee',noData:'Nothing to show',okData:'Complete',badData:'Missing',
 settings:'Company info',backup:'Backup',restore:'Restore backup',restored:'Restored',badFile:'Invalid file',audit:'Activity log',clearAll:'Erase all data',confirmClear:'This erases all employees, runs and settings from this browser. Sure?',lang:'العربية',
 invType:'Type',invNo:'Document no.',invDate:'Date',invVal:'Valid until (quote)',invSeller:'Your name / business',invPhone:'Your phone',invClient:'Client name',invCPhone:'Client phone (WhatsApp)',invLogo:'Your logo (optional)',
 invItems:'Items',invDesc:'Description',invQty:'Qty',invPrice:'Price',invTotal:'Total',invDisc:'Discount (amount)',invTax:'Tax % (leave 0 if not applicable)',invNote:'Terms / notes',invPaid:'Status',unpaid:'Unpaid',paid:'Paid',partial:'Partially paid',
 addItem:'+ Add item',printPdf:'Print / PDF',waShare:'Share via WhatsApp',newDoc:'New document (next no.)',net2:'Net',inv:'Invoice',quote:'Quotation',
 note1:'To save a PDF: print and choose "Save as PDF". Absence deduction = basic ÷ days in month × absence days. Insurance % is set by you per employee (default 0), confirm it with the official authority.',
 footer:'Free payroll and invoicing tool. Your data is never sent to any server.',
 empNeeded:'Add at least one employee',errImg:'Image too large, try a smaller logo',
 secTitle:'Stored data encryption',secOn:'Encryption on: employee and payroll data is stored encrypted in this browser.',secOff:'Encryption off: data never leaves your device, but it is stored unencrypted. Set a passphrase to protect it.',secPass:'Passphrase',secPass2:'Confirm passphrase',secOld:'Current passphrase',secNew:'New passphrase',secEnable:'Enable encryption',secDisable:'Disable encryption',secChange:'Change passphrase',secWrong:'Wrong passphrase',secShort:'Passphrase too short (4+ chars)',secMismatch:'Passphrases do not match',secNote:'Note: the passphrase cannot be recovered. If you forget it, the encrypted data cannot be opened.',secBackupPass:'Backup passphrase',unlock:'Data is encrypted',unlockNote:'Enter the passphrase to open the payroll data stored in this browser.',eraseData:'Erase encrypted data',confirmErase:'This permanently erases all encrypted data in this browser. Sure?',open:'Open'
}};
function lang(){return localStorage.getItem('rawatib_lang')||'ar'}
function t(k){return (T[lang()]&&T[lang()][k])||T.ar[k]||k}
function setLang(l){localStorage.setItem('rawatib_lang',l);document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr'}
