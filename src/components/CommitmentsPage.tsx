import React, { useState, useEffect } from 'react';
import { Plus, Calendar, MapPin, Shirt, Clock, DollarSign, FileText, Search, Filter } from 'lucide-react';
import Layout from './Layout';
import { Commitment } from '../types';
import { saveData, getData, generateId, formatDate } from '../utils/storage';

interface CommitmentsPageProps {
  onNavigate: (page: string) => void;
}

const CommitmentsPage: React.FC<CommitmentsPageProps> = ({ onNavigate }) => {
  const [commitments, setCommitments] = useState<Commitment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCommitment, setEditingCommitment] = useState<Commitment | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    type: '',
    location: '',
    dress: '',
    date: '',
    time: '',
    amount: '',
    details: ''
  });

  const commitmentTypes = [
    'لقاء', 'مؤتمر', 'ندوة', 'اجتماع', 'لجنة ضباط الجيش', 
    'لجنة ضباط الصف', 'احتفالية'
  ];

  const locations = [
    'الامانة العامة', 'ادارة شئون ضباط', 'فرع الانتقاء والتوجية',
    'ج 2', 'ج 3', 'م ش ع', 'م ج ع', 'ق بحرية', 'ق جوية', 'ق دجو', 'المقر العام'
  ];

  const dressTypes = [
    'افرول زيتى', 'افرول صحراوى', 'بدلة المكتب الصيفية', 'بدلة المكتب الشتوية',
    'العمرة بالزناقة القصب', 'بدلة كاملة', 'كاجول'
  ];

  useEffect(() => {
    const savedCommitments = getData('commitments', []);
    setCommitments(savedCommitments);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const commitmentData: Commitment = {
      id: editingCommitment ? editingCommitment.id : generateId(),
      ...formData,
      createdAt: editingCommitment ? editingCommitment.createdAt : new Date().toISOString()
    };

    let updatedCommitments;
    if (editingCommitment) {
      updatedCommitments = commitments.map(c => c.id === editingCommitment.id ? commitmentData : c);
    } else {
      updatedCommitments = [...commitments, commitmentData];
    }

    setCommitments(updatedCommitments);
    saveData('commitments', updatedCommitments);
    
    setFormData({ type: '', location: '', dress: '', date: '', time: '', amount: '', details: '' });
    setShowForm(false);
    setEditingCommitment(null);
  };

  const handleEdit = (commitment: Commitment) => {
    setEditingCommitment(commitment);
    setFormData({
      type: commitment.type,
      location: commitment.location,
      dress: commitment.dress,
      date: commitment.date,
      time: commitment.time,
      amount: commitment.amount,
      details: commitment.details
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الالتزام؟')) {
      const updatedCommitments = commitments.filter(c => c.id !== id);
      setCommitments(updatedCommitments);
      saveData('commitments', updatedCommitments);
    }
  };

  const filteredCommitments = commitments.filter(commitment =>
    commitment.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    commitment.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    commitment.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const printReport = () => {
    const printWindow = window.open('', '_blank');
    const htmlContent = `
      <html dir="rtl">
        <head>
          <title>تقرير الالتزامات اليومية</title>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
            th { background-color: #f2f2f2; }
            h1 { text-align: center; color: #333; }
          </style>
        </head>
        <body>
          <h1>تقرير الالتزامات اليومية</h1>
          <p>تاريخ التقرير: ${new Date().toLocaleDateString('ar-EG')}</p>
          <table>
            <thead>
              <tr>
                <th>نوع الالتزام</th>
                <th>المكان</th>
                <th>اللبس</th>
                <th>التاريخ</th>
                <th>التوقيت</th>
                <th>المبلغ</th>
                <th>التفاصيل</th>
              </tr>
            </thead>
            <tbody>
              ${filteredCommitments.map(commitment => `
                <tr>
                  <td>${commitment.type}</td>
                  <td>${commitment.location}</td>
                  <td>${commitment.dress}</td>
                  <td>${formatDate(commitment.date)}</td>
                  <td>${commitment.time}</td>
                  <td>${commitment.amount}</td>
                  <td>${commitment.details}</td>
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
    <Layout title="الالتزامات اليومية" onNavigate={onNavigate}>
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all"
            >
              <Plus className="w-4 h-4" />
              إضافة التزام جديد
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
              placeholder="البحث في الالتزامات..."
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
                  {editingCommitment ? 'تعديل الالتزام' : 'إضافة التزام جديد'}
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">نوع الالتزام</label>
                      <select
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      >
                        <option value="">اختر نوع الالتزام</option>
                        {commitmentTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">المكان</label>
                      <select
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      >
                        <option value="">اختر المكان</option>
                        {locations.map(location => (
                          <option key={location} value={location}>{location}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">اللبس</label>
                      <select
                        value={formData.dress}
                        onChange={(e) => setFormData({ ...formData, dress: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      >
                        <option value="">اختر نوع اللبس</option>
                        {dressTypes.map(dress => (
                          <option key={dress} value={dress}>{dress}</option>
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
                      <label className="block text-sm font-medium text-gray-700 mb-2">التوقيت</label>
                      <input
                        type="time"
                        value={formData.time}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">المبلغ</label>
                      <input
                        type="text"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        placeholder="إدخال المبلغ إن وجد"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">العنوان التفصيلي</label>
                    <textarea
                      value={formData.details}
                      onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      rows={3}
                      placeholder="تفاصيل إضافية حول الالتزام"
                      required
                    />
                  </div>
                  
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="px-6 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700"
                    >
                      {editingCommitment ? 'تحديث' : 'حفظ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditingCommitment(null);
                        setFormData({ type: '', location: '', dress: '', date: '', time: '', amount: '', details: '' });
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

        {/* Commitments List */}
        <div className="grid grid-cols-1 gap-4">
          {filteredCommitments.map((commitment) => (
            <div key={commitment.id} className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all">
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-500">نوع الالتزام</p>
                    <p className="font-semibold">{commitment.type}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-500">المكان</p>
                    <p className="font-semibold">{commitment.location}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Shirt className="w-4 h-4 text-purple-600" />
                  <div>
                    <p className="text-sm text-gray-500">اللبس</p>
                    <p className="font-semibold">{commitment.dress}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-orange-600" />
                  <div>
                    <p className="text-sm text-gray-500">التاريخ والوقت</p>
                    <p className="font-semibold">{formatDate(commitment.date)} - {commitment.time}</p>
                  </div>
                </div>
              </div>
              
              {commitment.amount && (
                <div className="mt-4 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-500">المبلغ:</span>
                  <span className="font-semibold">{commitment.amount}</span>
                </div>
              )}
              
              <div className="mt-4">
                <p className="text-sm text-gray-500 mb-1">التفاصيل:</p>
                <p className="text-gray-700">{commitment.details}</p>
              </div>
              
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => handleEdit(commitment)}
                  className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                >
                  تعديل
                </button>
                <button
                  onClick={() => handleDelete(commitment.id)}
                  className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
          
          {filteredCommitments.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl shadow-lg">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">لا توجد التزامات مسجلة</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default CommitmentsPage;