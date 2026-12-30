(() => {
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=p=>p+"_"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Riyadh",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const addDays=(d,n)=>{const x=new Date(d||today());x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const daysUntil=d=>d?Math.ceil((new Date(d)-new Date(today()))/86400000):9999;
const fmtMoney=v=>Number(v||0).toLocaleString("ar-SA-u-nu-latn",{minimumFractionDigits:2,maximumFractionDigits:2})+" ر.س";
const fmtDate=d=>d?new Date(d+"T00:00:00").toLocaleDateString("ar-SA-u-ca-gregory-nu-latn",{year:"numeric",month:"short",day:"numeric"}):"—";
const F=(key,label,type="text",options)=>({key,label,type,options});
const statusOpts=["نشط","قيد الإجراء","مكتمل","منتهي","موقوف","مرفوض","معتمد","مسودة"];
const MODULES={
 dashboard:{title:"لوحة المعلومات",icon:"🏠",group:"الرئيسية"},
 my_account:{title:"حسابي كموظف",icon:"🧑‍💼",group:"الخدمات الذاتية"},
 mailbox:{title:"البريد الداخلي",icon:"✉️",group:"الخدمات الذاتية",fields:[F("sender_employee_id","المرسل (موظف)"),F("sender_name","اسم المرسل"),F("recipient_type","نوع المستلم","select",["employee","department","all","hr"]),F("employee_id","الموظف المستلم","employee"),F("department","القسم"),F("subject","الموضوع"),F("body","نص الرسالة","textarea"),F("attachment_name","اسم المرفق"),F("attachment_url","رابط المرفق"),F("parent_id","رد على"),F("read_by","قُرئ بواسطة"),F("status","الحالة","select",["جديدة","مقروءة","مؤرشفة"]),F("created_at","الوقت")]},
 employee_requests:{title:"طلبات الموظفين",icon:"📨",group:"الخدمات الذاتية",fields:[F("employee_id","الموظف","employee"),F("request_type","نوع الطلب","select",["إجازة","مستند","تعديل بيانات","راتب","عهدة","حضور","أخرى"]),F("title","العنوان"),F("details","التفاصيل","textarea"),F("attachment_url","رابط مرفق"),F("response","رد الإدارة","textarea"),F("status","الحالة","select",["جديد","قيد الإجراء","معتمد","مرفوض","مكتمل"]),F("created_at","الوقت")]},
 employee_movements:{title:"حركات الموظف",icon:"🧭",group:"الخدمات الذاتية",fields:[F("employee_id","الموظف","employee"),F("movement_type","نوع الحركة","select",["إجازة","جزاء","نقل","ترقية","تغيير راتب","تجديد عقد","حضور","عهدة","رسالة","طلب","اعتماد","أخرى"]),F("movement_date","التاريخ","date"),F("title","العنوان"),F("from_value","من"),F("to_value","إلى"),F("details","التفاصيل","textarea"),F("approved_by","اعتمد بواسطة"),F("status","الحالة","select",["معتمد","قيد الإجراء","مرفوض","مكتمل","مسودة"])]},
 custody:{title:"العهد والأصول",icon:"🎒",group:"الخدمات الذاتية",fields:[F("employee_id","الموظف المستلم","employee"),F("asset_name","اسم العهدة"),F("category","الفئة","select",["لابتوب","جوال","سيارة","مفاتيح","بطاقة","زي","أدوات","أخرى"]),F("serial_no","الرقم التسلسلي"),F("value","القيمة","money"),F("condition","الحالة عند التسليم","select",["جديدة","جيدة","مستعملة","تحتاج صيانة","تالفة"]),F("issued_at","تاريخ التسليم","date"),F("return_due","موعد الإرجاع","date"),F("returned_at","تاريخ الإرجاع الفعلي","date"),F("photo_url","رابط الصورة"),F("acknowledgment","إقرار الاستلام","select",["بانتظار الإقرار","أقر بالاستلام","أقر بالإرجاع"]),F("acknowledged_at","وقت الإقرار"),F("notes","ملاحظات","textarea"),F("status","الحالة","select",["مع الموظف","تم إرجاعها","صيانة","مفقودة","تالفة"])]},
 employees:{title:"ملفات العاملين",icon:"👥",group:"العاملون",fields:[F("employee_no","الرقم الوظيفي"),F("name_ar","الاسم بالعربية"),F("name_en","الاسم بالإنجليزية"),F("nationality","الجنسية"),F("is_saudi","سعودي؟","select",["نعم","لا"]),F("gender","الجنس","select",["ذكر","أنثى"]),F("birth_date","تاريخ الميلاد","date"),F("national_id","الهوية / الإقامة"),F("passport_no","رقم الجواز"),F("mobile","الجوال"),F("email","البريد","email"),F("branch","الفرع"),F("department","الإدارة / القسم"),F("job","المسمى الوظيفي"),F("manager","المدير المباشر"),F("hire_date","تاريخ التعيين","date"),F("employment_status","حالة العمل","select",["نشط","إجازة","موقوف","منتهية خدمته"]),F("basic_salary","الراتب الأساسي","money"),F("housing","بدل السكن","money"),F("transport","بدل النقل","money"),F("other_allowances","بدلات أخرى","money"),F("iban_last4","آخر 4 من الآيبان"),F("device_user_id","رقم الموظف على جهاز البصمة"),F("notes","ملاحظات","textarea")]},
 dependents:{title:"المعالون",icon:"👨‍👩‍👧",group:"العاملون",fields:[F("employee_id","العامل","employee"),F("name","الاسم"),F("relation","صلة القرابة","select",["زوجة","زوج","ابن","ابنة","أب","أم","أخرى"]),F("birth_date","تاريخ الميلاد","date"),F("id_no","الهوية / الإقامة"),F("medical_eligible","مستحق طبيًا","select",["نعم","لا"]),F("status","الحالة","select",statusOpts)]},
 contracts:{title:"العقود وقوى",icon:"📝",group:"العاملون",fields:[F("employee_id","العامل","employee"),F("contract_type","نوع العقد","select",["محدد المدة","غير محدد المدة","دوام جزئي","موسمي","تدريب"]),F("start_date","بداية العقد","date"),F("end_date","نهاية العقد","date"),F("probation_days","أيام التجربة","number"),F("basic_salary","الأساسي","money"),F("housing","السكن","money"),F("transport","النقل","money"),F("work_hours","ساعات العمل"),F("qiwa_contract_no","رقم عقد قوى"),F("qiwa_status","حالة توثيق قوى","select",["موثق","بانتظار العامل","غير موثق","منتهي"]),F("status","الحالة","select",statusOpts)]},
 iqamas:{title:"الإقامات",icon:"🪪",group:"الوثائق الحكومية",fields:[F("employee_id","العامل","employee"),F("iqama_no","رقم الإقامة"),F("profession","المهنة"),F("issue_date","الإصدار","date"),F("expiry_date","الانتهاء","date"),F("sponsor","الكفيل / المنشأة"),F("status","الحالة","select",statusOpts)]},
 work_permits:{title:"رخص العمل",icon:"🧾",group:"الوثائق الحكومية",fields:[F("employee_id","العامل","employee"),F("permit_no","رقم الرخصة"),F("issue_date","الإصدار","date"),F("expiry_date","الانتهاء","date"),F("fee","الرسوم","money"),F("financial_compensation","المقابل المالي","money"),F("exemption","الإعفاء / الملاحظة"),F("status","الحالة","select",statusOpts)]},
 passports:{title:"الجوازات والتأشيرات",icon:"🛂",group:"الوثائق الحكومية",fields:[F("employee_id","العامل","employee"),F("passport_no","رقم الجواز"),F("country","الدولة"),F("issue_date","الإصدار","date"),F("expiry_date","الانتهاء","date"),F("visa_type","نوع التأشيرة"),F("visa_no","رقم التأشيرة"),F("exit_return_deadline","آخر موعد عودة","date"),F("status","الحالة","select",statusOpts)]},
 gov_tasks:{title:"المهام الحكومية",icon:"🏛",group:"الوثائق الحكومية",fields:[F("employee_id","العامل","employee"),F("task_type","المهمة","select",["تجديد إقامة","إصدار إقامة","رخصة عمل","نقل كفالة","تغيير مهنة","خروج وعودة","خروج نهائي","توثيق عقد","أخرى"]),F("platform","المنصة","select",["قوى","مقيم","أبشر أعمال","التأمينات","مدد","أخرى"]),F("due_date","الاستحقاق","date"),F("assignee","المسؤول"),F("cost_estimate","التكلفة المتوقعة","money"),F("actual_cost","التكلفة الفعلية","money"),F("reference_no","رقم المرجع"),F("status","الحالة","select",statusOpts),F("notes","ملاحظات","textarea")]},
 gosi:{title:"التأمينات الاجتماعية GOSI",icon:"🛡",group:"التأمينات",fields:[F("employee_id","العامل","employee"),F("gosi_no","رقم التأمينات"),F("registration_date","تاريخ التسجيل","date"),F("system_type","النظام","select",["سعودي - معاشات وساند","سعودي - نظام جديد","غير سعودي - أخطار مهنية"]),F("contribution_wage","أجر الاشتراك","money"),F("employee_share","حصة العامل","money"),F("employer_share","حصة المنشأة","money"),F("period","الفترة"),F("status","الحالة","select",statusOpts)]},
 medical:{title:"التأمين الطبي",icon:"🏥",group:"التأمينات",fields:[F("employee_id","العامل","employee"),F("insurer","شركة التأمين"),F("policy_no","رقم الوثيقة"),F("class_name","الفئة"),F("network","الشبكة"),F("member_no","رقم العضو"),F("start_date","البداية","date"),F("end_date","النهاية","date"),F("premium","القسط","money"),F("dependents_count","عدد المعالين","number"),F("status","الحالة","select",statusOpts)]},
 attendance:{title:"الحضور والانصراف",icon:"⏰",group:"الوقت والإجازات",fields:[F("employee_id","العامل","employee"),F("date","التاريخ","date"),F("check_in","الحضور","time"),F("check_out","الانصراف","time"),F("late_minutes","تأخير بالدقائق","number"),F("overtime_minutes","إضافي بالدقائق","number"),F("absence_type","الغياب","select",["لا يوجد","بعذر","بدون عذر","إجازة"]),F("source","المصدر","select",["بصمة","يدوي","جوال","استيراد"]),F("status","الحالة","select",statusOpts)]},
 leaves:{title:"الإجازات",icon:"🌴",group:"الوقت والإجازات",fields:[F("employee_id","العامل","employee"),F("leave_type","النوع","select",["سنوية","مرضية","زواج","وفاة","أمومة","أبوة","حج","بدون أجر","أخرى"]),F("start_date","من","date"),F("end_date","إلى","date"),F("days","الأيام","number"),F("balance_before","الرصيد قبل","number"),F("paid_ratio","نسبة الأجر %","number"),F("manager_status","اعتماد المدير","select",["معتمد","قيد الإجراء","مرفوض"]),F("hr_status","اعتماد شؤون العاملين","select",["معتمد","قيد الإجراء","مرفوض"]),F("reason","السبب","textarea"),F("status","الحالة","select",statusOpts)]},
 overtime:{title:"العمل الإضافي",icon:"➕",group:"الوقت والإجازات",fields:[F("employee_id","العامل","employee"),F("date","التاريخ","date"),F("hours","الساعات","number"),F("rate_multiplier","معامل الأجر","number"),F("amount","المبلغ","money"),F("approved_by","اعتمد بواسطة"),F("status","الحالة","select",statusOpts)]},
 payroll:{title:"الرواتب وحماية الأجور",icon:"💰",group:"الرواتب",fields:[F("period","الشهر"),F("employee_id","العامل","employee"),F("basic","الأساسي","money"),F("housing","السكن","money"),F("transport","النقل","money"),F("other_allowances","بدلات","money"),F("overtime_amount","إضافي","money"),F("bonus","مكافأة","money"),F("absence_deduction","خصم غياب","money"),F("gosi_employee","تأمينات العامل","money"),F("loan_deduction","خصم سلفة","money"),F("other_deductions","خصومات أخرى","money"),F("gross","الإجمالي","money"),F("net","الصافي","money"),F("iban_last4","آخر 4 آيبان"),F("wps_status","حالة مدد/WPS","select",["مسودة","جاهز للرفع","تم الرفع","مطابق","يوجد ملاحظة"]),F("status","الحالة","select",statusOpts)]},
 loans:{title:"السلف والقروض",icon:"💳",group:"الرواتب",fields:[F("employee_id","العامل","employee"),F("principal","المبلغ","money"),F("installment","القسط الشهري","money"),F("start_period","بداية الخصم"),F("balance","المتبقي","money"),F("approved_by","اعتمد بواسطة"),F("status","الحالة","select",statusOpts)]},
 eosb:{title:"نهاية الخدمة",icon:"🧮",group:"الرواتب",fields:[F("employee_id","العامل","employee"),F("termination_type","سبب الانتهاء","select",["استقالة","انتهاء عقد","فسخ من المنشأة","تقاعد","وفاة","عجز","أخرى"]),F("last_working_day","آخر يوم عمل","date"),F("service_years","سنوات الخدمة","number"),F("last_wage","آخر أجر","money"),F("eosb_amount","مكافأة نهاية الخدمة","money"),F("leave_balance_amount","بدل إجازات","money"),F("other_dues","مستحقات أخرى","money"),F("deductions","خصومات","money"),F("net_amount","الصافي","money"),F("paid_at","تاريخ الصرف","date"),F("status","الحالة","select",statusOpts)]},
 discipline:{title:"الانضباط والجزاءات",icon:"⚖",group:"الأداء",fields:[F("employee_id","العامل","employee"),F("violation_date","تاريخ المخالفة","date"),F("violation_type","المخالفة"),F("description","الوصف","textarea"),F("investigation","التحقيق","textarea"),F("employee_defense","دفاع العامل","textarea"),F("penalty","الجزاء","select",["تنبيه","إنذار كتابي","خصم","حرمان علاوة","إيقاف","فصل وفق النظام","لا جزاء"]),F("deduction_amount","مبلغ الخصم","money"),F("approved_by","اعتمد بواسطة"),F("status","الحالة","select",statusOpts)]},
 evaluations:{title:"التقييم والتدريب",icon:"⭐",group:"الأداء",fields:[F("employee_id","العامل","employee"),F("period","الفترة"),F("evaluator","المقيّم"),F("score","الدرجة من 100","number"),F("goals","الأهداف والنتائج","textarea"),F("course","دورة تدريبية"),F("certificate_expiry","انتهاء الشهادة","date"),F("comments","ملاحظات","textarea"),F("status","الحالة","select",statusOpts)]},
 nitaqat:{title:"نطاقات والسعودة",icon:"🇸🇦",group:"الامتثال",fields:[F("period","الفترة"),F("activity","النشاط"),F("total_employees","إجمالي العاملين","number"),F("saudi_employees","السعوديون","number"),F("saudization_rate","نسبة السعودة %","number"),F("band","النطاق","select",["بلاتيني","أخضر مرتفع","أخضر متوسط","أخضر منخفض","أصفر","أحمر"]),F("target_rate","المستهدف %","number"),F("notes","ملاحظات","textarea"),F("status","الحالة","select",statusOpts)]},
 documents:{title:"المستندات",icon:"📁",group:"الامتثال",fields:[F("employee_id","العامل","employee"),F("doc_type","النوع","select",["هوية","إقامة","جواز","عقد","شهادة","تأمين طبي","رخصة","أخرى"]),F("title","العنوان"),F("drive_url","رابط Drive الخاص"),F("issue_date","الإصدار","date"),F("expiry_date","الانتهاء","date"),F("visibility","الظهور","select",["شؤون العاملين","المدير","العامل","الكل"]),F("status","الحالة","select",statusOpts)]},
 alerts:{title:"التنبيهات",icon:"🔔",group:"الامتثال",fields:[F("employee_id","العامل","employee"),F("alert_type","النوع"),F("title","العنوان"),F("due_date","الاستحقاق","date"),F("severity","الأهمية","select",["حرج","عالي","متوسط","منخفض"]),F("assignee","المسؤول"),F("status","الحالة","select",["نشط","قيد الإجراء","مكتمل","موقوف"])]},
 whatsapp:{title:"خدمات واتساب",icon:"💬",group:"الخدمات",fields:[F("employee_id","العامل","employee"),F("template","القالب"),F("recipient_name","المستلم"),F("mobile","رقم الجوال"),F("message","الرسالة","textarea"),F("status","الحالة","select",["أُرسل يدويًا","تم النسخ","مسودة"]),F("sent_by","بواسطة"),F("created_at","الوقت")]},
 reports:{title:"التقارير والحاسبات",icon:"📊",group:"الإدارة"},
 users:{title:"مديرو النظام والصلاحيات",icon:"🔐",group:"إدارة النظام",fields:[F("username","اسم المستخدم"),F("display_name","الاسم"),F("role","الدور","select",["admin","hr","payroll","manager","viewer","employee"]),F("employee_id","الموظف المرتبط بالحساب","employee"),F("branch_scope","نطاق الفرع"),F("department_scope","نطاق القسم"),F("permissions","الصلاحيات التفصيلية"),F("last_login_at","آخر دخول"),F("status","الحالة","select",["نشط","موقوف"])]},
 audit:{title:"سجل التدقيق",icon:"🧾",group:"الإدارة",fields:[F("created_at","الوقت"),F("username","المستخدم"),F("action","الإجراء"),F("entity","القسم"),F("entity_id","المعرف"),F("details","التفاصيل","textarea")]},
 settings:{title:"الإعدادات والقواعد",icon:"⚙",group:"الإدارة",fields:[F("key","المفتاح"),F("value","القيمة"),F("effective_from","ساري من","date"),F("description","الوصف","textarea")]},
 about:{title:"عن النظام",icon:"ℹ️",group:"الإدارة"}
};
const ROLE_MODULES={
 admin:Object.keys(MODULES),
 hr:["dashboard","employees","dependents","contracts","iqamas","work_permits","passports","gov_tasks","gosi","medical","attendance","leaves","overtime","eosb","discipline","evaluations","nitaqat","documents","alerts","whatsapp","reports","audit","about","my_account","mailbox","employee_requests","custody","employee_movements"],
 payroll:["dashboard","employees","gosi","attendance","leaves","overtime","payroll","loans","eosb","alerts","whatsapp","reports","about","my_account","mailbox","employee_requests","custody","employee_movements"],
 manager:["dashboard","employees","attendance","leaves","overtime","discipline","evaluations","documents","alerts","whatsapp","reports","about","my_account","mailbox","employee_requests","custody","employee_movements"],
 viewer:["dashboard","employees","alerts","reports","nitaqat","about"],
 employee:["dashboard","my_account","mailbox","employee_requests","custody","employee_movements","employee_movements","contracts","iqamas","medical","attendance","leaves","payroll","documents","alerts","about"]
};
const READ_ONLY_ROLES=["viewer"];
const ROLE_LABELS={admin:"مدير نظام",hr:"شؤون عاملين",payroll:"رواتب",manager:"مدير قسم",viewer:"مشاهد",employee:"موظف"};
const PERM_MODULES=Object.keys(MODULES).filter(k=>!["dashboard","about"].includes(k));
function parsePerms(v){if(!v)return null;if(typeof v==="object")return v;try{const o=JSON.parse(v);return o&&typeof o==="object"?o:null}catch(e){return null}}
function defaultPerms(role){const o={};(ROLE_MODULES[role]||[]).forEach(m=>{if(m!=="dashboard"&&m!=="about")o[m]=(role==="viewer"||role==="employee"||m==="audit")?"view":"edit"});return o}
function userPerms(u=state.user){if(!u)return{};if(u.role==="admin"){const o={};PERM_MODULES.forEach(m=>o[m]="edit");return o}return parsePerms(u.permissions)||defaultPerms(u.role)}
let state={user:null,module:"dashboard",data:{},search:"",statusFilter:"",token:localStorage.getItem("hr_token")||sessionStorage.getItem("hr_token")||"",demoBrowse:false};
const DEMO_OPEN_MODULES=["dashboard","employees","alerts","reports","about","my_account","mailbox","employee_requests","custody","employee_movements"];
const apiMode=()=>Boolean(window.HR_CONFIG?.API_URL);const demoMode=()=>!apiMode()&&window.HR_CONFIG?.DEMO_MODE===true;
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.remove("hidden");setTimeout(()=>t.classList.add("hidden"),3600)}
function empName(id){const e=(state.data.employees||[]).find(x=>x.id===id);return e?e.name_ar:"—"}
function canEdit(m){if(!state.user||state.demoBrowse)return false;if(state.user.role==="employee")return false;if(state.user.role==="admin")return true;if(m==="users"||m==="audit"||m==="settings")return false;if(m)return userPerms()[m]==="edit";return Object.values(userPerms()).includes("edit")}
function canModule(m){if(!state.user)return false;if(state.demoBrowse)return DEMO_OPEN_MODULES.includes(m);if(m==="dashboard"||m==="about")return true;if(m==="users")return state.user.role==="admin";if(state.user.role==="admin")return true;return Boolean(userPerms()[m])}

/* ===== هوية الشركة القابلة للتخصيص (النسخة المفتوحة) =====
   ترتيب الأولوية: إعدادات الخادم (جدول settings) ← حفظ المتصفح المحلي
   ← قيم js/config.js الافتراضية العامة. رقم واتساب الإرسال يبقى مرتبطًا
   بمفتاح whatsapp_sender_number الحالي حتى لا تتغير بوابة خدمات واتساب. */
const IDENTITY_STORAGE_KEY="hr_identity_v1";
const IDENTITY_SETTING_KEYS={name:"company_name",slogan:"company_slogan",logo:"company_logo_url",phone:"company_phone",mobile:"company_mobile",whatsapp:"whatsapp_sender_number",address:"company_address",email:"company_email",cr:"company_cr",tax_no:"company_tax_no",website:"company_website"};
const GENERIC_LOGO="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="44" fill="#4b2a17"/><circle cx="92" cy="96" r="30" fill="#f0c13a"/><circle cx="152" cy="96" r="30" fill="#e5862f"/><path d="M42 196c12-34 38-50 68-50s56 16 68 50z" fill="#fff7e8"/><rect x="34" y="196" width="172" height="10" rx="5" fill="#f0c13a"/></svg>');
function configIdentity(){const c=window.HR_CONFIG||{};return{name:c.COMPANY_NAME||"فاتن للحلول البرمجية",slogan:c.COMPANY_SLOGAN||"إدارة: المهندسة فاتن السعيد البيلي",logo:c.COMPANY_LOGO_URL||"assets/faten-software-logo.svg",phone:c.COMPANY_PHONE||"",mobile:c.COMPANY_MOBILE||"",whatsapp:c.COMPANY_WHATSAPP||"",address:c.COMPANY_ADDRESS||"",email:c.COMPANY_EMAIL||"",cr:c.COMPANY_CR||"",tax_no:c.COMPANY_TAX_NO||"",website:c.COMPANY_WEBSITE||""}}
function localIdentity(){try{const o=JSON.parse(localStorage.getItem(IDENTITY_STORAGE_KEY)||"null");return o&&typeof o==="object"?o:{}}catch(e){return{}}}
function settingsIdentity(){const o={},rows=state.data?.settings||[];Object.entries(IDENTITY_SETTING_KEYS).forEach(([field,key])=>{const row=rows.find(x=>x.key===key);if(row&&String(row.value??"")!=="")o[field]=String(row.value)});return o}
function currentIdentity(){const id={...configIdentity(),...localIdentity(),...settingsIdentity()};if(!id.name||id.name==="اسم الشركة")id.name="فاتن للحلول البرمجية";if(!id.slogan||id.slogan==="شعار الشركة")id.slogan="إدارة: المهندسة فاتن السعيد البيلي";if(!id.logo||id.logo===GENERIC_LOGO)id.logo="assets/faten-software-logo.svg";return id}
function companyName(){return currentIdentity().name||"فاتن للحلول البرمجية"}
function identityContactText(id=currentIdentity()){const parts=[];if(id.phone)parts.push("الهاتف الثابت: "+id.phone);if(id.mobile)parts.push("الجوال: "+id.mobile);if(id.whatsapp)parts.push("واتساب: "+id.whatsapp);if(id.email)parts.push("البريد: "+id.email);if(id.website)parts.push(id.website);return parts.join(" · ")}
function identityLegalText(id=currentIdentity()){const parts=[];if(id.cr)parts.push("السجل التجاري: "+id.cr);if(id.tax_no)parts.push("الرقم الضريبي: "+id.tax_no);return parts.join(" · ")}
function applyIdentity(){
 const id=currentIdentity(),name=id.name||"فاتن للحلول البرمجية",slogan=id.slogan||"",contact=identityContactText(id);
 $$("[data-company-name]").forEach(el=>el.textContent=name);
 $$("[data-company-slogan]").forEach(el=>{el.textContent=slogan;el.hidden=!slogan});
 $$("[data-company-contact]").forEach(el=>{el.textContent=contact;el.hidden=!contact});
 $$("[data-company-address]").forEach(el=>{el.textContent=id.address?"العنوان: "+id.address:"";el.hidden=!id.address});
 const legal=identityLegalText(id);$$("[data-company-legal]").forEach(el=>{el.textContent=legal;el.hidden=!legal});
 const logo=id.logo||"assets/faten-software-logo.svg";
 $$(".school-logo").forEach(el=>{el.style.backgroundImage='url("'+String(logo).replace(/"/g,"%22")+'")';el.style.backgroundSize="contain";el.style.backgroundPosition="center";el.style.backgroundRepeat="no-repeat"});
 $$(".school-logo-img").forEach(el=>{if(el.getAttribute("role")==="img")el.setAttribute("aria-label","شعار "+name)});
 const icon=document.querySelector('link[rel="icon"]');if(icon&&id.logo)icon.href=id.logo;
 if(!state.user)document.title="شؤون العاملين | "+name;
 return id;
}
function syncIdentityFromData(){
 const fromSettings=settingsIdentity();
 if(Object.keys(fromSettings).length){try{localStorage.setItem(IDENTITY_STORAGE_KEY,JSON.stringify({...localIdentity(),...fromSettings}))}catch(e){}}
 return applyIdentity();
}
function normalizeSaudiMobile(raw){
 const v=String(raw||"").replace(/[\s\-()]/g,"");
 if(!v)return"";
 const m=v.match(/^(?:\+?966|0)?(5\d{8})$/);
 return m?"+966"+m[1]:null;
}
function normalizePhone(raw){
 const v=String(raw||"").replace(/[\s\-()]/g,"");
 if(!v)return"";
 return /^\+?\d{7,15}$/.test(v)?v:null;
}
async function saveIdentitySettings(id){
 try{localStorage.setItem(IDENTITY_STORAGE_KEY,JSON.stringify(id))}catch(e){}
 applyIdentity();
 if(state.demoBrowse)return "";
 const rows=state.data.settings=state.data.settings||[];
 const descriptions={name:"اسم الشركة المعروض في النظام والطباعة والبروشور",slogan:"شعار الشركة النصي",logo:"رابط شعار الشركة",phone:"الهاتف الثابت للشركة",mobile:"جوال الشركة",whatsapp:"رقم واتساب إرسال الشركة - للإرسال مستقبلًا عند تفعيل WhatsApp Business API",address:"عنوان الشركة",email:"بريد الشركة",cr:"السجل التجاري",tax_no:"الرقم الضريبي",website:"موقع الشركة"};
 let backendError="";
 for(const [field,key] of Object.entries(IDENTITY_SETTING_KEYS)){
  const value=String(id[field]||"");
  if(field==="logo"&&value.startsWith("data:")&&value.length>35000)continue; // الشعار المرفوع الكبير يبقى في هذا المتصفح فقط
  const old=rows.find(x=>x.key===key);
  try{await saveRow("settings",{id:old?.id||uid("set"),key,value,effective_from:today(),description:descriptions[field]},false)}
  catch(err){backendError=err.message;break}
 }
 return backendError;
}

function seedData(){
 // بيانات تسويقية وهمية بالكامل: أسماء وأرقام ومبالغ للعرض فقط، وتتولد تواريخها
 // نسبة إلى يوم فتح التجربة حتى تظهر دائمًا حالات منتهية وقريبة وسارية.
 const people=[
  ["أحمد محمد الشمري","Ahmed Alshammari","سعودي","نعم","ذكر","الرياض - الرئيسي","الموارد البشرية","مدير شؤون عاملين",15000,"نشط",2555],
  ["سارة خالد العتيبي","Sara Alotaibi","سعودية","نعم","أنثى","الرياض - الرئيسي","المالية","مديرة رواتب",12500,"نشط",2190],
  ["نورة عبدالله القحطاني","Noura Alqahtani","سعودية","نعم","أنثى","الرياض - الرئيسي","الموارد البشرية","أخصائية موارد بشرية",9800,"نشط",1460],
  ["خالد سعيد الغامدي","Khaled Alghamdi","سعودي","نعم","ذكر","جدة","التشغيل","مدير تشغيل",14200,"نشط",2920],
  ["ريم وليد الحربي","Reem Alharbi","سعودية","نعم","أنثى","جدة","المالية","محاسبة",8600,"إجازة",1095],
  ["هند سامي الدوسري","Hind Aldosari","سعودية","نعم","أنثى","الدمام","التدريب والتطوير","منسقة تدريب",8100,"نشط",730],
  ["فيصل ناصر المطيري","Faisal Almutairi","سعودي","نعم","ذكر","الرياض - الرئيسي","تقنية المعلومات","مهندس برمجيات",13500,"نشط",1825],
  ["لمى عمر الزهراني","Lama Alzahrani","سعودية","نعم","أنثى","الرياض - الرئيسي","خدمة العملاء","مشرفة خدمة عملاء",9200,"نشط",1275],
  ["عبدالرحمن فهد السبيعي","Abdulrahman Alsubaie","سعودي","نعم","ذكر","الدمام","المبيعات","مدير مبيعات",12800,"نشط",3285],
  ["دانة ماجد العنزي","Dana Alanazi","سعودية","نعم","أنثى","جدة","الجودة","أخصائية جودة",8900,"نشط",545],
  ["محمد علي حسن","Mohamed Hassan","مصري","لا","ذكر","الرياض - الرئيسي","التشغيل","مشرف تشغيل",7600,"نشط",2190],
  ["راجيش كومار","Rajesh Kumar","هندي","لا","ذكر","الرياض - الرئيسي","تقنية المعلومات","مهندس دعم فني",9200,"نشط",1640],
  ["عمر فاروق الخطيب","Omar Alkhateeb","أردني","لا","ذكر","جدة","المبيعات","مندوب مبيعات أول",7200,"نشط",1275],
  ["جون سانتوس","John Santos","فلبيني","لا","ذكر","الدمام","الصيانة","فني صيانة",5600,"نشط",1095],
  ["بلال أحمد خان","Bilal Khan","باكستاني","لا","ذكر","الرياض - الرئيسي","المستودعات","أمين مستودع",5200,"نشط",1460],
  ["مريم يوسف ناصر","Mariam Nasser","لبنانية","لا","أنثى","الرياض - الرئيسي","التسويق","أخصائية تسويق",8400,"نشط",910],
  ["يوسف إبراهيم علي","Youssef Ali","سوداني","لا","ذكر","جدة","المالية","محاسب",6800,"إجازة",1825],
  ["أنيتا دي سيلفا","Anita De Silva","سريلانكية","لا","أنثى","الدمام","خدمة العملاء","ممثلة خدمة عملاء",5400,"نشط",730],
  ["حسن محمود رضا","Hassan Reda","يمني","لا","ذكر","الرياض - الرئيسي","الصيانة","مشرف صيانة",7900,"نشط",2555],
  ["كريم وليد منصور","Karim Mansour","سوري","لا","ذكر","جدة","تقنية المعلومات","مطور أنظمة",10500,"نشط",1095],
  ["عائشة محمد إقبال","Aisha Iqbal","بنغلاديشية","لا","أنثى","الدمام","الجودة","فنية جودة",5800,"نشط",640],
  ["سامح نبيل جورج","Sameh George","مصري","لا","ذكر","الرياض - الرئيسي","المشتريات","أخصائي مشتريات",7400,"موقوف",2000],
  ["ديباك شارما","Deepak Sharma","نيبالي","لا","ذكر","جدة","المستودعات","مشغل رافعة",5000,"نشط",455],
  ["ليلى حسن إبراهيم","Laila Ibrahim","فلسطينية","لا","أنثى","الرياض - الرئيسي","الموارد البشرية","منسقة شؤون عاملين",7800,"منتهية خدمته",2370]
 ];
 const managers={"الموارد البشرية":"أحمد محمد الشمري","المالية":"سارة خالد العتيبي","التشغيل":"خالد سعيد الغامدي","تقنية المعلومات":"فيصل ناصر المطيري","المبيعات":"عبدالرحمن فهد السبيعي","خدمة العملاء":"لمى عمر الزهراني"};
 const employees=people.map((n,i)=>({id:"emp"+(i+1),employee_no:"DEMO-"+String(1001+i),name_ar:n[0],name_en:n[1],nationality:n[2],is_saudi:n[3],gender:n[4],birth_date:(1984+(i%17))+"-"+String((i%12)+1).padStart(2,"0")+"-"+String((i%27)+1).padStart(2,"0"),national_id:(n[3]==="نعم"?"10":"24")+"******"+String(10+i),passport_no:"DEMO-P******"+String(20+i),mobile:"0500000"+String(100+i),email:"demo.employee"+(i+1)+"@example.com",branch:n[5],department:n[6],job:n[7],manager:managers[n[6]]||"أحمد محمد الشمري",hire_date:addDays(today(),-n[10]),employment_status:n[9],basic_salary:n[8],housing:Math.round(n[8]*.25),transport:i%4===0?1000:800,other_allowances:[0,300,500,750][i%4],iban_last4:String(1000+i*137).slice(-4),notes:"بيانات تجريبية وهمية للعرض التسويقي فقط",is_demo:"نعم"}));
 const rel=(prefix,fn)=>employees.flatMap((e,i)=>fn(e,i));
 const one=(prefix,fn)=>(e,i)=>[{id:prefix+(i+1),employee_id:e.id,...fn(e,i)}];
 const expiryCycle=[-45,-12,-3,7,18,35,60,85,120,210,365,540];
 const pick=(arr,i)=>arr[i%arr.length];
 const periodOffset=n=>{const d=new Date(today()+"T00:00:00");d.setMonth(d.getMonth()+n);return d.toISOString().slice(0,7)};
 const dependents=rel("dep",(e,i)=>{
  const count=[0,1,2,3,4][i%5],rels=e.gender==="أنثى"?["زوج","ابن","ابنة","أم"]:["زوجة","ابن","ابنة","أب"];
  return Array.from({length:count},(_,j)=>({id:"dep"+(i+1)+"_"+(j+1),employee_id:e.id,name:"معال تجريبي "+(i+1)+"-"+(j+1),relation:rels[j],birth_date:j===0?"1992-04-12":(2014+j*3)+"-0"+(j+2)+"-15",id_no:"******"+String(40+i+j),medical_eligible:j===3&&i%3===0?"لا":"نعم",status:j===3&&i%4===0?"موقوف":"نشط"}));
 });
 const contracts=rel("con",(e,i)=>{
  const end=pick(expiryCycle,i),rows=[{id:"con"+(i+1),employee_id:e.id,contract_type:pick(["محدد المدة","غير محدد المدة","دوام جزئي","تدريب","موسمي"],i),start_date:e.hire_date,end_date:e.employment_status==="منتهية خدمته"?addDays(today(),-30):addDays(today(),end),probation_days:pick([0,30,60,90,90,180],i),basic_salary:e.basic_salary,housing:e.housing,transport:e.transport,work_hours:pick(["8 ساعات / 5 أيام","8 ساعات / 6 أيام","دوام مرن","ورديات"],i),qiwa_contract_no:"QW-DEMO-"+(1000+i),qiwa_status:e.employment_status==="منتهية خدمته"?"منتهي":pick(["موثق","موثق","بانتظار العامل","غير موثق"],i),status:e.employment_status==="منتهية خدمته"?"منتهي":end<0?"منتهي":i%11===0?"قيد الإجراء":"نشط"}];
  if(i%3===0)rows.push({id:"con_old"+(i+1),employee_id:e.id,contract_type:"محدد المدة",start_date:addDays(e.hire_date,-365),end_date:addDays(e.hire_date,-1),probation_days:90,basic_salary:Math.round(e.basic_salary*.9),housing:Math.round(e.housing*.9),transport:e.transport,work_hours:"8 ساعات / 5 أيام",qiwa_contract_no:"QW-DEMO-OLD-"+(1000+i),qiwa_status:"منتهي",status:"منتهي"});
  return rows;
 });
 const expats=employees.filter(e=>e.is_saudi==="لا");
 const iqamas=expats.map((e,i)=>{const end=pick(expiryCycle,i+2);return{id:"iq"+(i+1),employee_id:e.id,iqama_no:e.national_id,profession:e.job,issue_date:addDays(today(),end-365),expiry_date:addDays(today(),end),sponsor:companyName(),status:end<0?"منتهي":end<=30?"قيد الإجراء":"نشط"}});
 const work_permits=expats.map((e,i)=>{const end=pick(expiryCycle,i+4);return{id:"wp"+(i+1),employee_id:e.id,permit_no:"WP-DEMO-"+(200+i),issue_date:addDays(today(),end-365),expiry_date:addDays(today(),end),fee:pick([100,100,100,0],i),financial_compensation:pick([9600,8400,7200,0,4800],i),exemption:i%7===0?"إعفاء تجريبي موثق":i%5===0?"مراجعة المقابل المالي":"",status:end<0?"منتهي":end<=45?"قيد الإجراء":"نشط"}});
 const passports=rel("pp",one("pp",(e,i)=>{const end=pick([-90,-20,15,55,110,240,480,900],i);return{passport_no:e.passport_no,country:e.nationality,issue_date:addDays(today(),end-1825),expiry_date:addDays(today(),end),visa_type:e.is_saudi==="لا"?pick(["عمل","عمل","زيارة عمل","خروج وعودة"],i):"",visa_no:e.is_saudi==="لا"?"VISA-DEMO-"+(300+i):"",exit_return_deadline:e.is_saudi==="لا"&&i%4===0?addDays(today(),pick([-5,10,40,90],i)):"",status:end<0?"منتهي":"نشط"}}));
 const govTypes=["تجديد إقامة","إصدار إقامة","رخصة عمل","نقل كفالة","تغيير مهنة","خروج وعودة","خروج نهائي","توثيق عقد","أخرى"];
 const govPlatforms=["قوى","مقيم","أبشر أعمال","التأمينات","مدد","أخرى"];
 const gov_tasks=rel("gov",(e,i)=>Array.from({length:i%3===0?2:1},(_,j)=>{const due=pick([-18,-4,3,12,28,55,90,140],i+j*3);return{id:"gov"+(i+1)+"_"+(j+1),employee_id:e.id,task_type:pick(govTypes,i+j*2),platform:pick(govPlatforms,i+j),due_date:addDays(today(),due),assignee:pick(["نورة عبدالله القحطاني","ليلى حسن إبراهيم","أحمد محمد الشمري"],i+j),cost_estimate:500+((i+j)%8)*450,actual_cost:due<0&&j===0?450+((i%6)*300):"",reference_no:"REF-DEMO-"+(500+i*2+j),status:pick(["نشط","قيد الإجراء","مكتمل","موقوف","قيد الإجراء"],i+j),notes:due<0?"متأخرة وتحتاج تصعيدًا تجريبيًا":"مهمة حكومية تجريبية"}}));
 const gosi=rel("gosi",(e,i)=>[0,-1].filter((_,j)=>j===0||i%3===0).map((off,j)=>{const wage=Math.min(e.basic_salary+e.housing,45000),saudi=e.is_saudi==="نعم",newSystem=saudi&&i%3===1;return{id:"gosi"+(i+1)+"_"+(j+1),employee_id:e.id,gosi_no:"GOSI-DEMO-"+(700+i),registration_date:e.hire_date,system_type:saudi?(newSystem?"سعودي - نظام جديد":"سعودي - معاشات وساند"):"غير سعودي - أخطار مهنية",contribution_wage:wage,employee_share:saudi?Math.round(wage*.0975):0,employer_share:Math.round(wage*(saudi?.1175:.02)),period:periodOffset(off),status:e.employment_status==="منتهية خدمته"?"منتهي":j?"مكتمل":i%13===0?"قيد الإجراء":"نشط"}}));
 const medical=rel("med",one("med",(e,i)=>{const end=pick(expiryCycle,i+6);return{insurer:pick(["شركة تأمين تجريبية أ","شركة تأمين تجريبية ب","شركة تأمين تجريبية ج"],i),policy_no:"POL-DEMO-"+(2026+(i%2)),class_name:pick(["VIP","A","B","C"],i),network:pick(["شبكة واسعة","شبكة أساسية","مستشفيات مختارة"],i),member_no:"MED-DEMO-"+(5000+i),start_date:addDays(today(),end-365),end_date:addDays(today(),end),premium:2400+(i%8)*650,dependents_count:dependents.filter(d=>d.employee_id===e.id&&d.medical_eligible==="نعم").length,status:end<0?"منتهي":end<=30?"قيد الإجراء":"نشط"}}));
 const attendance=rel("att",(e,i)=>Array.from({length:10},(_,j)=>{const absent=pick(["لا يوجد","لا يوجد","لا يوجد","بعذر","بدون عذر","إجازة"],i+j),late=absent==="لا يوجد"?pick([0,0,7,18,35,62],i+j*2):0;return{id:"att"+(i+1)+"_"+(j+1),employee_id:e.id,date:addDays(today(),-j),check_in:absent==="لا يوجد"?"08:"+String(late).padStart(2,"0"):"",check_out:absent==="لا يوجد"?pick(["17:00","17:30","18:00","16:45"],i+j):"",late_minutes:late,overtime_minutes:absent==="لا يوجد"?pick([0,0,30,60,120,180],i+j):0,absence_type:absent,source:pick(["بصمة","جوال","يدوي","استيراد"],i+j),status:j===0&&i%7===0?"قيد الإجراء":"مكتمل"}}));
 const leaveTypes=["سنوية","مرضية","زواج","وفاة","أمومة","أبوة","حج","بدون أجر","أخرى"];
 const leaves=rel("lv",(e,i)=>Array.from({length:i%4===0?3:2},(_,j)=>{const start=pick([-70,-25,-3,5,20,48],i+j*2),days=pick([2,5,7,14,21,30],i+j);return{id:"lv"+(i+1)+"_"+(j+1),employee_id:e.id,leave_type:pick(leaveTypes,i+j*3),start_date:addDays(today(),start),end_date:addDays(today(),start+days-1),days,balance_before:pick([30,21,14,7,0],i+j),paid_ratio:pick([100,100,75,50,0],i+j),manager_status:pick(["معتمد","معتمد","قيد الإجراء","مرفوض"],i+j),hr_status:pick(["معتمد","قيد الإجراء","معتمد","مرفوض"],i+j*2),reason:"طلب إجازة تجريبي لعرض دورة الاعتماد",status:pick(["معتمد","قيد الإجراء","مكتمل","مرفوض"],i+j)}}));
 const overtime=rel("ot",(e,i)=>Array.from({length:i%3===0?3:2},(_,j)=>{const hours=pick([1.5,2,3,4,6,8],i+j);return{id:"ot"+(i+1)+"_"+(j+1),employee_id:e.id,date:addDays(today(),-(i+j*4)),hours,rate_multiplier:1.5,amount:Math.round(e.basic_salary/240*1.5*hours),approved_by:e.manager,status:pick(["معتمد","معتمد","قيد الإجراء","مرفوض"],i+j)}}));
 const loans=rel("loan",(e,i)=>i%4===3?[]:[{id:"loan"+(i+1),employee_id:e.id,principal:pick([5000,10000,15000,25000,30000],i),installment:pick([500,750,1000,1250,1500],i),start_period:periodOffset(-(i%6)),balance:pick([0,1500,4000,7500,12000,18000],i),approved_by:"سارة خالد العتيبي",status:pick(["نشط","نشط","مكتمل","موقوف"],i)}]);
 const payroll=rel("pay",(e,i)=>[0,-1,-2].filter((_,j)=>e.employment_status!=="منتهية خدمته"&&(j<2||i%3===0)).map((off,j)=>{
  const ot=overtime.filter(x=>x.employee_id===e.id&&x.status==="معتمد").reduce((sum,x)=>sum+x.amount,0),bonus=j===0&&i%5===0?1000:0,absence=j===0&&i%6===0?Math.round(e.basic_salary/30):0,gosiEmp=e.is_saudi==="نعم"?Math.round(Math.min(e.basic_salary+e.housing,45000)*.0975):0,loan=loans.find(x=>x.employee_id===e.id&&x.status==="نشط"&&x.balance>0),loanDeduction=loan?Math.min(loan.installment,loan.balance):0,other=i%8===0?150:0;
  const gross=e.basic_salary+e.housing+e.transport+e.other_allowances+ot+bonus,net=gross-absence-gosiEmp-loanDeduction-other;
  return{id:"pay"+(i+1)+"_"+(j+1),period:periodOffset(off),employee_id:e.id,basic:e.basic_salary,housing:e.housing,transport:e.transport,other_allowances:e.other_allowances,overtime_amount:ot,bonus,absence_deduction:absence,gosi_employee:gosiEmp,loan_deduction:loanDeduction,other_deductions:other,gross,net,iban_last4:e.iban_last4,wps_status:j===0?pick(["مسودة","جاهز للرفع","تم الرفع","مطابق","يوجد ملاحظة"],i):"مطابق",status:j===0?pick(["مسودة","قيد الإجراء","معتمد","مكتمل"],i):"مكتمل"};
 }));
 const eosb=employees.filter((e,i)=>i%4===0||e.employment_status==="منتهية خدمته").map((e,i)=>{const years=Math.max(.5,Math.round((new Date(today())-new Date(e.hire_date))/(365.25*86400000)*10)/10),wage=e.basic_salary+e.housing+e.transport+e.other_allowances,amount=Math.round(Math.min(years,5)*wage/2+Math.max(years-5,0)*wage);return{id:"eosb"+(i+1),employee_id:e.id,termination_type:pick(["استقالة","انتهاء عقد","فسخ من المنشأة","تقاعد","عجز","أخرى"],i),last_working_day:addDays(today(),pick([-30,15,45,90],i)),service_years:years,last_wage:wage,eosb_amount:amount,leave_balance_amount:Math.round(wage/30*(i%18)),other_dues:i%3?0:1200,deductions:i%4?0:800,net_amount:amount+Math.round(wage/30*(i%18))-(i%4?0:800),paid_at:i%3===0?addDays(today(),-20):"",status:pick(["مسودة","قيد الإجراء","معتمد","مكتمل"],i)}});
 const discipline=employees.filter((e,i)=>i%3!==1).map((e,i)=>({id:"dis"+(i+1),employee_id:e.id,violation_date:addDays(today(),-(5+i*6)),violation_type:pick(["تأخر متكرر","غياب بدون عذر","عدم اتباع تعليمات السلامة","إهمال مهمة","مخالفة سياسة الحضور"],i),description:"واقعة تجريبية موثقة لعرض دورة الانضباط",investigation:pick(["تم سماع العامل","قيد التحقيق","اكتمل التحقيق"],i),employee_defense:pick(["ظرف طارئ موثق","اعتراف مع تعهد","لا يوجد دفاع مكتوب"],i),penalty:pick(["تنبيه","إنذار كتابي","خصم","حرمان علاوة","إيقاف","لا جزاء"],i),deduction_amount:i%6===2?300:0,approved_by:"أحمد محمد الشمري",status:pick(["مكتمل","قيد الإجراء","معتمد","موقوف"],i)}));
 const evaluations=rel("ev",(e,i)=>[0,-1].map((off,j)=>({id:"ev"+(i+1)+"_"+(j+1),employee_id:e.id,period:String(new Date(today()).getFullYear()+off),evaluator:e.manager,score:pick([58,67,74,81,88,93,97],i+j*2),goals:pick(["حقق الأهداف الأساسية","تجاوز مستهدف المبيعات","يحتاج خطة تحسين","أنجز مشروع التحول الرقمي"],i+j),course:pick(["سلامة مهنية","قيادة فرق","خدمة عملاء","أمن معلومات","إدارة مشاريع","لغة إنجليزية"],i+j),certificate_expiry:addDays(today(),pick([-30,45,120,365,720],i+j)),comments:j?"تقييم سابق للمقارنة":"تقييم تجريبي حديث",status:j?"مكتمل":pick(["مكتمل","قيد الإجراء","مسودة"],i)})));
 const nitaqat=[-5,-4,-3,-2,-1,0].map((off,i)=>{const total=employees.filter(e=>e.employment_status!=="منتهية خدمته").length,saudi=employees.filter(e=>e.is_saudi==="نعم"&&e.employment_status!=="منتهية خدمته").length,rate=Math.round(saudi/total*100);return{id:"nit"+(i+1),period:periodOffset(off),activity:"خدمات أعمال تجريبية",total_employees:total-(5-i),saudi_employees:Math.max(0,saudi-(i<3?1:0)),saudization_rate:rate-(5-i),band:pick(["أخضر منخفض","أخضر متوسط","أخضر متوسط","أخضر مرتفع","أخضر مرتفع","بلاتيني"],i),target_rate:45,notes:"حساب تجريبي؛ النطاق الفعلي حسب نشاط وحجم المنشأة في قوى",status:i===5?"نشط":"مكتمل"}});
 const docTypes=["هوية","إقامة","جواز","عقد","شهادة","تأمين طبي","رخصة","أخرى"];
 const documents=rel("doc",(e,i)=>Array.from({length:3},(_,j)=>{const end=pick(expiryCycle,i+j*4);return{id:"doc"+(i+1)+"_"+(j+1),employee_id:e.id,doc_type:pick(docTypes,i+j*2),title:pick(docTypes,i+j*2)+" تجريبي - "+e.name_ar,drive_url:"",issue_date:addDays(today(),end-730),expiry_date:addDays(today(),end),visibility:pick(["شؤون العاملين","المدير","العامل","الكل"],i+j),status:end<0?"منتهي":pick(["نشط","نشط","قيد الإجراء","موقوف"],i+j)}}));
 const alerts=employees.filter((e,i)=>i%2===0).map((e,i)=>{const due=pick([-10,-2,1,9,24,50,85],i);return{id:"alert_manual"+(i+1),employee_id:e.id,alert_type:pick(["مراجعة ملف","تجديد وثيقة","اعتماد إجازة","مراجعة راتب","تدريب إلزامي"],i),title:pick(["استكمال ملف العامل","مراجعة مستند ناقص","اعتماد طلب معلق","مراجعة مسير الراتب","تدريب السلامة السنوي"],i)+" - "+e.name_ar,due_date:addDays(today(),due),severity:due<0?"حرج":due<=14?"عالي":due<=45?"متوسط":"منخفض",assignee:pick(["نورة عبدالله القحطاني","سارة خالد العتيبي","أحمد محمد الشمري"],i),status:pick(["نشط","قيد الإجراء","موقوف","مكتمل"],i)}});
 const whatsapp=employees.slice(0,16).map((e,i)=>({id:"wa"+(i+1),employee_id:e.id,template:pick(["تنبيه انتهاء إقامة","اعتماد إجازة","إشعار راتب","طلب مستند","طلب عذر حضور"],i),recipient_name:e.name_ar,mobile:e.mobile,message:"رسالة تجريبية جاهزة للعرض فقط، ولم تُرسل إلى أي رقم حقيقي.",status:pick(["أُرسل يدويًا","تم النسخ","مسودة"],i),sent_by:pick(["hr","payroll","admin"],i),created_at:addDays(today(),-i)+" 09:30"}));
 const users=[["admin","مدير النظام","admin","الكل","الكل","نشط"],["hr","نورة عبدالله القحطاني","hr","الكل","الموارد البشرية","نشط"],["payroll","سارة خالد العتيبي","payroll","الكل","المالية","نشط"],["manager_riyadh","خالد سعيد الغامدي","manager","الرياض - الرئيسي","التشغيل","نشط"],["viewer","مشاهد تقارير","viewer","الكل","الكل","نشط"],["hr_jeddah","منسق جدة التجريبي","hr","جدة","الموارد البشرية","موقوف"]].map((u,i)=>({id:"usr"+(i+1),username:u[0],display_name:u[1],role:u[2],branch_scope:u[3],department_scope:u[4],permissions:JSON.stringify(defaultPerms(u[2])),last_login_at:i<5?addDays(today(),-i)+" 08:15":"",status:u[5]}));
 const audit=[["تهيئة","النظام","demo","تم إنشاء بيانات تجريبية شاملة وهمية"],["دخول","مديرو النظام والصلاحيات","usr1","دخول مدير النظام التجريبي"],["إضافة","ملفات العاملين","emp24","إضافة ملف عامل تجريبي"],["تعديل","العقود وقوى","con3","تحديث حالة توثيق عقد تجريبي"],["اعتماد","الإجازات","lv2_1","اعتماد إجازة تجريبية"],["توليد","الرواتب وحماية الأجور",periodOffset(0),"توليد مسير رواتب تجريبي"],["تصدير","التقارير","alerts","تصدير تنبيهات تجريبية"],["إيقاف","مديرو النظام والصلاحيات","usr6","إيقاف مستخدم تجريبي"]].map((a,i)=>({id:"aud"+(i+1),created_at:addDays(today(),-i)+" "+String(9+i).padStart(2,"0")+":15",username:pick(["admin","hr","payroll","manager_riyadh"],i),action:a[0],entity:a[1],entity_id:a[2],details:a[3]}));
 const settings=[["gosi_saudi_employee_rate","9.75","نسبة العامل السعودي الافتراضية - قابلة للتعديل بتاريخ سريان"],["gosi_saudi_employer_rate","11.75","نسبة المنشأة للسعودي الافتراضية"],["gosi_non_saudi_employer_rate","2","أخطار مهنية لغير السعودي"],["alert_days","90","بدء تنبيهات الانتهاء قبل هذا العدد"],["overtime_multiplier","1.5","معامل العمل الإضافي الافتراضي"],["whatsapp_sender_number","+966500000000","رقم واتساب تجريبي للعرض فقط"],["demo_dataset","شامل - 24 موظفًا","بيانات وهمية بكل الحالات للتجربة التسويقية"]].map((s,i)=>({id:"set"+(i+1),key:s[0],value:s[1],effective_from:today(),description:s[2]}));
 const employee_movements=employees.flatMap((e,i)=>[["إجازة","اعتماد إجازة سنوية"],["جزاء","إنذار كتابي"],["نقل","نقل بين الأقسام"],["ترقية","ترقية وظيفية"],["تغيير راتب","زيادة راتب"],["تجديد عقد","تجديد عقد العمل"],["حضور","تصحيح حضور"],["عهدة","تسليم عهدة"],["رسالة","رسالة داخلية"],["طلب","طلب مستند"],["اعتماد","اعتماد طلب"]].map((m,j)=>({id:"mov"+(i*11+j+1),employee_id:e.id,movement_type:m[0],movement_date:addDays(today(),-(j*17+i)),title:m[1]+" - "+e.name_ar,from_value:j===4?String(e.basic_salary-500):j===2?"القسم السابق":j===3?"الدرجة السابقة":"",to_value:j===4?String(e.basic_salary):e.department,details:"حركة تجريبية موثقة في سجل الموظف",approved_by:"شؤون العاملين",status:["معتمد","مكتمل","قيد الإجراء"][j%3]})));
 const custody=employees.flatMap((e,i)=>[{id:"cus"+(i*2+1),employee_id:e.id,asset_name:pick(["لابتوب Dell","لابتوب HP","جهاز لوحي","حاسوب مكتبي"],i),category:"لابتوب",serial_no:"DEMO-SN-"+(5000+i),value:2800+(i%6)*450,condition:pick(["جديدة","جيدة","مستعملة","تحتاج صيانة"],i),issued_at:addDays(today(),-(30+i*7)),return_due:addDays(today(),pick([-5,20,90,365],i)),returned_at:"",photo_url:"",acknowledgment:i%5?"أقر بالاستلام":"بانتظار الإقرار",acknowledged_at:i%5?addDays(today(),-20):"",notes:"عهدة تجريبية",status:i%11===0?"صيانة":"مع الموظف"},{id:"cus"+(i*2+2),employee_id:e.id,asset_name:pick(["جوال عمل","بطاقة دخول","مفاتيح مكتب","زي رسمي"],i),category:pick(["جوال","بطاقة","مفاتيح","زي"],i),serial_no:"DEMO-A-"+(7000+i),value:250+(i%5)*300,condition:"جيدة",issued_at:addDays(today(),-(10+i*3)),return_due:addDays(today(),180),returned_at:i%8===0?addDays(today(),-2):"",photo_url:"",acknowledgment:i%8===0?"أقر بالإرجاع":"أقر بالاستلام",acknowledged_at:addDays(today(),-5),notes:"عهدة تجريبية",status:i%8===0?"تم إرجاعها":"مع الموظف"}]);
 const mailbox=employees.flatMap((e,i)=>[{id:"mail"+(i*2+1),sender_employee_id:"",sender_name:"شؤون العاملين",recipient_type:"employee",employee_id:e.id,department:e.department,subject:pick(["تحديث بياناتك","تذكير بمستند","إشعار راتب","دعوة تدريب"],i),body:"رسالة داخلية تجريبية خاصة بالموظف، ويمكنه الرد عليها من حسابه.",attachment_name:i%3?"":"تعليمات.pdf",attachment_url:"",parent_id:"",read_by:i%2?e.id:"",status:i%2?"مقروءة":"جديدة",created_at:addDays(today(),-i)+" 09:00"},{id:"mail"+(i*2+2),sender_employee_id:e.id,sender_name:e.name_ar,recipient_type:"hr",employee_id:"",department:e.department,subject:pick(["طلب مستند","استفسار عن إجازة","تحديث جوال","استفسار راتب"],i),body:"رسالة تجريبية من الموظف إلى شؤون العاملين.",attachment_name:"",attachment_url:"",parent_id:"",read_by:i%3?"hr":"",status:i%3?"مقروءة":"جديدة",created_at:addDays(today(),-(i+1))+" 11:30"}]);
 mailbox.push({id:"mail_all",sender_employee_id:"",sender_name:"الإدارة",recipient_type:"all",employee_id:"",department:"",subject:"تعميم لجميع الموظفين",body:"رسالة تجريبية عامة تظهر في حساب كل موظف.",attachment_name:"",attachment_url:"",parent_id:"",read_by:"",status:"جديدة",created_at:today()+" 08:00"});
 const employee_requests=employees.map((e,i)=>({id:"req"+(i+1),employee_id:e.id,request_type:pick(["إجازة","مستند","تعديل بيانات","راتب","عهدة","حضور"],i),title:pick(["طلب إجازة","طلب تعريف راتب","تحديث بيانات التواصل","استفسار مسير","صيانة عهدة","تصحيح حضور"],i),details:"طلب تجريبي من حساب الموظف",attachment_url:"",response:i%3===0?"تمت المراجعة":"",status:pick(["جديد","قيد الإجراء","معتمد","مكتمل","مرفوض"],i),created_at:addDays(today(),-i)+" 10:00"}));
 return{employees,dependents,contracts,iqamas,work_permits,passports,gov_tasks,gosi,medical,attendance,leaves,overtime,payroll,loans,eosb,discipline,evaluations,nitaqat,documents,alerts,whatsapp,mailbox,employee_requests,custody,employee_movements,users,audit,settings};
}
function loadDemo(){try{const raw=localStorage.getItem("saudi_hr_demo_v1");if(raw){const d=JSON.parse(raw);if(!d.custody||!d.mailbox||!d.employee_requests||!d.employee_movements){const fresh=seedData();d.custody=fresh.custody;d.mailbox=fresh.mailbox;d.employee_requests=fresh.employee_requests;d.employee_movements=fresh.employee_movements;saveDemo(d)}(d.employees||[]).forEach(e=>{if(/^emp\d+$/.test(e.id)||String(e.notes||"").includes("تجريبية"))e.is_demo="نعم"});return d}}catch(e){}const d=seedData();saveDemo(d);return d}
function saveDemo(d=state.data){try{localStorage.setItem("saudi_hr_demo_v1",JSON.stringify(d))}catch(e){}}
async function api(action,payload={}){
 if(!apiMode())throw new Error("demo");
 const res=await fetch(window.HR_CONFIG.API_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action,token:state.token,...payload})});
 const out=await res.json();if(!out.ok)throw new Error(out.error||"تعذر الاتصال بالخادم");return out.data;
}
function audit(action,entity,id,details){if(apiMode())return;(state.data.audit=state.data.audit||[]).unshift({id:uid("aud"),created_at:new Date().toLocaleString("ar-SA-u-nu-latn"),username:state.user?.username||"",action,entity,entity_id:id,details});saveDemo()}

