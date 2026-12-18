export const MODULES = [
  {id:1, name:"أساسيات بايثون", range:[1,15]},
  {id:2, name:"تركيبات متقدمة", range:[16,30]},
  {id:3, name:"البرمجة الكائنية OOP", range:[31,40]},
  {id:4, name:"مكتبات وأدوات", range:[41,50]},
  {id:5, name:"تطبيقات الأمن السيبراني", range:[51,70]},
  {id:6, name:"الاحتراف والمواضيع المتقدمة 🔒", range:[71,100]},
];
export function moduleOf(id){ return MODULES.find(m => id >= m.range[0] && id <= m.range[1]); }
