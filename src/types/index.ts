export interface User {
  id: string;
  username: string;
  password: string;
  role: 'admin' | 'user';
  name: string;
}

export interface Commitment {
  id: string;
  type: string;
  location: string;
  dress: string;
  date: string;
  time: string;
  amount: string;
  details: string;
  createdAt: string;
}

export interface Meeting {
  id: string;
  rank: string;
  name: string;
  position: string;
  assignments: string;
  date: string;
  notes: string;
  status: 'منتظر' | 'تم الدخول' | 'ارجاء' | 'الغاء' | 'عدم موافقة';
  createdAt: string;
}

export interface Correspondence {
  id: string;
  subject: string;
  department: string;
  date: string;
  presenter: string;
  signature: string;
  priority: string;
  notes: string;
  createdAt: string;
}

export interface Directive {
  id: string;
  number: string;
  occasion: string;
  date: string;
  subject: string;
  assignee: string;
  followUpDate: string;
  status: 'تم التنفيذ' | 'جارى التنفيذ' | 'ارجاء' | 'الغاء المتابعة';
  notes: string;
  createdAt: string;
}

export interface Leader {
  id: string;
  rank: string;
  name: string;
  weapon: string;
  position: string;
  mobile: string;
  cdmNumber: string;
  createdAt: string;
}