function computedAlerts(){
 const out=[];const push=(emp,type,title,due)=>{const d=daysUntil(due);if(d<=90)out.push({id:"calc_"+type+"_"+emp+"_"+due,employee_id:emp,alert_type:type,title,due_date:due,severity:d<0?"حرج":d<=30?"عالي":"متوسط",assignee:"شؤون العاملين",status:"نشط",days:d})};
 (state.data.contracts||[]).forEach(x=>push(x.employee_id,"عقد","انتهاء عقد "+empName(x.employee_id),x.end_date));
 (state.data.iqamas||[]).forEach(x=>push(x.employee_id,"إقامة","انتهاء إقامة "+empName(x.employee_id),x.expiry_date));
 (state.data.work_permits||[]).forEach(x=>push(x.employee_id,"رخصة عمل","انتهاء رخصة عمل "+empName(x.employee_id),x.expiry_date));
 (state.data.passports||[]).forEach(x=>push(x.employee_id,"جواز","انتهاء جواز "+empName(x.employee_id),x.expiry_date));
 (state.data.medical||[]).forEach(x=>push(x.employee_id,"تأمين طبي","انتهاء تأمين "+empName(x.employee_id),x.end_date));
 (state.data.documents||[]).forEach(x=>push(x.employee_id,"مستند","انتهاء مستند "+empName(x.employee_id),x.expiry_date));
 (state.data.gov_tasks||[]).filter(x=>x.status!=="مكتمل").forEach(x=>push(x.employee_id,"مهمة حكومية",x.task_type+" - "+empName(x.employee_id),x.due_date));
 (state.data.custody||[]).filter(x=>x.status==="مع الموظف").forEach(x=>push(x.employee_id,"عهدة","موعد إرجاع عهدة "+x.asset_name+" - "+empName(x.employee_id),x.return_due));
 return out.sort((a,b)=>a.days-b.days);
}
function allAlerts(){return [...(state.data.alerts||[]).filter(a=>a.status!=="مكتمل"),...computedAlerts()]}
function renderNav(){
 const groups={};Object.entries(MODULES).filter(([k])=>state.demoBrowse||canModule(k)).forEach(([k,m])=>{(groups[m.group]=groups[m.group]||[]).push([k,m])});
 const groupOrder=["الرئيسية","إدارة النظام"];const sortedGroups=Object.entries(groups).sort((a,b)=>{const ia=groupOrder.indexOf(a[0]),ib=groupOrder.indexOf(b[0]);return (ia<0?99:ia)-(ib<0?99:ib)});
 $("#sideNav").innerHTML=sortedGroups.map(([g,items])=>`<div class="side-nav-group">${esc(g)}</div>`+items.map(([k,m])=>{const locked=state.demoBrowse&&!DEMO_OPEN_MODULES.includes(k);return `<button class="nav-btn ${state.module===k?"active":""} ${locked?"locked":""}" data-module="${k}" ${locked?'aria-label="'+esc(m.title)+' — قسم مقفل في النسخة التجريبية"':""}><span>${locked?"🔒":m.icon} ${esc(m.title)}</span>${locked?"<small>مقفل</small>":k==="alerts"?`<small>${allAlerts().length}</small>`:state.data[k]?`<small>${state.data[k].length}</small>`:""}</button>`}).join("")).join("");
 $$("#sideNav [data-module]").forEach(b=>b.onclick=()=>{if(state.demoBrowse&&!DEMO_OPEN_MODULES.includes(b.dataset.module)){showPremiumLocked(b.dataset.module);return}state.module=b.dataset.module;state.search="";state.statusFilter="";$("#sidebar").classList.remove("open");render()});
 $("#userChip").innerHTML=`<b>${esc(state.user.display_name||state.user.username)}</b><br><span>${esc(state.user.username)} • ${esc(ROLE_LABELS[state.user.role]||state.user.role)}</span>`;
 $("#alertCount").textContent=allAlerts().length;
 $("#modeBadge").textContent=state.demoBrowse?"نسخة تجريبية للتصفح":apiMode()?"نظام شؤون العاملين":"وضع تجريبي";$("#demoBanner")?.classList.toggle("hidden",!state.demoBrowse);$("#demoSwitchBtn")?.classList.toggle("hidden",state.demoBrowse);
 applyIdentity();
}
function valueHtml(moduleKey,field,row){
 let v=row[field.key];if(field.type==="employee")v=empName(v);
 if(state.demoBrowse&&["national_id","passport_no","mobile","email","birth_date","basic_salary","housing","transport","other_allowances","iban_last4"].includes(field.key))return "••••••";
 if(field.type==="money")return esc(fmtMoney(v));
 if(field.type==="date")return esc(fmtDate(v));
 if(field.key==="status"||field.key.endsWith("_status")){const cls=v==="نشط"||v==="معتمد"||v==="مكتمل"?"":v==="موقوف"||v==="مرفوض"?"red":v==="قيد الإجراء"||v==="مسودة"?"amber":"blue";return `<span class="badge ${cls}">${esc(v||"—")}</span>`}
 if(field.key==="drive_url"&&v){let u="";try{const parsed=new URL(v);if(parsed.protocol==="https:")u=parsed.href}catch(e){}return u?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">فتح المستند</a>`:esc(v)}
 return esc(v??"—")||"—";
}
function ownEmployeeId(){return state.user?.role==="employee"?state.user.employee_id:""}
function filteredRows(key){const own=ownEmployeeId();if(own&&state.data[key]){const orig=state.data[key];/* filter below via rows override */}
 let rows=[...(state.data[key]||[])];
 if(key==="alerts")rows=allAlerts();
 const q=state.search.trim().toLowerCase();
 if(q)rows=rows.filter(r=>JSON.stringify({...r,employee:empName(r.employee_id)}).toLowerCase().includes(q));
 if(state.statusFilter)rows=rows.filter(r=>r.status===state.statusFilter||r.employment_status===state.statusFilter);
 return rows;
}
function toolbar(key){
 const statuses=[...new Set((state.data[key]||[]).map(r=>r.status||r.employment_status).filter(Boolean))];
 return `<div class="toolbar"><input class="search" id="searchInput" placeholder="بحث بالاسم أو الرقم أو أي معلومة…" value="${esc(state.search)}">
 <select id="statusFilter"><option value="">كل الحالات</option>${statuses.map(s=>`<option ${state.statusFilter===s?"selected":""}>${esc(s)}</option>`).join("")}</select><div class="spacer"></div>
 ${key==="payroll"&&canEdit(key)?`<button class="btn gold" id="generatePayroll">توليد مسير الشهر</button><button class="btn" id="wpsExport">تصدير CSV مراجعة داخلي</button>`:""}
 ${key==="alerts"&&canEdit(key)?`<button class="btn gold" id="saveAlerts">حفظ التنبيهات المحسوبة</button>`:""}
 ${canEdit(key)?`<button class="btn" id="exportBtn">تصدير CSV</button>`:""}${key==="employees"&&state.user?.role==="admin"?`<button class="btn" id="backupBtn">نسخة احتياطية JSON</button><button class="btn" id="templateBtn">قالب استيراد الموظفين</button><button class="btn danger" id="deleteDemoBtn">حذف الموظفين التجريبيين</button><button class="btn danger" id="deleteAllEmpBtn">حذف كل الموظفين</button>`:""}${canEdit(key)&&key!=="audit"&&key!=="users"?`<button class="btn" id="importBtn">${key==="employees"?"استيراد CSV/Excel":"استيراد CSV/JSON"}</button><button class="btn primary" id="addBtn">＋ إضافة</button>`:""}</div>`;
}
function renderList(key){
 const m=MODULES[key],rows=filteredRows(key),cols=key==="employees"?m.fields.filter(f=>["employee_no","name_ar","department","job","branch","employment_status","mobile"].includes(f.key)):(m.fields||[]).slice(0,7);
 $("#content").innerHTML=toolbar(key)+`<div class="card"><div class="toolbar"><b>${rows.length} سجل</b><span class="muted">${key==="alerts"?"تشمل تنبيهات محسوبة تلقائيًا من تواريخ الانتهاء":""}</span></div>
 ${rows.length?`<div class="table-wrap"><table><thead><tr>${cols.map(f=>`<th>${esc(f.label)}</th>`).join("")}<th>إجراءات</th></tr></thead><tbody>
 ${rows.map(r=>`<tr>${cols.map(f=>`<td>${valueHtml(key,f,r)}</td>`).join("")}<td><div class="actions">
 ${key==="employees"?`<button class="btn small gold" data-profile="${esc(r.id)}">الملف الكامل</button>`:""}
 ${canEdit(key)&&!String(r.id).startsWith("calc_")?`<button class="btn small" data-edit="${esc(r.id)}">تعديل</button><button class="btn small danger" data-delete="${esc(r.id)}">حذف</button>`:""}
 </div></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">لا توجد سجلات مطابقة.</div>`}</div>`;
 bindToolbar(key);
 $$("[data-edit]").forEach(b=>b.onclick=()=>openForm(key,(state.data[key]||[]).find(r=>r.id===b.dataset.edit)));
 $$("[data-delete]").forEach(b=>b.onclick=()=>deleteRow(key,b.dataset.delete));
 $$("[data-profile]").forEach(b=>b.onclick=()=>openProfile(b.dataset.profile));
}
function bindToolbar(key){
 const s=$("#searchInput");if(s)s.oninput=e=>{state.search=e.target.value;const pos=e.target.selectionStart;renderList(key);const n=$("#searchInput");n.focus();n.setSelectionRange(pos,pos)};
 const f=$("#statusFilter");if(f)f.onchange=e=>{state.statusFilter=e.target.value;renderList(key)};
 const add=$("#addBtn");if(add)add.onclick=()=>openForm(key,null);
 const exp=$("#exportBtn");if(exp)exp.onclick=()=>exportCSV(key,filteredRows(key));
 const imp=$("#importBtn");if(imp)imp.onclick=()=>{state.importModule=key;$("#importFile").click()};
 const bk=$("#backupBtn");if(bk)bk.onclick=downloadBackup;
 const tp=$("#templateBtn");if(tp)tp.onclick=downloadEmployeeTemplate;
 const dd=$("#deleteDemoBtn");if(dd)dd.onclick=()=>bulkDeleteEmployees(true);
 const da=$("#deleteAllEmpBtn");if(da)da.onclick=()=>bulkDeleteEmployees(false);
 const gp=$("#generatePayroll");if(gp)gp.onclick=generatePayroll;
 const wps=$("#wpsExport");if(wps)wps.onclick=()=>exportCSV("wps_mudad",filteredRows("payroll"));
 const sa=$("#saveAlerts");if(sa)sa.onclick=async()=>{for(const a of computedAlerts()){if(!(state.data.alerts||[]).some(x=>x.title===a.title&&x.due_date===a.due_date))await saveRow("alerts",{...a,id:uid("alert")},false)}toast("تم حفظ التنبيهات المحسوبة");render()};
}

function renderDashboard(){
 const emps=state.data.employees||[],active=emps.filter(e=>e.employment_status==="نشط"),saudi=active.filter(e=>e.is_saudi==="نعم").length,alerts=allAlerts(),payroll=state.data.payroll||[];
 const lastPeriod=payroll.map(r=>r.period).filter(Boolean).sort().pop();const payrollNet=payroll.filter(r=>r.period===lastPeriod).reduce((s,r)=>s+Number(r.net||0),0);
 const depts={};active.forEach(e=>depts[e.department]=(depts[e.department]||0)+1);
 const maxDept=Math.max(1,...Object.values(depts));
 $("#content").innerHTML=`
 <div class="grid kpi">
  ${[["👥","إجمالي العاملين",emps.length],["🇸🇦","السعوديون",saudi+" ("+(active.length?Math.round(saudi/active.length*100):0)+"%)"],["🔔","تنبيهات تحتاج متابعة",alerts.length],["🪪","إقامات تنتهي خلال 90 يوم",(state.data.iqamas||[]).filter(x=>daysUntil(x.expiry_date)<=90).length],["🌴","إجازات قيد الإجراء",(state.data.leaves||[]).filter(x=>x.status==="قيد الإجراء").length],["💰","صافي آخر مسير",fmtMoney(payrollNet)]].map(x=>`<div class="card kpi-card"><div class="icon">${x[0]}</div><b>${esc(x[2])}</b><span>${x[1]}</span></div>`).join("")}
 </div>
 ${state.demoBrowse?`<div class="card demo-scenarios" style="margin-top:1rem"><h3>🧪 سيناريوهات التجربة الشاملة</h3><p>24 موظفًا وهميًا من السعودية وجنسيات متعددة، في 3 فروع، بحالات نشط وإجازة وموقوف ومنتهية خدمته. ستجد وثائق وعقودًا وتأمينات منتهية وقريبة وسارية، وحضورًا وإجازات وإضافيًا ورواتب وسلفًا وانضباطًا وتقييمات بكل حالات الاعتماد.</p><div class="demo-statuses"><span class="badge red">منتهي / متأخر</span><span class="badge amber">قريب / قيد الإجراء</span><span class="badge">سارٍ / معتمد</span><span class="badge blue">مسودة / معاينة مقفلة</span></div></div>`:""}
 <div class="grid two" style="margin-top:1rem">
  <div class="card"><h3>العاملون حسب الإدارة</h3>${Object.entries(depts).map(([k,v])=>`<div class="bar-row"><span>${esc(k)}</span><div class="bar"><i style="width:${v/maxDept*100}%"></i></div><b>${v}</b></div>`).join("")}</div>
  <div class="card"><h3>أقرب التنبيهات</h3>${alerts.slice(0,6).map(a=>`<div class="alert-item ${a.severity==="حرج"?"critical":""}"><span class="dot"></span><div><b>${esc(a.title)}</b><br><span class="muted">${esc(a.alert_type)} • ${fmtDate(a.due_date)} • ${a.days<0?"منتهي منذ "+Math.abs(a.days)+" يوم":"بعد "+a.days+" يوم"}</span></div><span class="badge ${a.severity==="حرج"?"red":"amber"}" style="margin-inline-start:auto">${esc(a.severity)}</span></div>`).join("")||"<p>لا تنبيهات قريبة.</p>"}</div>
 </div>
 ${state.user.role==="admin"?`<div class="grid three" style="margin-top:1rem"><button class="card report-btn" data-go="users"><span><b>🔐 مديرو النظام والصلاحيات</b><br><span class="muted">${(state.data.users||[]).length} مستخدم • ${(state.data.users||[]).filter(u=>u.role==="admin"&&u.status==="نشط").length} مدير نظام نشط • إضافة وتعديل وإيقاف وإعادة كلمة مرور</span></span><span>←</span></button><button class="card report-btn" data-go="audit"><span><b>🧾 سجل التدقيق</b><br><span class="muted">آخر الدخول والتعديلات والحذف وإعادة كلمات المرور</span></span><span>←</span></button><button class="card report-btn" data-go="settings"><span><b>⚙ الإعدادات والقواعد</b><br><span class="muted">نسب وقواعد النظام بتاريخ سريان</span></span><span>←</span></button></div>`:""}
 <div class="grid three" style="margin-top:1rem">
  ${[["contracts","📝 العقود وقوى","متابعة التوثيق وانتهاء العقود"],["gosi","🛡 التأمينات","أجور الاشتراك وحصص العامل والمنشأة"],["payroll","💰 الرواتب ومدد","توليد المسير وتصدير حماية الأجور"],["nitaqat","🇸🇦 نطاقات","نسبة السعودة والمستهدف"],["reports","🧮 الحاسبات","GOSI ونهاية الخدمة والإضافي"],["documents","📁 المستندات","روابط Drive الخاصة وتواريخ الانتهاء"],["whatsapp","💬 خدمات واتساب","قوالب وروابط إرسال للعاملين وسجل يدوي"]].filter(x=>state.demoBrowse||canModule(x[0])).map(x=>{const locked=state.demoBrowse&&!DEMO_OPEN_MODULES.includes(x[0]);return `<button class="card report-btn" data-go="${x[0]}"><span><b>${locked?"🔒 ":""}${x[1]}</b><br><span class="muted">${x[2]}${locked?" • "+(state.data[x[0]]?.length||0)+" سجل تجريبي للمعاينة":""}</span></span><span>${locked?"معاينة":"←"}</span></button>`}).join("")}
 </div>`;
 $$("[data-go]").forEach(b=>b.onclick=()=>{if(state.demoBrowse&&!DEMO_OPEN_MODULES.includes(b.dataset.go)){showPremiumLocked(b.dataset.go);return}state.module=b.dataset.go;render()});
}
function setting(key,fallback){const s=(state.data.settings||[]).find(x=>x.key===key);return s?Number(s.value):fallback}
function renderReports(){
 const emps=state.data.employees||[];
 $("#content").innerHTML=`<div class="report-credit"><span>فاتن للحلول البرمجية · تصميم وبرمجة التقارير: <b>المهندسة فاتن السعيد البيلي</b></span><small dir="ltr">Eng. Faten Elsaid Elbeyaly</small></div><div class="grid two">
 <div class="card"><h3>تقارير جاهزة</h3><div class="report-list">
 ${[["employees","كشف العاملين"],["contracts","العقود وحالة قوى"],["iqamas","الإقامات القريبة من الانتهاء"],["work_permits","رخص العمل والمقابل المالي"],["gosi","التأمينات الاجتماعية"],["medical","التأمين الطبي والمعالون"],["attendance","الحضور والغياب"],["leaves","الإجازات"],["payroll","مسير الرواتب وحماية الأجور"],["alerts","كل التنبيهات"],["audit","سجل التدقيق"]].filter(x=>state.demoBrowse||canModule(x[0])||x[0]==="audit"&&state.user.role==="admin").map(x=>{const locked=state.demoBrowse&&!DEMO_OPEN_MODULES.includes(x[0]);return `<button class="btn report-btn" data-report="${x[0]}"><span>${locked?"🔒 ":""}${x[1]}</span><span>${locked?"معاينة تجريبية":"CSV / طباعة ←"}</span></button>`}).join("")}
 </div><p class="muted">التصدير متاح لمن له صلاحية تعديل القسم فقط، وراجع البيانات الحساسة قبل مشاركتها.</p></div>
 <div class="grid">
  <div class="card"><h3>حاسبة التأمينات GOSI</h3><div class="form-grid"><label>أجر الاشتراك<input id="gosiWage" type="number" value="10000"></label><label>الجنسية<select id="gosiType"><option value="saudi">سعودي</option><option value="non">غير سعودي</option></select></label></div><div id="gosiResult" class="calc-result"></div><p class="muted">النسب من الإعدادات وبتاريخ سريان، وراجع GOSI قبل الاعتماد النهائي.</p></div>
  <div class="card"><h3>حاسبة مكافأة نهاية الخدمة</h3><div class="form-grid"><label>العامل<select id="eosbEmp">${emps.map(e=>`<option value="${esc(e.id)}">${esc(e.name_ar)}</option>`).join("")}</select></label><label>سبب الانتهاء<select id="eosbReason"><option value="termination">انتهاء/فسخ من المنشأة</option><option value="resignation">استقالة</option></select></label><label>آخر يوم عمل<input id="eosbDate" type="date" value="${today()}"></label></div><button class="btn primary" id="eosbCalc" style="margin-top:1rem">احسب واحفظ مسودة</button><div id="eosbResult" class="calc-result">اختر العامل ثم احسب.</div></div>
  <div class="card"><h3>حاسبة الإضافي</h3><div class="form-grid"><label>الراتب الشهري<input id="otSalary" type="number" value="8000"></label><label>ساعات الإضافي<input id="otHours" type="number" value="10"></label><label>المعامل<input id="otMult" type="number" step="0.1" value="${setting("overtime_multiplier",1.5)}"></label></div><div id="otResult" class="calc-result"></div></div>
 </div></div>`;
 $$("[data-report]").forEach(b=>b.onclick=()=>{if(state.demoBrowse&&!DEMO_OPEN_MODULES.includes(b.dataset.report)){showPremiumLocked(b.dataset.report);return}state.module=b.dataset.report;render();setTimeout(()=>toast(state.demoBrowse?"التصدير والطباعة متاحان بعد التفعيل":"استخدم تصدير CSV أو زر الطباعة أعلى الصفحة"),100)});
 const calcGosi=()=>{const w=Math.min(Number($("#gosiWage").value||0),45000),saudi=$("#gosiType").value==="saudi",emp=saudi?w*setting("gosi_saudi_employee_rate",9.75)/100:0,er=w*(saudi?setting("gosi_saudi_employer_rate",11.75):setting("gosi_non_saudi_employer_rate",2))/100;$("#gosiResult").innerHTML=`حصة العامل <b>${fmtMoney(emp)}</b><br>حصة المنشأة <b>${fmtMoney(er)}</b><br>الإجمالي ${fmtMoney(emp+er)}`};
 $("#gosiWage").oninput=calcGosi;$("#gosiType").onchange=calcGosi;calcGosi();
 const calcOt=()=>{const amt=Number($("#otSalary").value||0)/240*Number($("#otMult").value||1.5)*Number($("#otHours").value||0);$("#otResult").innerHTML=`قيمة الإضافي <b>${fmtMoney(amt)}</b>`};
 ["otSalary","otHours","otMult"].forEach(id=>$("#"+id).oninput=calcOt);calcOt();
 $("#eosbCalc").onclick=async()=>{const e=emps.find(x=>x.id===$("#eosbEmp").value);if(!e)return;const years=Math.max(0,(new Date($("#eosbDate").value)-new Date(e.hire_date))/(365.25*86400000)),wage=Number(e.basic_salary||0)+Number(e.housing||0)+Number(e.transport||0)+Number(e.other_allowances||0);let award=(Math.min(years,5)*wage/2+Math.max(years-5,0)*wage);if($("#eosbReason").value==="resignation")award*=years<2?0:years<5?1/3:years<10?2/3:1;$("#eosbResult").innerHTML=`سنوات الخدمة <b>${years.toFixed(2)}</b><br>آخر أجر ${fmtMoney(wage)}<br>المكافأة التقديرية <b>${fmtMoney(award)}</b>`;if(canEdit("eosb")&&canModule("eosb"))await saveRow("eosb",{id:uid("eosb"),employee_id:e.id,termination_type:$("#eosbReason").value==="resignation"?"استقالة":"انتهاء عقد",last_working_day:$("#eosbDate").value,service_years:years.toFixed(2),last_wage:wage,eosb_amount:Math.round(award),leave_balance_amount:0,other_dues:0,deductions:0,net_amount:Math.round(award),paid_at:"",status:"مسودة"},false)};
}

function fieldInput(f,row){
 const v=row?.[f.key]??(f.key==="status"?"نشط":f.type==="date"?today():"");
 if(f.type==="employee")return `<select name="${f.key}"><option value="">اختر العامل</option>${(state.data.employees||[]).map(e=>`<option value="${esc(e.id)}" ${v===e.id?"selected":""}>${esc(e.name_ar)} - ${esc(e.employee_no)}</option>`).join("")}</select>`;
 if(f.type==="select")return `<select name="${f.key}">${(f.options||[]).map(o=>`<option ${String(v)===o?"selected":""}>${esc(o)}</option>`).join("")}</select>`;
 if(f.type==="textarea")return `<textarea name="${f.key}">${esc(v)}</textarea>`;
 const type=f.type==="money"?"number":f.type;
 return `<input name="${f.key}" type="${type}" ${f.type==="money"?'step="0.01" min="0"':""} value="${esc(v)}">`;
}
function openForm(key,row){
 const m=MODULES[key];$("#modalTitle").textContent=(row?"تعديل ":"إضافة ")+m.title;
 $("#modalBody").innerHTML=`<form id="crudForm"><div class="form-grid">${m.fields.map(f=>`<label>${esc(f.label)}${fieldInput(f,row)}</label>`).join("")}</div>
 ${key==="users"?`<p class="muted">كلمة المرور لا تُحفظ هنا. الحد الأدنى 6 حروف، وينشئ المدير المستخدم أو يعيد تعيين كلمة المرور، وتُحفظ مجزأة فقط.</p>`:""}
 <div class="form-actions"><button class="btn primary" type="submit">حفظ</button><button class="btn" type="button" id="cancelForm">إلغاء</button></div></form>`;
 $("#modal").classList.remove("hidden");$("#cancelForm").onclick=closeModal;
 $("#crudForm").onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.target),obj={...(row||{}),id:row?.id||uid(key.slice(0,3))};m.fields.forEach(f=>{let v=fd.get(f.key);if(f.type==="money"||f.type==="number")v=Number(v||0);obj[f.key]=v});
 if(key==="payroll"){obj.gross=Number(obj.basic||0)+Number(obj.housing||0)+Number(obj.transport||0)+Number(obj.other_allowances||0)+Number(obj.overtime_amount||0)+Number(obj.bonus||0);obj.net=obj.gross-Number(obj.absence_deduction||0)-Number(obj.gosi_employee||0)-Number(obj.loan_deduction||0)-Number(obj.other_deductions||0)}
 if(key==="leaves"&&obj.start_date&&obj.end_date)obj.days=Math.max(1,Math.round((new Date(obj.end_date)-new Date(obj.start_date))/86400000)+1);
 await saveRow(key,obj,true);closeModal();render()};
}
function closeModal(){$("#modal").classList.add("hidden")}
function confirmModal(title,msg,okText="تأكيد"){return new Promise(res=>{const o=document.createElement("div");o.className="modal";o.id="confirmModal";o.style.zIndex=9999;o.innerHTML=`<div class="modal-card" role="dialog" aria-modal="true"><div class="modal-head"><h3>${esc(title)}</h3></div><div class="modal-body"><p style="white-space:pre-line">${esc(msg)}</p><div class="toolbar" style="justify-content:flex-start;gap:.5rem"><button class="btn danger" id="confirmYes">${esc(okText)}</button><button class="btn" id="confirmNo">إلغاء</button></div></div></div>`;document.body.appendChild(o);const done=v=>{o.remove();res(v)};o.querySelector("#confirmYes").onclick=()=>done(true);o.querySelector("#confirmNo").onclick=()=>done(false);o.onclick=e=>{if(e.target===o)done(false)};o.querySelector("#confirmYes").focus()})}
function promptModal(title,msg,def="",type="text"){return new Promise(res=>{const o=document.createElement("div");o.className="modal";o.style.zIndex=10000;o.innerHTML=`<div class="modal-card" role="dialog" aria-modal="true"><div class="modal-head"><h3>${esc(title)}</h3></div><div class="modal-body"><p style="white-space:pre-line">${esc(msg)}</p><input id="promptInput" type="${type}" dir="${type==="password"?"ltr":"auto"}" value="${esc(def)}" style="width:100%;padding:.6rem;margin:.5rem 0"><div class="toolbar" style="gap:.5rem"><button class="btn primary" id="promptYes">تأكيد</button><button class="btn" id="promptNo">إلغاء</button></div></div></div>`;document.body.appendChild(o);const inp=o.querySelector("#promptInput");const done=v=>{o.remove();res(v)};o.querySelector("#promptYes").onclick=()=>done(inp.value);o.querySelector("#promptNo").onclick=()=>done(null);o.onclick=e=>{if(e.target===o)done(null)};inp.onkeydown=e=>{if(e.key==="Enter")done(inp.value);if(e.key==="Escape")done(null)};inp.focus();inp.select()})}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const ta=document.createElement("textarea");ta.value=t;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand("copy")}catch(_){}ta.remove();return ok}}


// ===== منع تكرار الموظفين وكشف/دمج المكرر =====
function normEmpDigits(v){return String(v??"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d))}
function normEmpKey(field,v){let s=normEmpDigits(v).trim().toLowerCase().replace(/[\s\-()]/g,"");if(!s)return "";if(field==="mobile"){s=s.replace(/^\+/,"");if(/^9665\d{8}$/.test(s))s="0"+s.slice(3);else if(/^009665\d{8}$/.test(s))s="0"+s.slice(5);else if(/^5\d{8}$/.test(s))s="0"+s}if(field==="national_id"||field==="employee_no")s=s.replace(/[^0-9a-z]/g,"");return s}
const EMP_DUP_FIELDS=[["employee_no","الرقم الوظيفي"],["national_id","رقم الهوية/الإقامة"],["mobile","رقم الجوال"]];
function findDuplicateEmployee(obj,pool){const others=(pool||state.data.employees||[]).filter(e=>String(e.id)!==String(obj.id||""));for(const [f,label] of EMP_DUP_FIELDS){const k=normEmpKey(f,obj[f]);if(!k)continue;const hit=others.find(e=>normEmpKey(f,e[f])===k);if(hit)return{field:f,label,hit}}return null}
function assertNoDuplicateEmployee(obj,pool){const d=findDuplicateEmployee(obj,pool);if(d)throw new Error(d.label+" مكرر: مسجل بالفعل للموظف «"+(d.hit.name_ar||"")+"»"+(d.hit.employee_no?" (الرقم الوظيفي "+d.hit.employee_no+")":"")+" — عدّل السجل الموجود بدل إنشاء نسخة جديدة")}
function empCompleteness(e){return Object.keys(e).filter(k=>!["id","deleted_at"].includes(k)&&e[k]!==""&&e[k]!=null&&String(e[k]).trim()!=="").length}
function localDuplicateGroups(){const emps=state.data.employees||[],parent={};emps.forEach(e=>parent[e.id]=e.id);const find=x=>{while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}return x};const union=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent[b]=a};EMP_DUP_FIELDS.forEach(([f])=>{const seen={};emps.forEach(e=>{const k=normEmpKey(f,e[f]);if(!k)return;if(seen[k])union(seen[k],e.id);else seen[k]=e.id})});const groups={};emps.forEach(e=>{(groups[find(e.id)]=groups[find(e.id)]||[]).push(e)});return Object.values(groups).filter(g=>g.length>1).map(g=>{const sorted=g.slice().sort((a,b)=>empCompleteness(b)-empCompleteness(a));const reasons=EMP_DUP_FIELDS.filter(([f])=>{const vals={};g.forEach(e=>{const k=normEmpKey(f,e[f]);if(k)vals[k]=(vals[k]||0)+1});return Object.values(vals).some(n=>n>1)}).map(x=>x[1]);return{ids:sorted.map(e=>e.id),keeper_id:sorted[0].id,reasons,employees:sorted.map(e=>({...e,completeness:empCompleteness(e)}))}})}
async function openDuplicateEmployees(){
 if(state.user?.role!=="admin"){toast("أداة المكرر لمدير النظام فقط");return}
 let groups;
 try{groups=apiMode()?(await api("duplicateEmployees",{})).groups:localDuplicateGroups()}catch(err){toast(err.message);return}
 $("#modalTitle").textContent="كشف الموظفين المكررين";
 $("#modalBody").innerHTML=groups.length?`<p class="muted">وجدنا ${groups.length} مجموعة مكررة. الدمج يُبقي على السجل الأكمل، ويملأ بياناته الناقصة من النسخ، وينقل السجلات المرتبطة إليه، ثم يحذف النسخ حذفًا ناعمًا مسجلًا في التدقيق. يُفضّل تنزيل نسخة احتياطية أولًا.</p>`+groups.map((g,gi)=>`<div class="card" style="margin-bottom:1rem"><div class="toolbar"><b>مجموعة ${gi+1}: ${g.employees.length} نسخ</b><span class="badge red">سبب التكرار: ${esc(g.reasons.join(" + "))}</span><div class="spacer"></div><button class="btn danger" data-merge-dup="${gi}">دمج والإبقاء على الأكمل</button></div><div class="table-wrap"><table><thead><tr><th>يبقى؟</th><th>الرقم الوظيفي</th><th>الاسم</th><th>الهوية</th><th>الجوال</th><th>القسم</th><th>اكتمال البيانات</th></tr></thead><tbody>${g.employees.map(e=>`<tr><td>${e.id===g.keeper_id?'<span class="badge gold">الأكمل — يبقى</span>':'<span class="badge red">تُدمج وتُحذف ناعمًا</span>'}</td><td>${esc(e.employee_no||"—")}</td><td>${esc(e.name_ar||"—")}</td><td dir="ltr">${esc(e.national_id||"—")}</td><td dir="ltr">${esc(e.mobile||"—")}</td><td>${esc(e.department||"—")}</td><td>${e.completeness} حقل</td></tr>`).join("")}</tbody></table></div></div>`).join(""):`<div class="empty">لا يوجد موظفون مكررون بالرقم الوظيفي أو الهوية أو الجوال ✅</div>`;
 $("#modal").classList.remove("hidden");
 $$("[data-merge-dup]").forEach(b=>b.onclick=async()=>{const g=groups[Number(b.dataset.mergeDup)];if(!await confirmModal("دمج الموظفين المكررين","دمج "+g.employees.length+" نسخ والإبقاء على الأكمل؟\nالسجلات المرتبطة ستُنقل إليه والنسخ تُحذف حذفًا ناعمًا.","دمج الآن"))return;try{
   if(apiMode()){const r=await api("mergeDuplicateEmployees",{ids:g.ids});toast("تم الدمج: أُبقي على سجل واحد وحُذفت "+r.merged+" نسخة ونُقل "+r.moved_records+" سجل مرتبط");const _b=await api("bootstrap",{});state.data=(_b&&_b.data)||_b||{}}
   else{const recs=g.ids.map(id=>(state.data.employees||[]).find(e=>e.id===id)).filter(Boolean).sort((a,b)=>empCompleteness(b)-empCompleteness(a));const keeper=recs[0];recs.slice(1).forEach(d=>{Object.keys(d).forEach(k=>{if((keeper[k]===""||keeper[k]==null)&&d[k]&&k!=="id")keeper[k]=d[k]});Object.values(state.data).forEach(rows=>{if(Array.isArray(rows))rows.forEach(r=>{if(r.employee_id===d.id)r.employee_id=keeper.id})})});state.data.employees=(state.data.employees||[]).filter(e=>e.id===keeper.id||!g.ids.includes(e.id));audit("دمج موظفين مكررين","ملفات العاملين",keeper.id,(recs.length-1)+" نسخة");saveDemo();toast("تم الدمج محليًا")}
   closeModal();render();
 }catch(err){toast(err.message)}});
}

async function saveRow(key,obj,notify=true){
 if(key==="employees")assertNoDuplicateEmployee(obj);
 if(state.demoBrowse)throw new Error("النسخة التجريبية للتصفح فقط");
 if(apiMode()){const saved=await api("save",{collection:key,row:obj});obj=saved}
 const arr=state.data[key]=state.data[key]||[],i=arr.findIndex(r=>r.id===obj.id);if(i>=0)arr[i]=obj;else arr.unshift(obj);
 if(!apiMode()){audit(i>=0?"تعديل":"إضافة",MODULES[key]?.title||key,obj.id,JSON.stringify(obj).slice(0,300));saveDemo()}
 if(notify)toast("تم الحفظ");return obj;
}
async function deleteRow(key,id){
 if(state.demoBrowse){toast("النسخة التجريبية للتصفح فقط");return}
 if(!await confirmModal("حذف السجل","حذف هذا السجل؟ يكون الحذف ناعمًا ومسجلًا في التدقيق.","حذف"))return;
 if(apiMode())await api("delete",{collection:key,id});
 state.data[key]=(state.data[key]||[]).filter(r=>r.id!==id);
 if(!apiMode()){audit("حذف",MODULES[key].title,id,"");saveDemo()}
 toast("تم الحذف");render();
}
function openProfile(id){
 const e=(state.data.employees||[]).find(x=>x.id===id);if(!e)return;
 const related=["dependents","contracts","iqamas","work_permits","passports","gov_tasks","gosi","medical","attendance","leaves","overtime","payroll","loans","eosb","documents","evaluations","discipline","alerts","whatsapp","custody","employee_movements","employee_requests","mailbox"].filter(k=>state.demoBrowse||canModule(k));
 $("#drawerTitle").textContent="ملف العامل";
 $("#drawerBody").innerHTML=`<div class="profile-head"><div class="avatar">${esc((e.name_ar||"ع").slice(0,1))}</div><div><h3 style="margin:0">${esc(e.name_ar)}</h3><span class="muted">${esc(e.job)} • ${esc(e.department)} • ${esc(e.employee_no)}</span><br><span class="badge">${esc(e.employment_status)}</span> <span class="badge gold">${esc(e.nationality)}</span></div></div>
 <div class="detail-grid" style="margin-top:1rem">${MODULES.employees.fields.map(f=>`<div class="detail"><span>${esc(f.label)}</span><b>${valueHtml("employees",f,e)}</b></div>`).join("")}</div>
 <div class="tabs">${related.map((k,i)=>{const locked=state.demoBrowse&&!DEMO_OPEN_MODULES.includes(k);return `<button class="tab ${i===0?"active":""}" data-tab="${k}">${locked?"🔒":MODULES[k].icon} ${MODULES[k].title} (${(state.data[k]||[]).filter(r=>r.employee_id===id).length})</button>`}).join("")}</div><div id="profileTab"></div>`;
 $("#drawer").classList.remove("hidden");
 const show=k=>{$$("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===k));if(state.demoBrowse&&!DEMO_OPEN_MODULES.includes(k)){$("#profileTab").innerHTML=demoPreviewHtml(k,id);return}const rows=(state.data[k]||[]).filter(r=>r.employee_id===id),cols=MODULES[k].fields.filter(f=>f.type!=="employee").slice(0,6);$("#profileTab").innerHTML=rows.length?`<div class="table-wrap"><table><thead><tr>${cols.map(f=>`<th>${esc(f.label)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${cols.map(f=>`<td>${valueHtml(k,f,r)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:`<div class="empty">لا سجلات في ${MODULES[k].title}.</div>`};
 $$("[data-tab]").forEach(b=>b.onclick=()=>show(b.dataset.tab));if(related[0])show(related[0]);
}
function csvEscape(v){v=String(v??"");if(/^[=+\-@\t\r]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function exportCSV(key,rows){if(state.demoBrowse){toast("التصدير متاح بعد التفعيل");return}
 const fields=MODULES[key]?.fields||Object.keys(rows[0]||{}).map(k=>F(k,k));
 const head=fields.map(f=>f.key),labels=fields.map(f=>f.label);
 const lines=[labels.join(","),...rows.map(r=>head.map(k=>csvEscape(k==="employee_id"?empName(r[k]):r[k])).join(","))];
 const blob=new Blob(["\ufeff"+lines.join("\n")],{type:"text/csv;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=key+"-"+today()+".csv";a.click();URL.revokeObjectURL(a.href);
 audit("تصدير",MODULES[key]?.title||key,"",rows.length+" سجل");toast("تم تصدير "+rows.length+" سجل");
}
function parseCSV(text){
 const rows=[];let row=[],cell="",q=false;for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(q&&c==='"'&&n==='"'){cell+='"';i++}else if(c==='"')q=!q;else if(!q&&(c===","||c===";"||c==="\t")){row.push(cell);cell=""}else if(!q&&(c==="\n"||c==="\r")){if(cell||row.length){row.push(cell);rows.push(row);row=[];cell=""}if(c==="\r"&&n==="\n")i++}else cell+=c}
 if(cell||row.length){row.push(cell);rows.push(row)}const head=rows.shift()||[];return rows.filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(head.map((h,i)=>[h.trim(),r[i]||""])));
}

function downloadBlob(name,content,type){const blob=new Blob([content],{type}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
function xmlEsc(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function backupToExcelXml(backup){
 const used=new Set();let ws="";
 Object.entries(backup.sheets||{}).forEach(([name,sh])=>{
  let sn=String(name).replace(/[\\\/\?\*\[\]:]/g," ").slice(0,31)||"sheet";let base=sn,i=2;
  while(used.has(sn.toLowerCase())){sn=(base.slice(0,28)+" "+i++).slice(0,31)}used.add(sn.toLowerCase());
  const headers=sh.headers&&sh.headers.length?sh.headers:[...new Set((sh.rows||[]).flatMap(r=>Object.keys(r)))];
  const cell=v=>{const n=typeof v==="number"&&isFinite(v);return `<Cell><Data ss:Type="${n?"Number":"String"}">${xmlEsc(v)}</Data></Cell>`};
  ws+=`<Worksheet ss:Name="${xmlEsc(sn)}"><Table><Row>${headers.map(cell).join("")}</Row>${(sh.rows||[]).map(r=>`<Row>${headers.map(h=>cell(r[h])).join("")}</Row>`).join("")}</Table></Worksheet>`;
 });
 return `<?xml version="1.0" encoding="UTF-8"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">${ws}</Workbook>`;
}
function localBackupPayload(){
 const sheets={};Object.entries(state.data||{}).forEach(([k,rows])=>{const arr=Array.isArray(rows)?rows:[];sheets[k]={headers:[...new Set(arr.flatMap(r=>Object.keys(r||{})))],rows:arr}});
 return {app:"نظام شؤون العاملين",backup_version:1,exported_at:new Date().toISOString(),exported_by:state.user?.username||"",sheet_count:Object.keys(sheets).length,total_rows:Object.values(sheets).reduce((a,s)=>a+s.rows.length,0),note:"نسخة محلية تجريبية من بيانات الواجهة الحالية",sheets};
}
async function downloadAdminBackup(format="json"){
 if(state.user?.role!=="admin"){toast("النسخة الاحتياطية لقاعدة البيانات لمدير النظام فقط");return false}
 if(state.demoBrowse){toast("النسخة الاحتياطية متاحة بعد التفعيل لمدير النظام");return false}
 if(!await confirmModal("النسخة الاحتياطية","تنزيل نسخة احتياطية كاملة من قاعدة البيانات؟\nالملف يحتوي بيانات حساسة للعاملين والرواتب، احفظه في مكان آمن ولا ترسله لأحد.","تنزيل النسخة"))return false;
 try{
  toast("جارٍ تجهيز النسخة الاحتياطية…");
  const backup=apiMode()?await api("adminBackup",{format}):localBackupPayload();
  const stamp=today()+"-"+new Date().toTimeString().slice(0,5).replace(":","");
  if(format==="excel")downloadBlob("hr-database-backup-"+stamp+".xls",backupToExcelXml(backup),"application/vnd.ms-excel;charset=utf-8");
  else downloadBlob("hr-database-backup-"+stamp+".json",JSON.stringify(backup,null,2),"application/json;charset=utf-8");
  audit("نسخة احتياطية لقاعدة البيانات","النظام","",format);
  toast("تم تنزيل النسخة الاحتياطية: "+(backup.sheet_count||0)+" ورقة • "+(backup.total_rows||0)+" صف");return true;
 }catch(err){toast(err.message||"تعذر تجهيز النسخة الاحتياطية");return false}
}

function downloadBackup(){return downloadAdminBackup("json")}
function downloadEmployeeTemplate(){const fields=MODULES.employees.fields;downloadBlob("قالب-استيراد-الموظفين.csv","\ufeff"+fields.map(f=>f.label).join(",")+"\n"+fields.map(f=>f.key==="branch"?"الفرع الرئيسي":f.key==="employment_status"?"نشط":"").join(","),"text/csv;charset=utf-8");toast("تم تنزيل قالب الاستيراد")}
function isDemoEmployee(e){return e.is_demo==="نعم"||e.is_demo===true||/^emp\d+$/.test(String(e.id||""))||String(e.notes||"").includes("بيانات تجريبية")}
async function bulkDeleteEmployees(demoOnly){
 if(state.user?.role!=="admin"){toast("الحذف الجماعي للمدير فقط");return}
 const targets=(state.data.employees||[]).filter(e=>!demoOnly||isDemoEmployee(e));
 if(!targets.length){toast(demoOnly?"لا يوجد موظفون تجريبيون":"لا يوجد موظفون");return}
 const phrase=demoOnly?"احذف التجريبيين":"حذف الكل";
 const typed=await promptModal("تأكيد الحذف الجماعي",(demoOnly?"سيتم حذف ":"سيتم حذف كل ")+targets.length+" موظف وكل سجلاتهم المرتبطة.\nستنزل نسخة احتياطية JSON أولًا.\nللتأكيد اكتب: "+phrase);
 if(typed!==phrase){toast("ألغي الحذف");return}
 if(!(await downloadBackup())){toast("ألغي الحذف: لم تكتمل النسخة الاحتياطية");return}
 const ids=new Set(targets.map(e=>e.id));
 const related=["dependents","contracts","iqamas","work_permits","passports","gov_tasks","gosi","medical","attendance","leaves","overtime","payroll","loans","eosb","discipline","evaluations","documents","alerts"];
 try{
  if(apiMode()){
   for(const key of related)for(const r of [...(state.data[key]||[])].filter(r=>ids.has(r.employee_id)))await api("delete",{collection:key,id:r.id});
   for(const e of targets)await api("delete",{collection:"employees",id:e.id});
  }
  related.forEach(key=>state.data[key]=(state.data[key]||[]).filter(r=>!ids.has(r.employee_id)));
  state.data.employees=(state.data.employees||[]).filter(e=>!ids.has(e.id));
  if(!apiMode()){audit(demoOnly?"حذف الموظفين التجريبيين":"حذف كل الموظفين","ملفات العاملين","",targets.length+" موظف");saveDemo()}
  toast("تم حذف "+targets.length+" موظف");render();
 }catch(err){toast("تعذر إكمال الحذف: "+err.message)}
}
function normHeader(v){return String(v??"").trim().toLowerCase().replace(/[إأآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[\s_\-\/()]+/g,"")}
const EMP_SYNONYMS={employee_no:["الرقم الوظيفي","رقم الموظف","كود الموظف","employee_no","employeeno","id"],name_ar:["الاسم بالعربية","الاسم","اسم الموظف","الاسم الكامل","name_ar","name"],name_en:["الاسم بالإنجليزية","name_en","englishname"],nationality:["الجنسية","nationality"],is_saudi:["سعودي؟","سعودي","is_saudi"],gender:["الجنس","gender"],birth_date:["تاريخ الميلاد","birth_date","dateofbirth"],national_id:["الهوية / الإقامة","رقم الهوية","رقم الإقامة","الهوية","الإقامة","national_id","iqama"],passport_no:["رقم الجواز","الجواز","passport_no","passport"],mobile:["الجوال","رقم الجوال","الهاتف","mobile","phone"],email:["البريد","البريد الإلكتروني","email"],branch:["الفرع","branch","المدرسة"],department:["الإدارة / القسم","القسم","الإدارة","department"],job:["المسمى الوظيفي","الوظيفة","المهنة","job","position"],manager:["المدير المباشر","المدير","manager"],hire_date:["تاريخ التعيين","تاريخ المباشرة","hire_date"],employment_status:["حالة العمل","الحالة","employment_status"],basic_salary:["الراتب الأساسي","الأساسي","basic_salary","salary"],housing:["بدل السكن","السكن","housing"],transport:["بدل النقل","النقل","transport"],other_allowances:["بدلات أخرى","البدلات","other_allowances"],iban_last4:["آخر 4 من الآيبان","الآيبان","iban_last4","iban"],notes:["ملاحظات","notes"]};
function autoMap(header){const n=normHeader(header);for(const f of MODULES.employees.fields){if(normHeader(f.key)===n||normHeader(f.label)===n)return f.key;if((EMP_SYNONYMS[f.key]||[]).some(x=>normHeader(x)===n))return f.key}return ""}
function excelDate(v){const n=Number(v);if(!Number.isFinite(n)||n<20000||n>80000)return v;return new Date(Date.UTC(1899,11,30)+n*86400000).toISOString().slice(0,10)}
async function parseXLSX(file){
 const buf=new Uint8Array(await file.arrayBuffer()),dv=new DataView(buf.buffer);
 let eocd=-1;for(let i=buf.length-22;i>=0;i--){if(dv.getUint32(i,true)===0x06054b50){eocd=i;break}}
 if(eocd<0)throw new Error("ملف Excel غير صالح");
 const count=dv.getUint16(eocd+10,true);let off=dv.getUint32(eocd+16,true);const files={};
 for(let i=0;i<count;i++){const method=dv.getUint16(off+10,true),size=dv.getUint32(off+20,true),nlen=dv.getUint16(off+28,true),elen=dv.getUint16(off+30,true),clen=dv.getUint16(off+32,true),local=dv.getUint32(off+42,true),name=new TextDecoder().decode(buf.slice(off+46,off+46+nlen));files[name]={method,size,local};off+=46+nlen+elen+clen}
 async function read(name){const f=files[name];if(!f)return "";const nlen=dv.getUint16(f.local+26,true),elen=dv.getUint16(f.local+28,true),start=f.local+30+nlen+elen,data=buf.slice(start,start+f.size);if(f.method===0)return new TextDecoder().decode(data);if(f.method!==8||typeof DecompressionStream==="undefined")throw new Error("متصفحك لا يدعم قراءة Excel، احفظ الملف CSV");const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));return await new Response(stream).text()}
 const shared=[];const ss=await read("xl/sharedStrings.xml");
 if(ss){const doc=new DOMParser().parseFromString(ss,"application/xml");[...doc.getElementsByTagName("si")].forEach(si=>shared.push([...si.getElementsByTagName("t")].map(t=>t.textContent).join("")))}
 const sheetName=Object.keys(files).filter(n=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0];
 const xml=await read(sheetName);if(!xml)throw new Error("لا توجد ورقة بيانات في Excel");
 const doc=new DOMParser().parseFromString(xml,"application/xml"),grid=[];
 [...doc.getElementsByTagName("row")].forEach(row=>{const vals=[];[...row.getElementsByTagName("c")].forEach(c=>{const ref=c.getAttribute("r")||"",letters=ref.replace(/\d/g,"");let col=0;for(const ch of letters)col=col*26+(ch.charCodeAt(0)-64);col--;const t=c.getAttribute("t");let v="";if(t==="inlineStr")v=[...c.getElementsByTagName("t")].map(x=>x.textContent).join("");else{const raw=c.getElementsByTagName("v")[0]?.textContent||"";v=t==="s"?shared[Number(raw)]||"":raw}vals[col]=v});grid.push(vals)});
 const head=(grid.shift()||[]).map(x=>String(x??"").trim());
 return grid.filter(r=>r.some(x=>String(x??"").trim())).map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]??""])));
}
function openEmployeeImport(rows,fileName){
 if(!rows.length){toast("لا توجد صفوف للاستيراد");return}
 const headers=Object.keys(rows[0]),fields=MODULES.employees.fields;
 $("#modalTitle").textContent="مطابقة أعمدة استيراد الموظفين";
 $("#modalBody").innerHTML=`<p class="muted">الملف: ${esc(fileName)} • ${rows.length} صف. راجع مطابقة كل عمود، واختر «تجاهل» لما لا تريده. يفضل تنزيل نسخة احتياطية قبل الاستيراد.</p>
 <div class="mapping-wrap"><table><thead><tr><th>عمود الملف</th><th>أول قيمة</th><th>حقل المنصة</th></tr></thead><tbody>
 ${headers.map((h,i)=>`<tr><td><b>${esc(h)}</b></td><td>${esc(rows[0][h])}</td><td><select data-map="${i}"><option value="">تجاهل</option>${fields.map(f=>`<option value="${f.key}" ${autoMap(h)===f.key?"selected":""}>${esc(f.label)}</option>`).join("")}</select></td></tr>`).join("")}
 </tbody></table></div>
 <div class="form-grid" style="margin-top:1rem"><label>عند تكرار الرقم الوظيفي أو الهوية أو الجوال<select id="dupMode"><option value="skip">تخطي المكرر</option><option value="update">تحديث الموجود</option></select></label></div>
 <div class="form-actions"><button class="btn" id="importBackup">نسخة احتياطية أولًا</button><button class="btn primary" id="confirmImport">استيراد الموظفين</button><button class="btn" id="cancelImport">إلغاء</button></div>`;
 $("#modal").classList.remove("hidden");
 $("#cancelImport").onclick=closeModal;$("#importBackup").onclick=downloadBackup;
 $("#confirmImport").onclick=async()=>{
  const mapping=headers.map((h,i)=>[h,$('[data-map="'+i+'"]').value]).filter(x=>x[1]);
  if(!mapping.some(x=>x[1]==="name_ar")){toast("لازم مطابقة عمود الاسم بالعربية");return}
  let ok=0,skip=0,err=0;const dup=$("#dupMode").value;const seenInFile=new Set();
  for(const r of rows){
   const obj={branch:"الفرع الرئيسي",employment_status:"نشط",is_demo:"لا"};
   mapping.forEach(([h,k])=>{let v=r[h];const f=fields.find(x=>x.key===k);if(f?.type==="date")v=excelDate(v);if(f&&(f.type==="money"||f.type==="number"))v=Number(String(v??"").replace(/[^0-9.\-]/g,"")||0);obj[k]=typeof v==="string"?v.trim():v});
   if(!obj.name_ar){skip++;continue}
   if(!obj.is_saudi)obj.is_saudi=/سعود/.test(obj.nationality||"")?"نعم":"لا";
   if(obj.iban_last4)obj.iban_last4=String(obj.iban_last4).replace(/\s/g,"").slice(-4);
   const fileKeys=EMP_DUP_FIELDS.map(([f])=>normEmpKey(f,obj[f])?f+":"+normEmpKey(f,obj[f]):"").filter(Boolean);const dupInFile=fileKeys.some(k=>seenInFile.has(k));fileKeys.forEach(k=>seenInFile.add(k));const existing=findDuplicateEmployee(obj)?.hit;if(dupInFile&&!existing&&dup==="skip"){skip++;continue}
   if(existing&&dup==="skip"){skip++;continue}
   obj.id=existing?existing.id:uid("emp");
   try{await saveRow("employees",{...(existing||{}),...obj},false);ok++}catch(e){err++}
  }
  audit("استيراد موظفين","ملفات العاملين","",ok+" من "+fileName+"، تخطي "+skip+"، أخطاء "+err);
  if(!apiMode())saveDemo();
  closeModal();toast("تم استيراد "+ok+" موظف، تخطي "+skip+(err?"، أخطاء "+err:""));render();
 };
}
async function importFile(file){
 const key=state.importModule;let rows;
 try{rows=file.name.toLowerCase().endsWith(".xlsx")?await parseXLSX(file):file.name.toLowerCase().endsWith(".json")?JSON.parse(await file.text()):parseCSV(await file.text())}catch(e){toast("تعذر قراءة الملف: "+e.message);return}
 if(!Array.isArray(rows)){toast("الملف يجب أن يحتوي قائمة سجلات");return}
 if(key==="employees"){openEmployeeImport(rows,file.name);return}
 let ok=0;for(const r of rows){const obj={...r,id:r.id||uid(key.slice(0,3))};MODULES[key].fields.forEach(f=>{if((f.type==="money"||f.type==="number")&&obj[f.key]!==undefined)obj[f.key]=Number(obj[f.key]||0)});await saveRow(key,obj,false);ok++}
 audit("استيراد",MODULES[key].title,"",ok+" سجل من "+file.name);toast("تم استيراد "+ok+" سجل");render();
}
async function generatePayroll(){
 const period=await promptModal("توليد مسير الرواتب","شهر المسير بصيغة YYYY-MM",today().slice(0,7));if(!period)return;
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)){toast("صيغة الشهر غير صحيحة، استخدم YYYY-MM");return}
 if((state.data.payroll||[]).some(r=>r.period===period)){toast("يوجد مسير لهذا الشهر، لن تتم إعادة توليده حتى لا تتكرر السجلات");return}
 for(const e of (state.data.employees||[]).filter(x=>x.employment_status==="نشط")){
  const ot=(state.data.overtime||[]).filter(x=>x.employee_id===e.id&&String(x.date).startsWith(period)&&x.status==="معتمد").reduce((s,x)=>s+Number(x.amount||0),0);
  const loan=(state.data.loans||[]).find(x=>x.employee_id===e.id&&x.status==="نشط"&&(!x.start_period||x.start_period<=period));const loanDeduction=loan?Math.min(Number(loan.installment||0),Math.max(Number(loan.balance||0),0)):0;
  const wage=Math.min(Number(e.basic_salary||0)+Number(e.housing||0),45000),gosi=e.is_saudi==="نعم"?Math.round(wage*setting("gosi_saudi_employee_rate",9.75)/100):0;
  const gross=Number(e.basic_salary||0)+Number(e.housing||0)+Number(e.transport||0)+Number(e.other_allowances||0)+ot;
  const deductions=gosi+loanDeduction;
  await saveRow("payroll",{id:uid("pay"),period,employee_id:e.id,basic:e.basic_salary,housing:e.housing,transport:e.transport,other_allowances:e.other_allowances,overtime_amount:ot,bonus:0,absence_deduction:0,gosi_employee:gosi,loan_deduction:loanDeduction,other_deductions:0,gross,net:gross-deductions,iban_last4:e.iban_last4,wps_status:"جاهز للرفع",status:"مسودة"},false);
 }
 toast("تم توليد مسير "+period);render();
}

function permSummary(u){if(u.role==="admin")return "كل الأقسام: عرض وتعديل";const p=parsePerms(u.permissions)||defaultPerms(u.role),e=Object.values(p).filter(v=>v==="edit").length,v=Object.values(p).filter(v=>v==="view").length;return e+" تعديل • "+v+" عرض فقط"}

let lastGeneratedPins={};
function empAccountUser(empId){return (state.data.users||[]).find(u=>u.role==="employee"&&String(u.employee_id)===String(empId))}
function genPin(){const a=new Uint32Array(1);crypto.getRandomValues(a);return String(100000+(a[0]%900000))}
async function generateEmployeeAccounts(){
 if(!await confirmModal("حسابات الموظفين","توليد حساب اطلاع فقط لكل موظف نشط ليس له حساب، برقم سري مولّد؟ ستظهر الأرقام مرة واحدة للبطاقات والواتساب.","توليد الحسابات"))return;
 try{
  let created=[];
  if(apiMode()){const r=await api("generateEmployeeAccounts",{});created=r.created||[];const boot=await api("bootstrap",{});state.data=boot.data||boot}
  else{const users=state.data.users=state.data.users||[];(state.data.employees||[]).filter(e=>e.employment_status==="نشط"&&!empAccountUser(e.id)).forEach(e=>{let username=String(e.employee_no||e.national_id||e.mobile||e.id).trim();if(users.some(u=>u.username.toLowerCase()===username.toLowerCase()))username=username+"-"+String(e.id).slice(-4);const pin=genPin();const u={id:uid("usr"),username,display_name:e.name_ar,role:"employee",employee_id:e.id,branch_scope:e.branch||"الكل",department_scope:e.department||"الكل",permissions:JSON.stringify(defaultPerms("employee")),last_login_at:"",status:"نشط",demo_password:pin};users.unshift(u);created.push({user_id:u.id,employee_id:e.id,username,pin,name:e.name_ar})});saveDemo()}
  created.forEach(c=>lastGeneratedPins[c.user_id]=c.pin);
  toast(created.length?"تم توليد "+created.length+" حساب موظف":"كل الموظفين النشطين لديهم حسابات");
  render();if(created.length)printEmployeeCards(created.map(c=>c.user_id));
 }catch(err){toast(err.message)}
}
async function resetEmployeePin(userId){
 const u=(state.data.users||[]).find(x=>x.id===userId);if(!u)return;
 if(!await confirmModal("رقم سري جديد","توليد رقم سري جديد للموظف "+(u.display_name||u.username)+"؟ سيتوقف الرقم القديم فورًا.","توليد"))return;
 try{let pin;if(apiMode()){const r=await api("resetEmployeePin",{id:userId});pin=r.pin}else{pin=genPin();u.demo_password=pin;saveDemo()}
 lastGeneratedPins[userId]=pin;toast("الرقم السري الجديد: "+pin+" — أرسله واتساب أو اطبع البطاقة الآن");render()}catch(err){toast(err.message)}
}
function employeeLoginMessage(u,pin){
 const e=(state.data.employees||[]).find(x=>x.id===u.employee_id)||{};
 const contacts=String((state.data.settings||[]).find(x=>x.key==="hr_contacts")?.value||"").trim();
 return "السلام عليكم "+(e.name_ar||u.display_name||"")+"\nبيانات دخولك لنظام شؤون العاملين (اطلاع على بياناتك فقط):\nاسم المستخدم: "+u.username+"\nالرقم السري: "+pin+"\nيمكنك الدخول أيضًا برقم الهوية أو رقم الجوال مع الرقم السري.\nالرابط: "+location.origin+location.pathname+(contacts?"\nلأي مشكلة تواصل مع شؤون العاملين:\n"+contacts:"")+"\nحافظ على الرقم السري ولا تشاركه مع أحد.";
}
async function sendEmployeeWhatsApp(userId){
 const u=(state.data.users||[]).find(x=>x.id===userId);if(!u)return;
 const sender=waSenderNumber();if(!sender){toast("لا يوجد رقم واتساب إرسال للشركة، لابد من إضافته أولًا من إعدادات الشركة قبل الإرسال");return}
 const pin=lastGeneratedPins[userId];if(!pin){toast("الرقم السري لا يظهر إلا عند التوليد؛ اضغط «رقم سري جديد» أولًا ثم أرسل واتساب");return}
 const e=(state.data.employees||[]).find(x=>x.id===u.employee_id)||{};
 const mobile=String(e.mobile||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[\s\-()]/g,"");
 const m=mobile.match(/^(?:\+?966|00966|0)?(5\d{8})$/);if(!m){toast("رقم جوال الموظف غير صحيح أو غير محفوظ");return}
 const msg=employeeLoginMessage(u,pin);
 try{await saveRow("whatsapp",{id:uid("wa"),employee_id:e.id||"",template:"بيانات دخول موظف",recipient_name:e.name_ar||u.display_name,mobile:"+966"+m[1],message:msg.replace(pin,"******"),status:"أُرسل يدويًا",sent_by:state.user.username,created_at:new Date().toLocaleString("ar-SA-u-nu-latn")},false)}catch(err){toast(err.message);return}
 window.open("https://wa.me/966"+m[1]+"?text="+encodeURIComponent(msg),"_blank","noopener");
 toast("افتح واتساب من حساب الشركة "+sender+" واضغط إرسال");
}
function printEmployeeCards(userIds){
 const users=(state.data.users||[]).filter(u=>u.role==="employee"&&(!userIds||userIds.includes(u.id)));
 if(!users.length){toast("لا توجد حسابات موظفين للطباعة");return}
 const cards=users.map(u=>{const e=(state.data.employees||[]).find(x=>x.id===u.employee_id)||{};const pin=lastGeneratedPins[u.id]||"•••••• (ولّد رقمًا جديدًا لإظهاره)";return `<div style="border:2px solid #14532d;border-radius:12px;padding:14px;break-inside:avoid"><b>حساب موظف — اطلاع فقط</b><br>${esc(e.name_ar||u.display_name||"")}<br>القسم: ${esc(e.department||"—")}<br>اسم المستخدم: <b dir="ltr">${esc(u.username)}</b><br>الرقم السري: <b dir="ltr">${esc(pin)}</b><br><small>الدخول أيضًا برقم الهوية أو الجوال. لا تشارك الرقم السري.</small></div>`}).join("");
 const w=window.open("","_blank");if(!w){toast("اسمح بالنوافذ المنبثقة لطباعة البطاقات");return}
 w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>بطاقات حسابات الموظفين</title><style>body{font-family:Tahoma,Arial;padding:16px}.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}@media print{button{display:none}}</style></head><body><h2>بطاقات حسابات الموظفين</h2><button onclick="print()">طباعة</button><div class="grid">${cards}</div></body></html>`);w.document.close();
}
function hrContactsHtml(){
 const raw=String((state.data.settings||[]).find(x=>x.key==="hr_contacts")?.value||"").trim();
 if(!raw)return `<div class="card" style="margin-top:1rem"><h3>📞 التواصل مع شؤون العاملين</h3><p class="muted">حسابك للاطلاع فقط دون تعديل. إذا وجدت مشكلة في بياناتك تواصل مع شؤون العاملين.</p></div>`;
 const rows=raw.split(/\n+/).map(line=>{const m=line.match(/(05\d{8}|\+?9665\d{8})/);const num=m?m[1].replace(/^\+?966/,"0"):"";const label=line.replace(/[:：]?\s*(05\d{8}|\+?9665\d{8})/,"").trim()||"شؤون العاملين";return num?`<p><b>${esc(label)}</b> <span dir="ltr">${esc(num)}</span> <a class="btn small" href="tel:${esc(num)}">اتصال</a> <a class="btn small" target="_blank" rel="noopener" href="https://wa.me/966${esc(num.slice(1))}">واتساب</a></p>`:`<p>${esc(line)}</p>`}).join("");
 return `<div class="card" style="margin-top:1rem"><h3>📞 التواصل مع شؤون العاملين</h3><p class="muted">حسابك للاطلاع فقط دون تعديل. إذا وجدت مشكلة في بياناتك تواصل معنا:</p>${rows}</div>`;
}
function renderUsers(){
 if(state.user.role!=="admin"){$("#content").innerHTML=`<div class="card empty">قسم مديري النظام والصلاحيات للمدير فقط.</div>`;return}
 const rows=filteredRows("users"),audits=(state.data.audit||[]).slice(0,12);
 const identity=currentIdentity();
 $("#content").innerHTML=`<div class="card" style="margin-bottom:1rem"><h3>👥 الموظفون المكررون</h3><p class="muted">لمدير النظام فقط: كشف النسخ المكررة بالرقم الوظيفي أو الهوية أو الجوال ودمجها مع الإبقاء على السجل الأكمل ونقل السجلات المرتبطة وحذف النسخ حذفًا ناعمًا مسجلًا في التدقيق.</p><div class="toolbar"><button class="btn primary" id="dupEmployeesBtn">🔍 فحص الموظفين المكررين</button></div></div><div class="card" style="margin-bottom:1rem"><h3>💾 النسخة الاحتياطية لقاعدة البيانات</h3><p class="muted">لمدير النظام فقط: تنزيل نسخة كاملة من كل أوراق قاعدة البيانات شاملة السجلات المحذوفة ناعمًا، دون تجزئات كلمات المرور أو الجلسات. الملف حساس (عاملون ورواتب) فاحفظه في مكان آمن ولا ترسله لأحد. تُسجَّل كل عملية تنزيل في سجل التدقيق.</p><div class="toolbar"><button class="btn primary" id="dbBackupJsonBtn">⬇ نسخة JSON كاملة</button><button class="btn" id="dbBackupExcelBtn">⬇ نسخة Excel كاملة</button></div></div><div class="card" style="margin-bottom:1rem"><h3>🧑‍💼 حسابات الموظفين (اطلاع فقط)</h3><p class="muted">حساب لكل موظف نشط: اسم المستخدم هو الرقم الوظيفي، والدخول أيضًا برقم الهوية أو الجوال مع الرقم السري المولّد (6 أرقام، يظهر مرة واحدة). الموظف يرى بياناته فقط دون تعديل، ومشكلته يتواصل بها مع شؤون العاملين.</p><div class="toolbar"><button class="btn primary" id="genEmpAccountsBtn">🔢 توليد حسابات الموظفين الناقصة</button><button class="btn" id="printEmpCardsBtn">🪪 طباعة بطاقات الحسابات</button></div><label style="display:block;margin-top:.7rem">أرقام شؤون العاملين للتواصل (سطر لكل رقم، تظهر للموظف في «حسابي»)<textarea id="hrContacts" rows="2" style="width:100%" placeholder="شؤون العاملين: 05xxxxxxxx">${esc((state.data.settings||[]).find(x=>x.key==="hr_contacts")?.value||"")}</textarea></label><button class="btn" id="saveHrContacts">حفظ أرقام التواصل</button></div><div class="card" style="margin-bottom:1rem"><h3>🖐 ربط جهاز البصمة ZKTeco MB10</h3><p class="muted">الجهاز على شبكة المدرسة الداخلية، والموقع لا يصله مباشرة: وسيط صغير على كمبيوتر داخل المدرسة (مكتبك أو مسؤول شؤون العاملين) يقرأ البصمات كل 5 دقائق ويرفعها هنا. املأ الإعدادات الآن، وبكرة لما يتوفر IP الجهاز نكمل الربط. رقم كل موظف على الجهاز يُكتب في ملفه «رقم الموظف على جهاز البصمة».</p><div class="form-grid"><label>IP جهاز البصمة<input id="fpIp" dir="ltr" placeholder="192.168.1.201" value="${esc((state.data.settings||[]).find(x=>x.key==="fingerprint_ip")?.value||"")}"></label><label>المنفذ<input id="fpPort" dir="ltr" type="number" value="${esc((state.data.settings||[]).find(x=>x.key==="fingerprint_port")?.value||"4370")}"></label><label>بداية الدوام<input id="fpStart" type="time" value="${esc((state.data.settings||[]).find(x=>x.key==="work_start")?.value||"07:00")}"></label><label>سماحية التأخير (دقيقة)<input id="fpGrace" type="number" min="0" value="${esc((state.data.settings||[]).find(x=>x.key==="grace_minutes")?.value||"10")}"></label></div><div class="toolbar" style="margin-top:.6rem"><button class="btn primary" id="saveFpBtn">حفظ إعدادات البصمة</button><button class="btn" id="fpTokenBtn">🔑 توليد رمز الوسيط</button><button class="btn" id="fpTestBtn">اختبار جاهزية الربط</button></div><p class="muted" id="fpStatus">حالة المزامنة: ${esc((state.data.settings||[]).find(x=>x.key==="fingerprint_last_sync")?.value||"لم تتم مزامنة بعد — بانتظار تشغيل الوسيط على كمبيوتر المدرسة")}</p></div><div class="card identity-card" style="margin-bottom:1rem"><h3>🏢 إعدادات الشركة والهوية</h3>
 <p class="muted">هذه الإعدادات تجعل النسخة صالحة لأي شركة: تنعكس على صفحة الدخول والقائمة والطباعة والبروشور ورسائل واتساب. تُحفظ في إعدادات الخادم وفي هذا المتصفح لتظهر قبل تسجيل الدخول.</p>
 <div class="identity-layout">
  <div class="identity-preview"><div class="school-logo identity-logo"><span class="school-logo-img" role="img" aria-label="شعار الشركة"></span></div><b data-company-name>${esc(identity.name)}</b><span data-company-slogan>${esc(identity.slogan)}</span><span class="muted" data-company-contact>${esc(identityContactText(identity))}</span></div>
  <div class="form-grid">
   <label>اسم الشركة<input id="identityName" required value="${esc(identity.name)}" placeholder="اسم الشركة"></label>
   <label>الشعار النصي<input id="identitySlogan" value="${esc(identity.slogan)}" placeholder="شعار الشركة"></label>
   <label>رابط الشعار (صورة)<input id="identityLogo" dir="ltr" value="${esc(identity.logo&&!identity.logo.startsWith("data:")?identity.logo:"")}" placeholder="https://…/logo.png"></label>
   <label>أو ارفع شعارًا من جهازك<input id="identityLogoFile" type="file" accept="image/*"></label>
   <label>الهاتف الثابت<input id="identityPhone" dir="ltr" inputmode="tel" value="${esc(identity.phone)}" placeholder="011xxxxxxx"></label>
   <label>جوال الشركة<input id="identityMobile" dir="ltr" inputmode="tel" value="${esc(identity.mobile)}" placeholder="05xxxxxxxx"></label>
   <label>رقم واتساب الشركة<input id="waSenderNumber" dir="ltr" inputmode="tel" value="${esc(identity.whatsapp)}" placeholder="05xxxxxxxx"></label>
   <label>عنوان الشركة<input id="identityAddress" value="${esc(identity.address||"")}" placeholder="المدينة، الحي، الشارع"></label>
   <label>بريد الشركة<input id="identityEmail" type="email" dir="ltr" value="${esc(identity.email||"")}" placeholder="info@company.sa"></label>
   <label>السجل التجاري<input id="identityCr" dir="ltr" value="${esc(identity.cr||"")}"></label>
   <label>الرقم الضريبي<input id="identityTax" dir="ltr" value="${esc(identity.tax_no||"")}"></label>
   <label>موقع الشركة<input id="identityWebsite" dir="ltr" value="${esc(identity.website||"")}" placeholder="https://…"></label>
  </div>
 </div>
 <div class="form-actions"><button class="btn primary" id="saveIdentity">حفظ إعدادات الشركة</button><button class="btn" id="resetIdentity" type="button">استعادة القيم العامة</button><a class="btn" href="brochure.html" target="_blank" rel="noopener">📄 معاينة البروشور</a></div>
 <p class="muted">رقم واتساب هنا هو نفسه رقم إرسال الشركة الذي تتحقق منه خدمات واتساب؛ بدونه تبقى الخدمات متوقفة. الإرسال الفعلي حاليًا يدوي عبر روابط واتساب، والإرسال التلقائي يحتاج تفعيل WhatsApp Business API. الشعار المرفوع كملف يُصغّر ويُحفظ في هذا المتصفح، ولظهوره على كل الأجهزة ضع رابط صورة مستضافة.</p></div><div class="toolbar"><input class="search" id="searchInput" placeholder="بحث باسم المستخدم أو الاسم أو الدور…" value="${esc(state.search)}"><div class="spacer"></div><button class="btn" id="exportBtn">تصدير CSV</button><button class="btn primary" id="addUserBtn">＋ إضافة مستخدم</button></div>
 <div class="grid kpi">${[["🔐","كل المستخدمين",(state.data.users||[]).length],["👑","مديرو نظام نشطون",(state.data.users||[]).filter(u=>u.role==="admin"&&u.status==="نشط").length],["✅","نشطون",(state.data.users||[]).filter(u=>u.status==="نشط").length],["⛔","موقوفون",(state.data.users||[]).filter(u=>u.status!=="نشط").length]].map(x=>`<div class="card kpi-card"><div class="icon">${x[0]}</div><b>${x[2]}</b><span>${x[1]}</span></div>`).join("")}</div>
 <div class="card" style="margin-top:1rem"><div class="toolbar"><b>${rows.length} مستخدم</b><span class="muted">الأدوار: مدير نظام، شؤون عاملين، رواتب، مدير قسم، مشاهد — والصلاحيات التفصيلية لكل قسم عرض/تعديل/منع، مع نطاق فرع وقسم.</span></div>
 ${rows.length?`<div class="table-wrap"><table><thead><tr><th>المستخدم</th><th>الاسم</th><th>الدور</th><th>النطاق</th><th>الصلاحيات</th><th>آخر دخول</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>
 ${rows.map(u=>`<tr><td><b dir="ltr">${esc(u.username)}</b>${u.id===state.user.id?' <span class="badge gold">أنت</span>':""}</td><td>${esc(u.display_name||"—")}</td><td><span class="badge ${u.role==="admin"?"gold":"blue"}">${esc(ROLE_LABELS[u.role]||u.role)}</span></td><td>${esc(u.branch_scope||"الكل")} / ${esc(u.department_scope||"الكل")}</td><td>${esc(permSummary(u))}</td><td>${esc(u.last_login_at||"لم يدخل بعد")}</td><td>${valueHtml("users",{key:"status"},u)}</td>
 <td><div class="actions"><button class="btn small" data-user-edit="${esc(u.id)}">تعديل والصلاحيات</button><button class="btn small" data-user-reset="${esc(u.id)}">إعادة كلمة المرور</button><button class="btn small" data-user-toggle="${esc(u.id)}">${u.status==="نشط"?"إيقاف":"تفعيل"}</button>${u.role==="employee"?`<button class="btn small" data-emp-pin="${esc(u.id)}">🔢 رقم سري جديد</button><button class="btn small" data-emp-wa="${esc(u.id)}">💬 واتساب البيانات</button><button class="btn small" data-emp-card="${esc(u.id)}">🪪 بطاقة</button>`:""}<button class="btn small danger" data-user-delete="${esc(u.id)}">حذف</button></div></td></tr>`).join("")}
 </tbody></table></div>`:`<div class="empty">لا يوجد مستخدمون مطابقون.</div>`}
 <p class="muted">كلمات المرور 6 حروف على الأقل وتُحفظ مجزأة في الخادم فقط. إيقاف أو حذف أو تغيير دور/صلاحيات أي مستخدم ينهي جلساته. لا يمكن إيقاف أو حذف نفسك أو آخر مدير نظام نشط.</p></div>
 <div class="card" style="margin-top:1rem"><h3>🧾 آخر نشاط في سجل التدقيق</h3>${audits.length?`<div class="table-wrap"><table><thead><tr><th>الوقت</th><th>المستخدم</th><th>الإجراء</th><th>القسم</th><th>التفاصيل</th></tr></thead><tbody>${audits.map(a=>`<tr><td>${esc(a.created_at||"")}</td><td>${esc(a.username||"")}</td><td>${esc(a.action||"")}</td><td>${esc(a.entity||"")}</td><td>${esc(String(a.details||"").slice(0,140))}</td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">لا نشاط مسجل بعد.</div>`}</div>`;
 const s=$("#searchInput");s.oninput=e=>{state.search=e.target.value;const pos=e.target.selectionStart;renderUsers();const n=$("#searchInput");n.focus();n.setSelectionRange(pos,pos)};
 $("#exportBtn").onclick=()=>exportCSV("users",rows.map(u=>({...u,role:ROLE_LABELS[u.role]||u.role,permissions:permSummary(u)})));
 const dupB=$("#dupEmployeesBtn");if(dupB)dupB.onclick=openDuplicateEmployees;const dbJ=$("#dbBackupJsonBtn");if(dbJ)dbJ.onclick=()=>downloadAdminBackup("json");const dbX=$("#dbBackupExcelBtn");if(dbX)dbX.onclick=()=>downloadAdminBackup("excel");
 $("#addUserBtn").onclick=()=>openUserForm(null);
 let uploadedLogo=identity.logo&&identity.logo.startsWith("data:")?identity.logo:"";
 $("#identityLogoFile").onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  if(!file.type.startsWith("image/")){toast("اختر ملف صورة للشعار");return}
  const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{try{const max=512,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);uploadedLogo=canvas.toDataURL("image/png");$("#identityLogo").value="";toast("تم تجهيز الشعار، اضغط حفظ إعدادات الشركة")}catch(err){toast("تعذر قراءة صورة الشعار")}URL.revokeObjectURL(url)};
  img.onerror=()=>{toast("تعذر قراءة صورة الشعار");URL.revokeObjectURL(url)};
  img.src=url;
 };
 $("#saveIdentity").onclick=async()=>{
  const name=$("#identityName").value.trim();
  if(!name){toast("اكتب اسم الشركة");return}
  const mobile=normalizeSaudiMobile($("#identityMobile").value);
  if(mobile===null){toast("اكتب جوال شركة سعودي صحيح بصيغة 05xxxxxxxx أو اتركه فارغًا");return}
  const whatsapp=normalizeSaudiMobile($("#waSenderNumber").value);
  if(whatsapp===null){toast("اكتب رقم واتساب سعودي صحيح بصيغة 05xxxxxxxx أو اتركه فارغًا");return}
  const phone=normalizePhone($("#identityPhone").value);
  if(phone===null){toast("اكتب هاتفًا ثابتًا صحيحًا بالأرقام أو اتركه فارغًا");return}
  const logo=$("#identityLogo").value.trim()||uploadedLogo;
  if(logo&&!/^(https:\/\/|data:image\/|assets\/|\.\/)/.test(logo)){toast("رابط الشعار يجب أن يبدأ بـ https:// أو يكون ملفًا مرفوعًا");return}
  const id={name,slogan:$("#identitySlogan").value.trim(),logo,phone,mobile,whatsapp,address:$("#identityAddress").value.trim(),email:$("#identityEmail").value.trim(),cr:$("#identityCr").value.trim(),tax_no:$("#identityTax").value.trim(),website:$("#identityWebsite").value.trim()};
  const backendError=await saveIdentitySettings(id);
  if(backendError)toast("حُفظت الهوية في هذا المتصفح، لكن تعذر حفظها في الخادم: "+backendError);
  else toast("تم حفظ إعدادات الشركة وانعكست على الواجهة والطباعة والبروشور");
  render();
 };
 $("#resetIdentity").onclick=async()=>{
  if(!await confirmModal("استعادة الهوية","استعادة اسم وشعار وهواتف عامة؟ سيُمسح رقم واتساب الشركة وتتوقف خدمات واتساب حتى إدخاله من جديد.","استعادة"))return;
  const backendError=await saveIdentitySettings(configIdentity());
  toast(backendError?"استُعيدت القيم العامة في هذا المتصفح، لكن تعذر حفظها في الخادم: "+backendError:"تمت استعادة القيم العامة");
  render();
 };
 $$("[data-user-edit]").forEach(b=>b.onclick=()=>openUserForm((state.data.users||[]).find(u=>u.id===b.dataset.userEdit)));
 $$("[data-user-reset]").forEach(b=>b.onclick=()=>resetUserPassword((state.data.users||[]).find(u=>u.id===b.dataset.userReset)));
 const genBtn=$("#genEmpAccountsBtn");if(genBtn)genBtn.onclick=generateEmployeeAccounts;
 const printBtn=$("#printEmpCardsBtn");if(printBtn)printBtn.onclick=()=>printEmployeeCards();
 const saveContacts=$("#saveHrContacts");if(saveContacts)saveContacts.onclick=async()=>{const value=$("#hrContacts").value.trim();const old=(state.data.settings||[]).find(x=>x.key==="hr_contacts");try{await saveRow("settings",{id:old?.id||uid("set"),key:"hr_contacts",value,effective_from:today(),description:"أرقام شؤون العاملين للتواصل"},false);toast("تم حفظ أرقام شؤون العاملين");render()}catch(err){toast(err.message)}};
 const saveFp=$("#saveFpBtn");if(saveFp)saveFp.onclick=async()=>{const ip=$("#fpIp").value.trim();if(ip&&!/^(\d{1,3}\.){3}\d{1,3}$/.test(ip)){toast("اكتب IP صحيحًا للجهاز مثل 192.168.1.201");return}try{for(const [k,val,desc] of [["fingerprint_ip",ip,"IP جهاز البصمة MB10"],["fingerprint_port",$("#fpPort").value||"4370","منفذ جهاز البصمة"],["work_start",$("#fpStart").value||"07:00","بداية الدوام"],["grace_minutes",$("#fpGrace").value||"10","سماحية التأخير بالدقائق"]]){const old=(state.data.settings||[]).find(x=>x.key===k);await saveRow("settings",{id:old?.id||uid("set"),key:k,value:String(val),effective_from:today(),description:desc},false)}toast("تم حفظ إعدادات البصمة");render()}catch(err){toast(err.message)}};
 const fpTok=$("#fpTokenBtn");if(fpTok)fpTok.onclick=async()=>{if(!await confirmModal("رمز وسيط البصمة","توليد رمز جديد؟ الرمز القديم سيتوقف، وسيظهر الرمز مرة واحدة لنسخه في إعدادات الوسيط على كمبيوتر المدرسة.","توليد الرمز"))return;try{let token;if(apiMode()){token=(await api("fingerprintToken",{})).token}else{token="fp_"+Array.from(crypto.getRandomValues(new Uint8Array(18))).map(b=>b.toString(16).padStart(2,"0")).join("");const old=(state.data.settings||[]).find(x=>x.key==="fingerprint_agent_token");await saveRow("settings",{id:old?.id||uid("set"),key:"fingerprint_agent_token",value:token,effective_from:today(),description:"رمز وسيط البصمة (تجريبي محلي)"},false)}await promptModal("رمز الوسيط — انسخه الآن","الصقه في config.json على كمبيوتر المدرسة. لن يظهر مرة أخرى.",token)}catch(err){toast(err.message)}};
 const fpTest=$("#fpTestBtn");if(fpTest)fpTest.onclick=()=>{const ip=$("#fpIp").value.trim(),last=(state.data.settings||[]).find(x=>x.key==="fingerprint_last_sync")?.value||"";toast(!ip?"أدخل IP جهاز البصمة أولًا ثم احفظ":last?"الإعدادات جاهزة وآخر مزامنة: "+last:"الإعدادات محفوظة ("+ip+") — الاختبار الحقيقي من كمبيوتر المدرسة: ping "+ip+" ثم تشغيل الوسيط، لأن الموقع لا يصل لشبكة المدرسة الداخلية")};
 $$("[data-emp-pin]").forEach(b=>b.onclick=()=>resetEmployeePin(b.dataset.empPin));
 $$("[data-emp-wa]").forEach(b=>b.onclick=()=>sendEmployeeWhatsApp(b.dataset.empWa));
 $$("[data-emp-card]").forEach(b=>b.onclick=()=>printEmployeeCards([b.dataset.empCard]));
 $$("[data-user-toggle]").forEach(b=>b.onclick=()=>toggleUser((state.data.users||[]).find(u=>u.id===b.dataset.userToggle)));
 $$("[data-user-delete]").forEach(b=>b.onclick=()=>deleteUser((state.data.users||[]).find(u=>u.id===b.dataset.userDelete)));
}
function scopeOptions(key,current){const vals=[...new Set((state.data.employees||[]).map(e=>e[key]).filter(Boolean))];return ["الكل",...vals.filter(v=>v!=="الكل")].map(v=>`<option ${String(current||"الكل")===v?"selected":""}>${esc(v)}</option>`).join("")}
function openUserForm(u){
 const isNew=!u,role=u?.role||"hr",perms=parsePerms(u?.permissions)||defaultPerms(role);
 $("#modalTitle").textContent=isNew?"إضافة مستخدم":"تعديل المستخدم والصلاحيات";
 $("#modalBody").innerHTML=`<form id="userForm"><div class="form-grid">
 <label>اسم المستخدم<input name="username" dir="ltr" required value="${esc(u?.username||"")}" placeholder="مثال: hr.madinah"></label>
 <label>الاسم المعروض<input name="display_name" required value="${esc(u?.display_name||"")}"></label>
 <label>الدور<select name="role" id="userRole">${Object.entries(ROLE_LABELS).map(([k,v])=>`<option value="${k}" ${role===k?"selected":""}>${v}</option>`).join("")}</select></label>
 <label>الموظف المرتبط (لحساب موظف)<select name="employee_id"><option value="">غير مرتبط</option>${(state.data.employees||[]).map(e=>`<option value="${esc(e.id)}" ${u?.employee_id===e.id?"selected":""}>${esc(e.name_ar)} - ${esc(e.employee_no)}</option>`).join("")}</select></label>
 <label>الحالة<select name="status"><option ${u?.status!=="موقوف"?"selected":""}>نشط</option><option ${u?.status==="موقوف"?"selected":""}>موقوف</option></select></label>
 <label>نطاق الفرع<select name="branch_scope">${scopeOptions("branch",u?.branch_scope)}</select></label>
 <label>نطاق القسم<select name="department_scope">${scopeOptions("department",u?.department_scope)}</select></label>
 ${isNew?`<label>كلمة المرور (6 حروف على الأقل)<input name="password" type="password" minlength="6" required autocomplete="new-password"></label><label>تأكيد كلمة المرور<input name="password2" type="password" minlength="6" required autocomplete="new-password"></label>`:`<p class="muted">لتغيير كلمة المرور استخدم زر «إعادة كلمة المرور» في القائمة.</p>`}
 </div>
 <h3 style="margin:1rem 0 .4rem">الصلاحيات التفصيلية لكل قسم</h3>
 <p class="muted">مدير النظام له كل الصلاحيات دائمًا. تغيير الدور يملأ الصلاحيات الافتراضية، وبعدها عدّل أي قسم: منع / عرض فقط / عرض وتعديل. قسم مديري النظام نفسه للمدير فقط مهما اخترت.</p>
 <div class="perm-grid">${PERM_MODULES.map(m=>`<label class="perm-item"><span>${MODULES[m].icon} ${esc(MODULES[m].title)}</span><select name="perm_${m}" ${m==="users"?"disabled":""}><option value="" ${!perms[m]?"selected":""}>منع</option><option value="view" ${perms[m]==="view"?"selected":""}>عرض فقط</option><option value="edit" ${perms[m]==="edit"?"selected":""}>عرض وتعديل</option></select></label>`).join("")}</div>
 <div class="form-actions"><button class="btn primary" type="submit">${isNew?"إنشاء المستخدم":"حفظ التعديلات"}</button><button class="btn" type="button" id="cancelForm">إلغاء</button></div></form>`;
 $("#modal").classList.remove("hidden");$("#cancelForm").onclick=closeModal;
 $("#userRole").onchange=e=>{const d=defaultPerms(e.target.value);PERM_MODULES.forEach(m=>{const sel=document.querySelector(`[name="perm_${m}"]`);if(sel&&!sel.disabled)sel.value=e.target.value==="admin"?"edit":(d[m]||"")})};
 $("#userForm").onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.target);
  if(isNew&&fd.get("password")!==fd.get("password2")){toast("كلمتا المرور غير متطابقتين");return}
  const permissions={};PERM_MODULES.forEach(m=>{const v=m==="users"?"":fd.get("perm_"+m);if(v)permissions[m]=v});
  const obj={id:u?.id||"",username:String(fd.get("username")).trim(),display_name:String(fd.get("display_name")).trim(),role:fd.get("role"),employee_id:fd.get("employee_id")||"",status:fd.get("status"),branch_scope:fd.get("branch_scope"),department_scope:fd.get("department_scope"),permissions:JSON.stringify(permissions)};
  if(isNew)obj.password=fd.get("password");
  try{await saveUser(obj);closeModal();toast(isNew?"تم إنشاء المستخدم":"تم حفظ المستخدم والصلاحيات");render()}catch(err){toast(err.message)}};
}
async function saveUser(obj){
 if(apiMode()){const saved=await api("saveUser",{row:obj});const arr=state.data.users=state.data.users||[],i=arr.findIndex(x=>x.id===saved.id);if(i>=0)arr[i]=saved;else arr.unshift(saved);if(saved.id===state.user.id)state.user={...state.user,...saved};return saved}
 const arr=state.data.users=state.data.users||[];
 if(arr.some(x=>x.username===obj.username&&x.id!==obj.id))throw new Error("اسم المستخدم موجود من قبل");
 if(obj.id===state.user.id&&(obj.role!=="admin"||obj.status!=="نشط"))throw new Error("لا يمكنك إيقاف نفسك أو إلغاء دورك كمدير نظام");
 const old=arr.find(x=>x.id===obj.id);
 if(old?.role==="admin"&&old.status==="نشط"&&(obj.role!=="admin"||obj.status!=="نشط")&&arr.filter(x=>x.role==="admin"&&x.status==="نشط").length<=1)throw new Error("لا يمكن إيقاف أو تغيير دور آخر مدير نظام نشط");
 const saved={...(old||{}),...obj,id:obj.id||uid("usr"),last_login_at:old?.last_login_at||""};
 if(obj.password){if(String(obj.password).length<6)throw new Error("كلمة المرور 6 حروف على الأقل");saved.demo_password=obj.password}
 delete saved.password;
 const i=arr.findIndex(x=>x.id===saved.id);if(i>=0)arr[i]=saved;else arr.unshift(saved);
 audit(old?"تعديل مستخدم وصلاحيات":"إنشاء مستخدم","مديرو النظام والصلاحيات",saved.id,saved.username+" • "+(ROLE_LABELS[saved.role]||saved.role));saveDemo();
 if(saved.id===state.user.id)state.user=saved;
 return saved;
}
async function resetUserPassword(u){
 if(!u)return;const p1=await promptModal("إعادة كلمة المرور","كلمة المرور الجديدة للمستخدم "+u.username+" (6 حروف على الأقل)","","password");if(p1===null)return;
 if(String(p1).length<6){toast("كلمة المرور 6 حروف على الأقل");return}
 const p2=await promptModal("تأكيد كلمة المرور","أعد كتابة كلمة المرور الجديدة للتأكيد","","password");if(p1!==p2){toast("كلمتا المرور غير متطابقتين");return}
 try{
  if(apiMode())await api("resetUserPassword",{id:u.id,password:p1});
  else{u.demo_password=p1;audit("إعادة تعيين كلمة مرور","مديرو النظام والصلاحيات",u.id,u.username);saveDemo()}
  toast("تمت إعادة تعيين كلمة مرور "+u.username+" وإنهاء جلساته");
 }catch(err){toast(err.message)}
}
async function toggleUser(u){
 if(!u)return;const next=u.status==="نشط"?"موقوف":"نشط";
 if(!await confirmModal("حالة المستخدم",(next==="موقوف"?"إيقاف":"تفعيل")+" المستخدم "+u.username+"؟"+(next==="موقوف"?" ستنتهي جلساته فورًا.":""),next==="موقوف"?"إيقاف":"تفعيل"))return;
 try{await saveUser({...u,status:next});toast(next==="موقوف"?"تم إيقاف المستخدم":"تم تفعيل المستخدم");render()}catch(err){toast(err.message)}
}
async function deleteUser(u){
 if(!u)return;if(u.id===state.user.id){toast("لا يمكنك حذف نفسك");return}
 if(!await confirmModal("حذف مستخدم","حذف المستخدم "+u.username+" نهائيًا من الدخول؟ سيبقى أثره في سجل التدقيق.","حذف"))return;
 try{
  if(apiMode())await api("deleteUser",{id:u.id});
  else{
   if(u.role==="admin"&&u.status==="نشط"&&(state.data.users||[]).filter(x=>x.role==="admin"&&x.status==="نشط").length<=1)throw new Error("لا يمكن حذف آخر مدير نظام نشط");
   audit("حذف مستخدم","مديرو النظام والصلاحيات",u.id,u.username);saveDemo();
  }
  state.data.users=(state.data.users||[]).filter(x=>x.id!==u.id);toast("تم حذف المستخدم");render();
 }catch(err){toast(err.message)}
}

