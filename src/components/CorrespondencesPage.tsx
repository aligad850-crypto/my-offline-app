import React, { useState, useEffect } from 'react';
import { Plus, FileText, Building, Calendar, User, AlertCircle, Search } from 'lucide-react';
import Layout from './Layout';
import { Correspondence } from '../types';
import { saveData, getData, generateId, formatDate } from '../utils/storage';

interface CorrespondencesPageProps {
  onNavigate: (page: string) => void;
}

const CorrespondencesPage: React.FC<CorrespondencesPageProps> = ({ onNavigate }) => {
  const [correspondences, setCorrespondences] = useState<Correspondence[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCorrespondence, setEditingCorrespondence] = useState<Correspondence | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    subject: '',
    department: '',
    date: '',
    presenter: '',
    signature: '',
    priority: '',
    notes: ''
  });

  const departments = [
    'شعبة التنظيم والادارة',
    'شعبة الامداد والتموين',
    'الشعبة الهندسية',
    'شعبة التسليح',
    'قسم الامن',
    'الشئون الادارية',
    'فرع ش ض',
    'الميس'
  ];

  const priorities = ['عاجل', 'عاجل جدا'];

  const priorityColors = {
    'عاجل': 'bg-yellow-100 text-yellow-800 border-yellow-300',
    'عاجل جدا': 'bg-red-100 text-red-800 border-red-300'
  };

  useEffect(() => {
    const savedCorrespondences = getData('correspondences', []);
    setCorrespondences(savedCorrespondences);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const correspondenceData: Correspondence = {
      id: editingCorrespondence ? editingCorrespondence.id : generateId(),
      ...formData,
      createdAt: editingCorrespondence ? editingCorrespondence.createdAt : new Date().toISOString()
    };

    let updatedCorrespondences;
    if (editingCorrespondence) {
      updatedCorrespondences = correspondences.map(c => c.id === editingCorrespondence.id ? correspondenceData : c);
    } else {
      updatedCorrespondences = [...correspondences, correspondenceData];
    }

    setCorrespondences(updatedCorrespondences);
    saveData('correspondences', updatedCorrespondences);
    
    setFormData({ subject: '', department: '', date: '', presenter: '', signature: '', priority: '', notes: '' });
    setShowForm(false);
    setEditingCorrespondence(null);
  };

  const handleEdit = (correspondence: Correspondence) => {
    setEditingCorrespondence(correspondence);
    setFormData({
      subject: correspondence.subject,
      department: correspondence.department,
      date: correspondence.date,
      presenter: correspondence.presenter,
      signature: correspondence.signature,
      priority: correspondence.priority,
      notes: correspondence.notes
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذه المكاتبة؟')) {
      const updatedCorrespondences = correspondences.filter(c => c.id !== id);
      setCorrespondences(updatedCorrespondences);
      saveData('correspondences', updatedCorrespondences);
    }
  };

  const filteredCorrespondences = correspondences.filter(correspondence =>
    correspondence.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    correspondence.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    correspondence.presenter.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const printReport = () => {
    const printWindow = window.open('', '_blank');
    const htmlContent = `
      <html dir="rtl">
        <head>
          <title>تقرير المكاتبات اليومية المعروضة</title>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
            th { background-color: #f2f2f2; }
            h1 { text-align: center; color: #333; }
            .urgent { color: red; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>تقرير المكاتبات اليومية المعروضة</h1>
          <p>تاريخ التقرير: ${new Date().toLocaleDateString('ar-EG')}</p>
          <table>
            <thead>
              <tr>
                <th>الموضوع</th>
                <th>الجهة المختصة</th>
                <th>التاريخ</th>
                <th>القائم بالعرض</th>
                <th>تأشيرة سيادته</th>
                <th>درجة الأهمية</th>
                <th>ملاحظات</th>
              </tr>
            </thead>
            <tbody>
              ${filteredCorrespondences.map(correspondence => `
                <tr>
                  <td>${correspondence.subject}</td>
                  <td>${correspondence.department}</td>
                  <td>${formatDate(correspondence.date)}</td>
                  <td>${correspondence.presenter}</td>
                  <td>${correspondence.signature}</td>
                  <td class="${correspondence.priority === 'عاجل جدا' ? 'urgent' : ''}">${correspondence.priority}</td>
                  <td>${correspondence.notes}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;
    printWindow?.document.write(htmlContent);
    printWindow?.document.close();
    printWindow?.print();
  };

  return (
    <Layout title="المكاتبات اليومية المعروضة" onNavigate={onNavigate}>
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all"
            >
              <Plus className="w-4 h-4" />
              إضافة مكاتبة جديدة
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
              placeholder="البحث في المكاتبات..."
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
                  {editingCorrespondence ? 'تعديل المكاتبة' : 'إضافة مكاتبة جديدة'}
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">الموضوع</label>
                    <input
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      required
                      placeholder="موضوع المكاتبة"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">الجهة المختصة</label>
                      <select
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      >
                        <option value="">اختر الجهة المختصة</option>
                        {departments.map(department => (
                          <option key={department} value={department}>{department}</option>
                        ))}
                      </select>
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
                      <label className="block text-sm font-medium text-gray-700 mb-2">القائم بعرض المكاتبات</label>
                      <input
                        type="text"
                        value={formData.presenter}
                        onChange={(e) => setFormData({ ...formData, presenter: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                        placeholder="اسم القائم بالعرض"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">درجة الأهمية</label>
                      <select
                        value={formData.priority}
                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      >
                        <option value="">اختر درجة الأهمية</option>
                        {priorities.map(priority => (
                          <option key={priority} value={priority}>{priority}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">تأشيرة سيادته</label>
                    <textarea
                      value={formData.signature}
                      onChange={(e) => setFormData({ ...formData, signature: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      rows={2}
                      placeholder="تأشيرة وتوجيهات سيادته"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظات</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      rows={3}
                      placeholder="ملاحظات إضافية"
                    />
                  </div>
                  
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="px-6 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700"
                    >
                      {editingCorrespondence ? 'تحديث' : 'حفظ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditingCorrespondence(null);
                        setFormData({ subject: '', department: '', date: '', presenter: '', signature: '', priority: '', notes: '' });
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

        {/* Correspondences List */}
        <div className="grid grid-cols-1 gap-4">
          {filteredCorrespondences.map((correspondence) => (
            <div key={correspondence.id} className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{correspondence.subject}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Building className="w-4 h-4" />
                      <span>{correspondence.department}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(correspondence.date)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      <span>{correspondence.presenter}</span>
                    </div>
                  </div>
                </div>
                
                {correspondence.priority && (
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${priorityColors[correspondence.priority as keyof typeof priorityColors]}`}>
                    <AlertCircle className="w-3 h-3 inline ml-1" />
                    {correspondence.priority}
                  </span>
                )}
              </div>
              
              {correspondence.signature && (
                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <p className="text-sm font-medium text-blue-800 mb-2">تأشيرة سيادته:</p>
                  <p className="text-blue-700 text-sm">{correspondence.signature}</p>
                </div>
              )}
              
              {correspondence.notes && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">ملاحظات:</p>
                  <p className="text-gray-600 text-sm">{correspondence.notes}</p>
                </div>
              )}
              
              <div className="flex gap-2 pt-4 border-t border-gray-100">
                <button
                  onClick={() => handleEdit(correspondence)}
                  className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                >
                  تعديل
                </button>
                <button
                  onClick={() => handleDelete(correspondence.id)}
                  className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
          
          {filteredCorrespondences.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl shadow-lg">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">لا توجد مكاتبات مسجلة</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default CorrespondencesPage;