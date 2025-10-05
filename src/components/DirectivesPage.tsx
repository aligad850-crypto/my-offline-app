import React, { useState, useEffect } from 'react';
import { Plus, Target, Calendar, User, Clock, FileText, Search } from 'lucide-react';
import Layout from './Layout';
import { Directive } from '../types';
import { saveData, getData, generateId, formatDate } from '../utils/storage';

interface DirectivesPageProps {
  onNavigate: (page: string) => void;
}

const DirectivesPage: React.FC<DirectivesPageProps> = ({ onNavigate }) => {
  const [directives, setDirectives] = useState<Directive[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingDirective, setEditingDirective] = useState<Directive | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    number: '',
    occasion: '',
    date: '',
    subject: '',
    assignee: '',
    followUpDate: '',
    status: 'جارى التنفيذ' as Directive['status'],
    notes: ''
  });

  const statusOptions: Directive['status'][] = ['تم التنفيذ', 'جارى التنفيذ', 'ارجاء', 'الغاء المتابعة'];

  const statusColors = {
    'تم التنفيذ': 'bg-green-100 text-green-800 border-green-300',
    'جارى التنفيذ': 'bg-blue-100 text-blue-800 border-blue-300',
    'ارجاء': 'bg-yellow-100 text-yellow-800 border-yellow-300',
    'الغاء المتابعة': 'bg-red-100 text-red-800 border-red-300'
  };

  useEffect(() => {
    const savedDirectives = getData('directives', []);
    setDirectives(savedDirectives);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const directiveData: Directive = {
      id: editingDirective ? editingDirective.id : generateId(),
      ...formData,
      createdAt: editingDirective ? editingDirective.createdAt : new Date().toISOString()
    };

    let updatedDirectives;
    if (editingDirective) {
      updatedDirectives = directives.map(d => d.id === editingDirective.id ? directiveData : d);
    } else {
      updatedDirectives = [...directives, directiveData];
    }

    setDirectives(updatedDirectives);
    saveData('directives', updatedDirectives);
    
    setFormData({ number: '', occasion: '', date: '', subject: '', assignee: '', followUpDate: '', status: 'جارى التنفيذ', notes: '' });
    setShowForm(false);
    setEditingDirective(null);
  };

  const handleEdit = (directive: Directive) => {
    setEditingDirective(directive);
    setFormData({
      number: directive.number,
      occasion: directive.occasion,
      date: directive.date,
      subject: directive.subject,
      assignee: directive.assignee,
      followUpDate: directive.followUpDate,
      status: directive.status,
      notes: directive.notes
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا التوجيه؟')) {
      const updatedDirectives = directives.filter(d => d.id !== id);
      setDirectives(updatedDirectives);
      saveData('directives', updatedDirectives);
    }
  };

  const handleStatusChange = (id: string, newStatus: Directive['status']) => {
    const updatedDirectives = directives.map(directive => 
      directive.id === id ? { ...directive, status: newStatus } : directive
    );
    setDirectives(updatedDirectives);
    saveData('directives', updatedDirectives);
  };

  const filteredDirectives = directives.filter(directive =>
    directive.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    directive.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    directive.assignee.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const printReport = () => {
    const printWindow = window.open('', '_blank');
    const htmlContent = `
      <html dir="rtl">
        <head>
          <title>تقرير القرارات والتوجيهات</title>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
            th { background-color: #f2f2f2; }
            h1 { text-align: center; color: #333; }
            .status-completed { color: green; font-weight: bold; }
            .status-pending { color: blue; font-weight: bold; }
            .status-delayed { color: orange; font-weight: bold; }
            .status-cancelled { color: red; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>تقرير القرارات والتوجيهات</h1>
          <p>تاريخ التقرير: ${new Date().toLocaleDateString('ar-EG')}</p>
          <table>
            <thead>
              <tr>
                <th>رقم التوجيه</th>
                <th>المناسبة</th>
                <th>التاريخ</th>
                <th>الموضوع</th>
                <th>المكلف بالمتابعة</th>
                <th>موعد المتابعة</th>
                <th>الحالة</th>
                <th>ملاحظات</th>
              </tr>
            </thead>
            <tbody>
              ${filteredDirectives.map(directive => {
                const statusClass = directive.status === 'تم التنفيذ' ? 'status-completed' :
                                  directive.status === 'جارى التنفيذ' ? 'status-pending' :
                                  directive.status === 'ارجاء' ? 'status-delayed' : 'status-cancelled';
                return `
                  <tr>
                    <td>${directive.number}</td>
                    <td>${directive.occasion}</td>
                    <td>${formatDate(directive.date)}</td>
                    <td>${directive.subject}</td>
                    <td>${directive.assignee}</td>
                    <td>${formatDate(directive.followUpDate)}</td>
                    <td class="${statusClass}">${directive.status}</td>
                    <td>${directive.notes}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;
    printWindow?.document.write(htmlContent);
    printWindow?.document.close();
    printWindow?.print();
  };

  // Statistics for dashboard
  const stats = {
    completed: directives.filter(d => d.status === 'تم التنفيذ').length,
    pending: directives.filter(d => d.status === 'جارى التنفيذ').length,
    delayed: directives.filter(d => d.status === 'ارجاء').length,
    cancelled: directives.filter(d => d.status === 'الغاء المتابعة').length
  };

  return (
    <Layout title="القرارات والتوجيهات" onNavigate={onNavigate}>
      <div className="space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">تم التنفيذ</p>
                <p className="text-2xl font-bold text-green-800">{stats.completed}</p>
              </div>
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <Target className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">جاري التنفيذ</p>
                <p className="text-2xl font-bold text-blue-800">{stats.pending}</p>
              </div>
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <Clock className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-600">إرجاء</p>
                <p className="text-2xl font-bold text-yellow-800">{stats.delayed}</p>
              </div>
              <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                <Calendar className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
          
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600">إلغاء المتابعة</p>
                <p className="text-2xl font-bold text-red-800">{stats.cancelled}</p>
              </div>
              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all"
            >
              <Plus className="w-4 h-4" />
              إضافة توجيه جديد
            </button>
            <button
              onClick={printReport}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all"
            >
              <FileText className="w-4 h-4" />
              طباعة التقرير
            </button>
          </div>
          
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="البحث في التوجيهات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">
                  {editingDirective ? 'تعديل التوجيه' : 'إضافة توجيه جديد'}
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">رقم التوجيه</label>
                      <input
                        type="text"
                        value={formData.number}
                        onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                        placeholder="رقم التوجيه"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">المناسبة</label>
                      <input
                        type="text"
                        value={formData.occasion}
                        onChange={(e) => setFormData({ ...formData, occasion: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                        placeholder="مناسبة التوجيه"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">التاريخ</label>
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">المكلف بالمتابعة</label>
                      <input
                        type="text"
                        value={formData.assignee}
                        onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                        placeholder="اسم المكلف بالمتابعة"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">موعد المتابعة</label>
                      <input
                        type="date"
                        value={formData.followUpDate}
                        onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">الحالة</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as Directive['status'] })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      >
                        {statusOptions.map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">الموضوع</label>
                    <textarea
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      rows={3}
                      placeholder="موضوع التوجيه"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظات</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      rows={2}
                      placeholder="ملاحظات إضافية"
                    />
                  </div>
                  
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="px-6 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700"
                    >
                      {editingDirective ? 'تحديث' : 'حفظ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditingDirective(null);
                        setFormData({ number: '', occasion: '', date: '', subject: '', assignee: '', followUpDate: '', status: 'جارى التنفيذ', notes: '' });
                      }}
                      className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                    >
                      إلغاء
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Directives List */}
        <div className="grid grid-cols-1 gap-4">
          {filteredDirectives.map((directive) => (
            <div key={directive.id} className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">توجيه رقم: {directive.number}</h3>
                  <p className="text-sm text-gray-600 mb-1">المناسبة: {directive.occasion}</p>
                  <p className="text-gray-700">{directive.subject}</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[directive.status]}`}>
                    {directive.status}
                  </span>
                  <select
                    value={directive.status}
                    onChange={(e) => handleStatusChange(directive.id, e.target.value as Directive['status'])}
                    className="text-xs border rounded px-2 py-1"
                  >
                    {statusOptions.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <div>
                    <span className="text-sm text-gray-500">التاريخ:</span>
                    <p className="font-medium">{formatDate(directive.date)}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-green-600" />
                  <div>
                    <span className="text-sm text-gray-500">المكلف:</span>
                    <p className="font-medium">{directive.assignee}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-orange-600" />
                  <div>
                    <span className="text-sm text-gray-500">موعد المتابعة:</span>
                    <p className="font-medium">{formatDate(directive.followUpDate)}</p>
                  </div>
                </div>
              </div>
              
              {directive.notes && (
                <div className="mb-4 bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 mb-1">ملاحظات:</p>
                  <p className="text-gray-600 text-sm">{directive.notes}</p>
                </div>
              )}
              
              <div className="flex gap-2 pt-4 border-t border-gray-100">
                <button
                  onClick={() => handleEdit(directive)}
                  className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                >
                  تعديل
                </button>
                <button
                  onClick={() => handleDelete(directive.id)}
                  className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
          
          {filteredDirectives.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl shadow-lg">
              <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">لا توجد توجيهات مسجلة</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default DirectivesPage;