function waSenderNumber(){return String((state.data.settings||[]).find(x=>x.key==="whatsapp_sender_number")?.value||"").trim()}
function waDigits(v){const d=String(v||"").replace(/\D/g,"");if(/^9665\d{8}$/.test(d))return d;if(/^05\d{8}$/.test(d))return "966"+d.slice(1);if(/^5\d{8}$/.test(d))return "966"+d;return ""}
function waLink(mobile,message){const d=waDigits(mobile);return d?"https://wa.me/"+d+"?text="+encodeURIComponent(message):""}
let waItems=[];
function waItem(template,emp,message){const e=typeof emp==="object"?emp:(state.data.employees||[]).find(x=>x.id===emp);return{template,employee_id:e?.id||"",recipient_name:e?.name_ar||"",mobile:e?.mobile||"",message}}
function buildWaItems(){
 const items=[],company=companyName();
 computedAlerts().slice(0,40).forEach(a=>{const e=(state.data.employees||[]).find(x=>x.id===a.employee_id);if(e)items.push(waItem("تنبيه انتهاء: "+a.alert_type,e,`السلام عليكم ${e.name_ar}،\nنود تذكيركم من ${company} بأن ${a.title} بتاريخ ${fmtDate(a.due_date)}.\nيرجى مراجعة شؤون العاملين لاستكمال التجديد أو المستندات المطلوبة.\nشكرًا لكم.`))});
 (state.data.leaves||[]).filter(l=>l.status==="قيد الإجراء"||l.manager_status==="قيد الإجراء"||l.hr_status==="قيد الإجراء").slice(0,20).forEach(l=>{const e=(state.data.employees||[]).find(x=>x.id===l.employee_id);if(e)items.push(waItem("اعتماد إجازة",e,`السلام عليكم ${e.name_ar}،\nطلب إجازتكم (${l.leave_type}) من ${fmtDate(l.start_date)} إلى ${fmtDate(l.end_date)} ما زال قيد الاعتماد لدى المدير وشؤون العاملين في ${company}.\nسنعلمكم فور صدور القرار.`))});
 const periods=[...new Set((state.data.payroll||[]).map(r=>r.period).filter(Boolean))].sort().reverse(),latest=periods[0];
 if(latest)(state.data.payroll||[]).filter(r=>r.period===latest).slice(0,40).forEach(r=>{const e=(state.data.employees||[]).find(x=>x.id===r.employee_id);if(e)items.push(waItem("إشعار راتب",e,`السلام عليكم ${e.name_ar}،\nتم تجهيز مسير راتب شهر ${latest} في ${company} وحالته: ${r.wps_status||r.status||"جاهز"}.\nلأي استفسار يرجى مراجعة الرواتب. لا تشارك بياناتك البنكية عبر واتساب.`))});
 (state.data.attendance||[]).filter(a=>a.absence_type&&a.absence_type!=="لا يوجد"||Number(a.late_minutes||0)>0).slice(0,20).forEach(a=>{const e=(state.data.employees||[]).find(x=>x.id===a.employee_id);if(e)items.push(waItem("طلب عذر حضور",e,`السلام عليكم ${e.name_ar}،\nسجل الحضور بتاريخ ${fmtDate(a.date)} يحتاج توضيحًا (${a.absence_type!=="لا يوجد"?a.absence_type:"تأخير "+a.late_minutes+" دقيقة"}).\nيرجى إرسال العذر أو المستند المؤيد لشؤون العاملين في ${company}.`))});
 return items;
}
function renderWhatsApp(){
 const sender=waSenderNumber(),senderDigits=waDigits(sender);
 if(!senderDigits){
  $("#content").innerHTML=`<div class="card wa-gate"><div class="wa-gate-icon">💬</div><h3>لا يوجد رقم واتساب إرسال للشركة</h3>
  <p>خدمات واتساب متوقفة الآن، ولابد من إضافة رقم واتساب إرسال الشركة أولًا حتى يمكن تجهيز الرسائل وروابط الإرسال للعاملين.</p>
  ${state.user.role==="admin"?`<button class="btn primary big" id="waGoSettings">إضافة رقم واتساب الإرسال من إعدادات الشركة</button>`:`<p class="muted">اطلب من مدير النظام إضافة الرقم من قسم «مديرو النظام والصلاحيات» ← إعدادات الشركة.</p>`}
  <p class="muted">لن يتم إرسال أي رسالة قبل إضافة الرقم.</p></div>`;
  const b=$("#waGoSettings");if(b)b.onclick=()=>{state.module="users";render();setTimeout(()=>$("#waSenderNumber")?.focus(),50)};
  return;
 }
 waItems=buildWaItems();
 const logs=[...(state.data.whatsapp||[])].slice(0,20),emps=state.data.employees||[];
 $("#content").innerHTML=`
 <div class="card wa-head"><div><h3>💬 خدمات واتساب</h3><p>رقم إرسال الشركة: <b dir="ltr">${esc(sender)}</b></p>
 <p class="muted">الروابط تفتح واتساب بالرسالة جاهزة، والإرسال الفعلي يتم يدويًا من حساب واتساب. الإرسال التلقائي من رقم الشركة يحتاج تفعيل WhatsApp Business API واعتماد قوالب Meta، وهو غير مفعّل الآن.</p></div>
 <div class="actions"><button class="btn" id="waCopySelected">نسخ روابط المحدد</button><button class="btn gold" id="waSelectAll">تحديد الكل</button></div></div>
 <div class="grid two" style="margin-top:1rem">
  <div class="card"><h3>📄 طلب مستند من عامل</h3><div class="form-grid"><label>العامل<select id="waDocEmp">${emps.map(e=>`<option value="${esc(e.id)}">${esc(e.name_ar)} - ${esc(e.employee_no||"")}</option>`).join("")}</select></label>
  <label>المستند المطلوب<select id="waDocType"><option>صورة الهوية / الإقامة</option><option>صورة الجواز</option><option>العقد الموقع</option><option>شهادة أو مؤهل</option><option>تقرير طبي</option><option>مستند آخر</option></select></label></div>
  <textarea id="waDocMsg" rows="5" style="width:100%;margin-top:.7rem"></textarea><div class="actions" style="margin-top:.6rem"><a class="btn primary" id="waDocOpen" target="_blank" rel="noopener">فتح واتساب</a><button class="btn" id="waDocCopy">نسخ</button><button class="btn" id="waDocLog">تسجيل كمرسل يدويًا</button></div></div>
  <div class="card"><h3>🙋 طلب خدمة ذاتية من العامل</h3><p class="muted">يعبئ العامل الطلب فيتولد رابط واتساب إلى رقم الشركة <b dir="ltr">${esc(sender)}</b> لإرساله بنفسه.</p>
  <div class="form-grid"><label>اسم العامل<input id="waSelfName"></label><label>الرقم الوظيفي<input id="waSelfNo"></label>
  <label>نوع الطلب<select id="waSelfType"><option>طلب إجازة</option><option>تعريف راتب</option><option>تحديث بيانات</option><option>استفسار عن إقامة أو عقد</option><option>طلب مستند</option><option>أخرى</option></select></label>
  <label>التفاصيل<input id="waSelfDetails"></label></div>
  <textarea id="waSelfMsg" rows="5" style="width:100%;margin-top:.7rem"></textarea><div class="actions" style="margin-top:.6rem"><a class="btn primary" id="waSelfOpen" target="_blank" rel="noopener">فتح واتساب إلى الشركة</a><button class="btn" id="waSelfCopy">نسخ الطلب</button></div></div>
 </div>
 <div class="card" style="margin-top:1rem"><div class="toolbar"><b>${waItems.length} رسالة جاهزة</b><span class="muted">انتهاء إقامة/عقد/مستند، اعتماد إجازة، إشعار راتب، عذر حضور. عدّل نص أي رسالة قبل فتح واتساب، وحدد عدة رسائل لنسخ روابطها الفردية.</span></div>
 ${waItems.length?waItems.map((it,i)=>{const link=waLink(it.mobile,it.message);return `<div class="wa-item"><label class="wa-check"><input type="checkbox" data-wa-select="${i}"> تحديد</label>
 <div class="wa-main"><b>${esc(it.template)}</b> <span class="muted">${esc(it.recipient_name)} • ${esc(it.mobile||"لا يوجد جوال")}</span>
 <textarea rows="4" data-wa-msg="${i}">${esc(it.message)}</textarea>
 <div class="actions">${link?`<a class="btn small primary" data-wa-open="${i}" href="${link}" target="_blank" rel="noopener">فتح واتساب</a>`:`<span class="badge red">رقم جوال غير صالح أو مفقود</span>`}
 <button class="btn small" data-wa-copy="${i}">نسخ الرسالة</button><button class="btn small" data-wa-log="${i}">تسجيل كمرسل يدويًا</button></div></div></div>`}).join(""):`<div class="empty">لا رسائل جاهزة الآن. ستظهر هنا تنبيهات الانتهاء والإجازات المعلقة وإشعارات الراتب وأعذار الحضور.</div>`}
 <div id="waBulkOut"></div></div>
 <div class="card" style="margin-top:1rem"><h3>🧾 سجل إرسال واتساب اليدوي</h3>${logs.length?`<div class="table-wrap"><table><thead><tr><th>الوقت</th><th>القالب</th><th>المستلم</th><th>الجوال</th><th>الحالة</th><th>بواسطة</th></tr></thead><tbody>${logs.map(l=>`<tr><td>${esc(l.created_at||"")}</td><td>${esc(l.template||"")}</td><td>${esc(l.recipient_name||empName(l.employee_id))}</td><td dir="ltr">${esc(l.mobile||"")}</td><td>${esc(l.status||"")}</td><td>${esc(l.sent_by||"")}</td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">لا إرسال مسجل بعد.</div>`}</div>`;
 const msgOf=i=>document.querySelector(`[data-wa-msg="${i}"]`).value;
 $$("[data-wa-msg]").forEach(t=>t.oninput=()=>{const i=t.dataset.waMsg,a=document.querySelector(`[data-wa-open="${i}"]`);if(a)a.href=waLink(waItems[i].mobile,t.value)});
 $$("[data-wa-copy]").forEach(b=>b.onclick=async()=>{toast(await copyText(msgOf(b.dataset.waCopy))?"تم نسخ الرسالة":"تعذر النسخ، انسخ يدويًا")});
 $$("[data-wa-log]").forEach(b=>b.onclick=async()=>{const i=b.dataset.waLog,it=waItems[i];await logWhatsApp({...it,message:msgOf(i)});toast("تم تسجيل الإرسال اليدوي");render()});
 $("#waSelectAll").onclick=()=>$$("[data-wa-select]").forEach(c=>c.checked=true);
 $("#waCopySelected").onclick=async()=>{const sel=$$("[data-wa-select]").filter(c=>c.checked).map(c=>Number(c.dataset.waSelect));
  if(!sel.length){toast("حدد رسالة واحدة على الأقل");return}
  const lines=sel.map(i=>{const it=waItems[i],link=waLink(it.mobile,msgOf(i));return `${it.recipient_name} (${it.template}): ${link||"لا يوجد رقم صالح"}`});
  await navigator.clipboard.writeText(lines.join("\n"));
  $("#waBulkOut").innerHTML=`<div class="wa-bulk"><b>روابط فردية للمحدد (${sel.length}) — افتح كل رابط على حدة:</b>${sel.map(i=>{const it=waItems[i],link=waLink(it.mobile,msgOf(i));return link?`<a class="btn small" href="${link}" target="_blank" rel="noopener">واتساب ${esc(it.recipient_name)}</a>`:`<span class="badge red">${esc(it.recipient_name)}: لا رقم صالح</span>`}).join("")}</div>`;
  toast("تم نسخ "+sel.length+" رابط فردي")};
 const docRefresh=()=>{const e=emps.find(x=>x.id===$("#waDocEmp").value),doc=$("#waDocType").value;if(!e)return;
  $("#waDocMsg").value=`السلام عليكم ${e.name_ar}،\nيرجى تزويد شؤون العاملين في ${companyName()} بـ: ${doc}.\nيمكنكم الرد على هذه الرسالة بالمستند، وسيُحفظ في ملفكم.\nشكرًا لكم.`;
  const link=waLink(e.mobile,$("#waDocMsg").value),a=$("#waDocOpen");a.href=link||"#";a.classList.toggle("disabled",!link);a.textContent=link?"فتح واتساب":"لا يوجد جوال صالح للعامل"};
 $("#waDocEmp").onchange=docRefresh;$("#waDocType").onchange=docRefresh;$("#waDocMsg").oninput=()=>{const e=emps.find(x=>x.id===$("#waDocEmp").value);$("#waDocOpen").href=waLink(e?.mobile,$("#waDocMsg").value)||"#"};docRefresh();
 $("#waDocCopy").onclick=async()=>{toast(await copyText($("#waDocMsg").value)?"تم نسخ طلب المستند":"تعذر النسخ")};
 $("#waDocLog").onclick=async()=>{const e=emps.find(x=>x.id===$("#waDocEmp").value);await logWhatsApp(waItem("طلب مستند: "+$("#waDocType").value,e,$("#waDocMsg").value));toast("تم تسجيل الإرسال اليدوي");render()};
 const selfRefresh=()=>{const name=$("#waSelfName").value.trim()||"—",no=$("#waSelfNo").value.trim()||"—",type=$("#waSelfType").value,det=$("#waSelfDetails").value.trim()||"—";
  $("#waSelfMsg").value=`السلام عليكم شؤون العاملين،\nأنا ${name}، الرقم الوظيفي ${no}.\nأطلب: ${type}.\nالتفاصيل: ${det}\nشكرًا لكم.`;
  $("#waSelfOpen").href=waLink(sender,$("#waSelfMsg").value)};
 ["waSelfName","waSelfNo","waSelfType","waSelfDetails"].forEach(id=>$("#"+id).oninput=selfRefresh);selfRefresh();
 $("#waSelfCopy").onclick=async()=>{toast(await copyText($("#waSelfMsg").value)?"تم نسخ الطلب":"تعذر النسخ")};
}
async function logWhatsApp(it){
 if(!waDigits(waSenderNumber()))throw new Error("لا يوجد رقم واتساب إرسال للشركة، أضفه أولًا من إعدادات الشركة");
 await saveRow("whatsapp",{id:uid("wa"),employee_id:it.employee_id||"",template:it.template,recipient_name:it.recipient_name,mobile:it.mobile,message:it.message,status:"أُرسل يدويًا",sent_by:state.user.username,created_at:new Date().toLocaleString("ar-SA-u-nu-latn")},false);
}
function renderAbout(){
 $("#content").innerHTML=`<div class="grid two about-grid">
  <section class="card about-card"><div class="about-icon">🏢</div><h3>فاتن للحلول البرمجية</h3><p class="about-name">المهندسة فاتن السعيد البيلي</p><p class="about-name-en" dir="ltr">Faten Software Solutions</p><p class="muted">الإدارة والتصميم والبرمجة.</p></section>
  <section class="card about-card"><div class="about-icon">💻</div><h3>تصميم وبرمجة</h3><p class="about-name">المهندسة فاتن السعيد البيلي</p><p class="about-name-en" dir="ltr">Eng. Faten Elsaid Elbeyaly</p><p class="muted">مهندسة برمجيات Flutter، ومديرة فاتن للحلول البرمجية.</p><p class="about-name-en" dir="ltr">Faten Software Solutions</p></section>
 </div>
 <section class="card about-system"><h3>نظام شؤون العاملين</h3><p>نظام ويب لـ${esc(companyName())} لإدارة ملفات العاملين والعقود والإقامات والتأمينات والحضور والإجازات والرواتب والتقارير بصلاحيات وسجل تدقيق.</p><p><a class="btn" href="brochure.html" target="_blank" rel="noopener">📄 فتح البروشور التعريفي</a></p></section>`;
}
const DEMO_SENSITIVE_FIELDS=["national_id","passport_no","iqama_no","mobile","email","birth_date","basic_salary","housing","transport","other_allowances","iban_last4","drive_url","permissions","message","id_no"];
function demoPreviewHtml(key,employeeId=""){
 const m=MODULES[key],allRows=key==="alerts"?allAlerts():(state.data[key]||[]),rows=employeeId?allRows.filter(r=>r.employee_id===employeeId):allRows;
 const statuses={};rows.forEach(r=>{const st=r.status||r.employment_status||r.wps_status||"بدون حالة";statuses[st]=(statuses[st]||0)+1});
 const fields=(m.fields||[]).filter(f=>!DEMO_SENSITIVE_FIELDS.includes(f.key)).slice(0,5);
 const examples=rows.slice(0,4);
 return `<div class="demo-preview"><div class="demo-preview-head"><div><b>${rows.length} سجل تجريبي</b><span>معاينة آمنة من البيانات الوهمية، من غير فتح القسم أو إظهار حقول حساسة</span></div><span class="badge gold">🔒 بعد التفعيل</span></div>
 <div class="demo-statuses">${Object.entries(statuses).slice(0,8).map(([st,n])=>`<span class="badge ${st==="منتهي"||st==="مرفوض"?"red":st==="قيد الإجراء"||st==="مسودة"?"amber":"blue"}">${esc(st)}: ${n}</span>`).join("")||'<span class="badge gray">لا سجلات</span>'}</div>
 ${examples.length&&fields.length?`<div class="table-wrap"><table><thead><tr>${fields.map(f=>`<th>${esc(f.label)}</th>`).join("")}</tr></thead><tbody>${examples.map(r=>`<tr>${fields.map(f=>`<td>${valueHtml(key,f,r)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:`<div class="empty">لا أمثلة متاحة في هذا القسم.</div>`}
 <p class="muted">بعد تفعيل نسخة شركتكم يُفتح ${esc(m.title)} كاملًا ببياناتكم وصلاحياتكم، مع البحث والإضافة والتعديل والتصدير والطباعة حسب الصلاحية.</p>
 <p><a class="btn gold" href="brochure.html" target="_blank" rel="noopener">عرض البروشور والمواصفات</a></p></div>`;
}
function showPremiumLocked(key){const m=MODULES[key];$("#modalTitle").textContent="🔒 "+m.title+" — معاينة تجريبية";$("#modalBody").innerHTML=demoPreviewHtml(key);$("#modal").classList.remove("hidden")}
function openDemoIdentity(){const id=currentIdentity();$("#modalTitle").textContent="معاينة هوية شركتي";$("#modalBody").innerHTML=`<form id="demoIdentityForm"><div class="form-grid">
<label>اسم الشركة<input id="dName" required value="${esc(id.name)}"></label><label>الشعار النصي<input id="dSlogan" value="${esc(id.slogan||"")}"></label>
<label>رابط الشعار<input id="dLogo" dir="ltr" value="${esc(id.logo&&!id.logo.startsWith("data:")?id.logo:"")}" placeholder="https://…/logo.png"></label><label>أو ارفع شعارًا<input id="dLogoFile" type="file" accept="image/*"></label>
<label>الهاتف الثابت<input id="dPhone" dir="ltr" value="${esc(id.phone||"")}" placeholder="011xxxxxxx"></label><label>جوال الشركة<input id="dMobile" dir="ltr" value="${esc(id.mobile||"")}" placeholder="05xxxxxxxx"></label>
<label>واتساب الشركة<input id="dWhatsapp" dir="ltr" value="${esc(id.whatsapp||"")}" placeholder="05xxxxxxxx"></label><label>العنوان<input id="dAddress" value="${esc(id.address||"")}"></label>
<label>البريد<input id="dEmail" type="email" dir="ltr" value="${esc(id.email||"")}"></label><label>السجل التجاري<input id="dCr" dir="ltr" value="${esc(id.cr||"")}"></label>
<label>الرقم الضريبي<input id="dTax" dir="ltr" value="${esc(id.tax_no||"")}"></label><label>الموقع<input id="dWebsite" dir="ltr" value="${esc(id.website||"")}"></label></div>
<p class="muted">المعاينة تُحفظ في هذا المتصفح فقط ولا تغيّر قاعدة بيانات أي شركة.</p><div class="form-actions"><button class="btn primary" type="submit">حفظ المعاينة</button><button class="btn" type="button" id="dCancel">إلغاء</button></div></form>`;$("#modal").classList.remove("hidden");let uploaded=id.logo&&id.logo.startsWith("data:")?id.logo:"";$("#dLogoFile").onchange=e=>{const file=e.target.files[0];if(!file)return;const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const max=512,scale=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));c.getContext("2d").drawImage(img,0,0,c.width,c.height);uploaded=c.toDataURL("image/png");$("#dLogo").value="";URL.revokeObjectURL(url);toast("تم تجهيز الشعار للمعاينة")};img.src=url};$("#dCancel").onclick=closeModal;$("#demoIdentityForm").onsubmit=async e=>{e.preventDefault();const mobile=normalizeSaudiMobile($("#dMobile").value),whatsapp=normalizeSaudiMobile($("#dWhatsapp").value),phone=normalizePhone($("#dPhone").value);if(mobile===null||whatsapp===null||phone===null){toast("راجع صيغة أرقام الهاتف والجوال والواتساب");return}await saveIdentitySettings({name:$("#dName").value.trim(),slogan:$("#dSlogan").value.trim(),logo:$("#dLogo").value.trim()||uploaded,phone,mobile,whatsapp,address:$("#dAddress").value.trim(),email:$("#dEmail").value.trim(),cr:$("#dCr").value.trim(),tax_no:$("#dTax").value.trim(),website:$("#dWebsite").value.trim()});closeModal();render();toast("تم حفظ معاينة هوية الشركة في هذا المتصفح")}}

function myEmployee(){const own=state.user?.employee_id;return (state.data.employees||[]).find(e=>e.id===own)||(state.data.employees||[])[0]}
function rowsForEmployee(key,id){return (state.data[key]||[]).filter(r=>r.employee_id===id||r.sender_employee_id===id)}

function employeeTimelineHtml(e){
 const ev=[];const add=(date,type,title,details,status)=>{if(date)ev.push({date:String(date).slice(0,10),type,title,details:details||"",status:status||""})};
 rowsForEmployee("employee_movements",e.id).forEach(x=>add(x.movement_date,x.movement_type,x.title,(x.from_value||x.to_value)?`${x.from_value||""} ← ${x.to_value||""} • ${x.details||""}`:x.details,x.status));
 rowsForEmployee("leaves",e.id).forEach(x=>add(x.start_date,"إجازة",x.leave_type+" "+x.days+" يوم",x.reason,x.status));
 rowsForEmployee("discipline",e.id).forEach(x=>add(x.violation_date,"جزاء",x.violation_type+" • "+x.penalty,x.description,x.status));
 rowsForEmployee("contracts",e.id).forEach(x=>add(x.start_date,"تجديد عقد","عقد "+x.contract_type+" حتى "+fmtDate(x.end_date),x.qiwa_status,x.status));
 rowsForEmployee("attendance",e.id).slice(0,20).forEach(x=>add(x.date,"حضور","حضور "+x.check_in+" انصراف "+x.check_out,x.absence_type,x.status));
 rowsForEmployee("custody",e.id).forEach(x=>add(x.issued_at,"عهدة","تسليم "+x.asset_name,x.serial_no+" • "+x.acknowledgment,x.status));
 rowsForEmployee("mailbox",e.id).forEach(x=>add(x.created_at,"رسالة",x.subject,x.body,x.status));
 rowsForEmployee("employee_requests",e.id).forEach(x=>add(x.created_at,"طلب",x.title,x.response||x.details,x.status));
 rowsForEmployee("payroll",e.id).forEach(x=>add(x.period+"-01","تغيير راتب","مسير راتب "+x.period,"الصافي "+fmtMoney(x.net),x.status));
 ev.sort((a,b)=>b.date.localeCompare(a.date));
 return `<div class="card" style="margin-top:1rem"><h3>🧭 سجل حركاتي</h3><p class="muted">إجازات وجزاءات ونقل وترقيات وتغييرات راتب وتجديد عقود وحضور وعهد ورسائل وطلبات واعتمادات، مرتبة من الأحدث.</p>${ev.slice(0,60).map(x=>`<div class="detail" style="margin:.5rem 0"><span>${fmtDate(x.date)} • ${esc(x.type)} ${x.status?"• "+esc(x.status):""}</span><b>${esc(x.title)}</b><p>${esc(x.details)}</p></div>`).join("")||'<p class="muted">لا حركات بعد.</p>'}</div>`;
}
function renderMyAccount(){
 const e=myEmployee();if(!e){$("#content").innerHTML='<div class="empty">لا يوجد موظف مرتبط بهذا الحساب بعد. اطلب من مدير النظام ربط الحساب بملفك.</div>';return}
 const rel=[["contracts","العقود"],["iqamas","الإقامة"],["medical","التأمين الطبي"],["attendance","الحضور"],["leaves","الإجازات"],["payroll","الرواتب"],["documents","المستندات"],["custody","العهد"],["employee_requests","طلباتي"],["mailbox","رسائلي"]];
 $("#content").innerHTML=`<div class="card"><div class="profile-head"><div class="avatar">${esc((e.name_ar||"ع").slice(0,1))}</div><div><h3 style="margin:0">${esc(e.name_ar)}</h3><span class="muted">${esc(e.job)} • ${esc(e.department)} • ${esc(e.branch)} • ${esc(e.employee_no)}</span><br><span class="badge">${esc(e.employment_status)}</span> <span class="badge gold">${esc(e.email||"")}</span></div></div>
 <div class="detail-grid" style="margin-top:1rem">${[["الجوال",e.mobile],["البريد",e.email],["تاريخ التعيين",fmtDate(e.hire_date)],["المدير المباشر",e.manager],["الراتب الأساسي",fmtMoney(e.basic_salary)],["بدل السكن",fmtMoney(e.housing)],["بدل النقل",fmtMoney(e.transport)]].map(x=>`<div class="detail"><span>${x[0]}</span><b>${esc(x[1]||"—")}</b></div>`).join("")}</div></div>
 <div class="grid cards" style="margin-top:1rem">${rel.map(([k,t])=>`<button class="card report-btn" data-my="${k}"><span><b>${MODULES[k].icon} ${t}</b><br><span class="muted">${rowsForEmployee(k,e.id).length} سجل</span></span><span>←</span></button>`).join("")}</div>
 ${employeeTimelineHtml(e)}<div class="card" style="margin-top:1rem"><h3>🎒 عهدي الحالية</h3>${rowsForEmployee("custody",e.id).filter(x=>x.status==="مع الموظف").map(x=>`<p><b>${esc(x.asset_name)}</b> • ${esc(x.serial_no)} • ${esc(x.condition)} • الإرجاع ${fmtDate(x.return_due)} • ${esc(x.acknowledgment)} ${state.user.role==="employee"&&x.acknowledgment!=="أقر بالاستلام"?`<button class="btn small primary" data-ack="${esc(x.id)}">أقر بالاستلام</button>`:""}</p>`).join("")||'<p class="muted">لا عهد حالية.</p>'}</div>`;
 $$("[data-my]").forEach(b=>b.onclick=()=>{state.module=b.dataset.my;render()});
 $$("[data-ack]").forEach(b=>b.onclick=async()=>{const x=(state.data.custody||[]).find(r=>r.id===b.dataset.ack);if(x){x.acknowledgment="أقر بالاستلام";x.acknowledged_at=new Date().toISOString();await saveRow("custody",x);render()}});
}
function mailboxVisible(m){const u=state.user,e=myEmployee();if(u.role!=="employee")return true;if(!e)return false;return m.sender_employee_id===e.id||m.employee_id===e.id||m.recipient_type==="all"||(m.recipient_type==="department"&&m.department===e.department)}
function renderMailbox(){
 const rows=(state.data.mailbox||[]).filter(mailboxVisible),e=myEmployee(),isEmp=state.user.role==="employee";
 const inbox=rows.filter(m=>isEmp?m.sender_employee_id!==e?.id:m.recipient_type==="hr"),outbox=rows.filter(m=>isEmp?m.sender_employee_id===e?.id:m.recipient_type!=="hr");
 const list=(arr,title)=>`<div class="card"><h3>${title} (${arr.length})</h3>${arr.map(m=>`<div class="detail" style="margin:.5rem 0"><span>${esc(m.created_at||"")} • من ${esc(m.sender_name||"الإدارة")} • ${esc(m.status||"")}</span><b>${esc(m.subject)}</b><p>${esc(m.body)}</p>${m.attachment_url?`<a href="${esc(m.attachment_url)}" target="_blank" rel="noopener">📎 ${esc(m.attachment_name||"المرفق")}</a>`:""} ${!state.demoBrowse?`<button class="btn small" data-read="${esc(m.id)}">تعليم كمقروءة</button> <button class="btn small gold" data-reply="${esc(m.id)}">رد</button>`:""}</div>`).join("")||'<p class="muted">لا رسائل.</p>'}</div>`;
 $("#content").innerHTML=`${state.demoBrowse?'<div class="card"><b>معاينة تجريبية:</b> البريد الداخلي يفتح كاملًا بعد التفعيل، والبيانات المعروضة وهمية.</div>':`<div class="card"><h3>✉️ رسالة جديدة</h3><form id="mailForm"><div class="form-grid">
 ${isEmp?'<input type="hidden" name="recipient_type" value="hr">':`<label>إلى<select name="recipient_type"><option value="employee">موظف محدد</option><option value="department">قسم كامل</option><option value="all">جميع الموظفين</option></select></label><label>الموظف<select name="employee_id"><option value="">اختر</option>${(state.data.employees||[]).map(x=>`<option value="${esc(x.id)}">${esc(x.name_ar)} - ${esc(x.department)}</option>`).join("")}</select></label><label>القسم<input name="department" placeholder="اسم القسم"></label>`}
 <label>الموضوع<input name="subject" required></label><label>اسم المرفق<input name="attachment_name"></label><label>رابط المرفق<input name="attachment_url" placeholder="https://"></label><label style="grid-column:1/-1">الرسالة<textarea name="body" required rows="4"></textarea></label></div><div class="form-actions"><button class="btn primary">إرسال داخلي</button></div></form></div>`}
 <div class="grid" style="margin-top:1rem">${list(inbox,"📥 الوارد")}${list(outbox,"📤 الصادر")}</div>`;
 const f=$("#mailForm");if(f)f.onsubmit=async ev=>{ev.preventDefault();const fd=new FormData(f),obj={id:uid("mail"),sender_employee_id:isEmp?e.id:"",sender_name:isEmp?e.name_ar:(state.user.display_name||"الإدارة"),recipient_type:fd.get("recipient_type"),employee_id:fd.get("employee_id")||"",department:fd.get("department")||e?.department||"",subject:fd.get("subject"),body:fd.get("body"),attachment_name:fd.get("attachment_name")||"",attachment_url:fd.get("attachment_url")||"",parent_id:"",read_by:"",status:"جديدة",created_at:new Date().toLocaleString("ar-SA-u-nu-latn")};await saveRow("mailbox",obj);render()};
 $$("[data-read]").forEach(b=>b.onclick=async()=>{const m=rows.find(x=>x.id===b.dataset.read);if(m){m.status="مقروءة";m.read_by=[m.read_by,state.user.employee_id||state.user.username].filter(Boolean).join(",");await saveRow("mailbox",m);render()}});
 $$("[data-reply]").forEach(b=>b.onclick=()=>{const m=rows.find(x=>x.id===b.dataset.reply);const subj=document.querySelector('[name="subject"]');if(subj){subj.value="رد: "+(m?.subject||"");subj.focus();window.scrollTo({top:0,behavior:"smooth"})}});
}
function render(){
 if(!canModule(state.module))state.module="dashboard";
 renderNav();const m=MODULES[state.module];$("#pageTitle").textContent=m.icon+" "+m.title;document.title=m.title+" | شؤون العاملين | "+companyName();$("#printTitle").textContent=m.title;$("#printDate").textContent=new Date().toLocaleDateString("ar-SA-u-ca-gregory-nu-latn",{weekday:"long",year:"numeric",month:"long",day:"numeric"});
 $("#pageSub").textContent=state.module==="dashboard"?"نظرة سريعة على العاملين والتنبيهات والرواتب":state.module==="reports"?"تقارير وحاسبات التأمينات ونهاية الخدمة والإضافي":state.module==="about"?"فاتن للحلول البرمجية · إدارة وتصميم وبرمجة: المهندسة فاتن السعيد البيلي":state.module==="users"?"إضافة المستخدمين والأدوار والصلاحيات التفصيلية ونطاق الفرع والقسم":state.module==="whatsapp"?"قوالب جاهزة وروابط واتساب للعاملين مع سجل إرسال يدوي":state.module==="my_account"?"كل بياناتك وعقودك ورواتبك وعهدك وطلباتك في مكان واحد":state.module==="mailbox"?"بريد داخلي بين الإدارة والموظفين مع الرد وحالة القراءة":state.module==="custody"?"سجل العهد المسلمة لكل موظف والإقرار والإرجاع":"بحث وإضافة وتعديل وتصدير وطباعة";
 if(state.module==="dashboard")renderDashboard();else if(state.module==="reports")renderReports();else if(state.module==="about")renderAbout();else if(state.module==="users")renderUsers();else if(state.module==="whatsapp")renderWhatsApp();else if(state.module==="my_account")renderMyAccount();else if(state.module==="mailbox")renderMailbox();else renderList(state.module);
}
async function enterApp(user,data){
 state.user=user;if(data)state.data=data;
 $("#loginView").classList.add("hidden");$("#appView").classList.remove("hidden");
 if(state.demoBrowse)applyIdentity();else syncIdentityFromData();render();
}
$("#loginForm").onsubmit=async e=>{
 e.preventDefault();$("#loginError").textContent="";
 const username=$("#loginUser").value.trim(),password=$("#loginPass").value;
 try{
  if(apiMode()){state.demoBrowse=false;const out=await api("login",{username,password});state.token=out.token;localStorage.setItem("hr_token",out.token);localStorage.setItem("hr_user",JSON.stringify(out.user));const boot=await api("bootstrap");await enterApp(out.user,(boot&&boot.data)||boot||{})}
  else if(demoMode()){const data=loadDemo(),normId=s=>String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^0-9a-zA-Z_.-]/g,"").replace(/^(?:\+?966|00966)/,"0"),user=(data.users||[]).find(u=>{if(u.status!=="نشط")return false;const emp=(data.employees||[]).find(e=>e.id===u.employee_id)||{};return [u.username,emp.national_id,emp.mobile].some(v=>v&&(String(v).toLowerCase()===username.toLowerCase()||normId(v)===normId(username)))});if(!user||password!==(user.demo_password||"demo123"))throw new Error("بيانات الدخول التجريبية غير صحيحة");user.last_login_at=new Date().toLocaleString("ar-SA-u-nu-latn");state.data=data;saveDemo(data);await enterApp(user,data)}
  else throw new Error("النظام غير مربوط بالخادم، راجع مدير النظام")
 }catch(err){$("#loginError").textContent=err.message}
};
$("#logoutBtn").onclick=async()=>{try{if(apiMode()&&!state.demoBrowse)await api("logout")}catch(e){}state.token="";localStorage.removeItem("hr_token");localStorage.removeItem("hr_user");sessionStorage.removeItem("hr_token");location.reload()};
$("#menuBtn").onclick=()=>{const open=$("#sidebar").classList.toggle("open");$("#menuBtn").setAttribute("aria-expanded",String(open))};document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal();$("#drawer").classList.add("hidden");$("#sidebar").classList.remove("open");$("#menuBtn").setAttribute("aria-expanded","false")}});
$("#modalClose").onclick=closeModal;$("#modal").onclick=e=>{if(e.target.id==="modal")closeModal()};
$("#drawerClose").onclick=()=>$("#drawer").classList.add("hidden");$("#drawer").onclick=e=>{if(e.target.id==="drawer")$("#drawer").classList.add("hidden")};
$("#printBtn").onclick=()=>{if(state.demoBrowse){toast("الطباعة متاحة بعد التفعيل");return}const m=MODULES[state.module];$("#printTitle").textContent=m.title;$("#printDate").textContent=new Date().toLocaleDateString("ar-SA-u-ca-gregory-nu-latn",{weekday:"long",year:"numeric",month:"long",day:"numeric"});window.print()};
$("#alertsBtn").onclick=()=>{state.module="alerts";render()};
$("#importFile").onchange=e=>{if(e.target.files[0])importFile(e.target.files[0]);e.target.value=""};
applyIdentity();
async function enterDemoBrowse(){state.demoBrowse=true;state.token="";localStorage.removeItem("hr_token");localStorage.removeItem("hr_user");sessionStorage.removeItem("hr_token");const data=seedData();const user={id:"demo_visitor",username:"demo",display_name:"زائر تجريبي",role:"viewer",branch_scope:"الكل",department_scope:"الكل",permissions:JSON.stringify({employees:"view",alerts:"view"}),status:"نشط"};await enterApp(user,data);toast("أنت الآن في نسخة تجريبية للتصفح فقط")}
const demoBtn=$("#demoLoginBtn");if(demoBtn){if(window.HR_CONFIG?.DEMO_BROWSE!==true)demoBtn.classList.add("hidden");demoBtn.onclick=enterDemoBrowse}
const demoSwitchBtn=$("#demoSwitchBtn");if(demoSwitchBtn)demoSwitchBtn.onclick=enterDemoBrowse;
if(window.HR_CONFIG?.DEMO_BROWSE===true&&new URLSearchParams(location.search).get("demo")==="1")enterDemoBrowse();
const demoIdBtn=$("#demoIdentityBtn");if(demoIdBtn)demoIdBtn.onclick=openDemoIdentity;
const demoResetBtn=$("#demoResetBtn");if(demoResetBtn)demoResetBtn.onclick=()=>{if(!state.demoBrowse)return;state.data=seedData();state.module="dashboard";state.search="";state.statusFilter="";try{localStorage.removeItem("saudi_hr_demo_v1")}catch(e){}render();toast("تمت إعادة تعيين البيانات التجريبية الشاملة")};
if(!apiMode()&&!demoMode()){$("#demoBox").innerHTML="<b>النظام غير مربوط بالخادم</b><span>راجع مدير النظام قبل تسجيل الدخول.</span>"}

// استعادة الجلسة عند فتح/تنشيط الصفحة — مرنة ضد أخطاء الشبكة/الخادم المؤقتة
(async()=>{if(!apiMode()||!state.token)return;if(new URLSearchParams(location.search).get("demo")==="1")return;
 const saved=(()=>{try{return JSON.parse(localStorage.getItem("hr_user")||"null")}catch(e){return null}})();
 // إظهار التطبيق فورًا بالمستخدم المحفوظ، والبيانات تُحمّل في الخلفية
 if(saved){try{await enterApp(saved,state.data&&Object.keys(state.data).length?state.data:{})}catch(e){console.warn("restore render",e)}}
 const isSessionError=e=>/انتهت الجلسة|المستخدم غير نشط|session|unauthorized/i.test(String(e&&e.message||e||""));
 for(let attempt=0;attempt<3;attempt++){
  try{
   const boot=await api("bootstrap");
   // تطبيع شكل الرد: {data:{...},user} أو {...collections} أو {data:{...}}
   const data=(boot&&boot.data&&typeof boot.data==="object")?boot.data:(boot&&typeof boot==="object"?boot:{});
   const user=(boot&&boot.user)||saved;
   if(!user)throw new Error("session");
   localStorage.setItem("hr_user",JSON.stringify(user));
   await enterApp(user,data);
   return;
  }catch(e){
   if(isSessionError(e)){state.token="";localStorage.removeItem("hr_token");localStorage.removeItem("hr_user");sessionStorage.removeItem("hr_token");location.reload();return}
   console.warn("bootstrap attempt",attempt+1,e);
   if(attempt<2)await new Promise(r=>setTimeout(r,1500*(attempt+1)));
  }
 }
 // خطأ مؤقت: نبقي التوكن والتطبيق ظاهرًا، والمحاولة التالية عند التنشيط
 if(saved&&typeof toast==="function")toast("تعذر تحميل البيانات مؤقتًا، جلستك محفوظة — حدّث الصفحة للمحاولة");
})();
})();
