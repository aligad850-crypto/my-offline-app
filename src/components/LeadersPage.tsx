import React, { useState, useEffect } from 'react';
import { Plus, Users, Shield, Phone, Hash, FileText, Search } from 'lucide-react';
import Layout from './Layout';
import { Leader } from '../types';
import { saveData, getData, generateId } from '../utils/storage';

interface LeadersPageProps {
  onNavigate: (page: string) => void;
}

const LeadersPage: React.FC<LeadersPageProps> = ({ onNavigate }) => {
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingLeader, setEditingLeader] = useState<Leader | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    rank: '',
    name: '',
    weapon: '',
    position: '',
    mobile: '',
    cdmNumber: ''
  });

  const ranks = [
    'لواء', 'عميد', 'عقيد', 'مقدم', 'رائد', 'نقيب', 'ملازم أول', 'ملازم'
  ];

  const weapons = [
    'مشاة', 'مدرعات', 'مدفعية', 'مهندسين', 'إشارة', 'تموين', 'نقل', 'طبي', 'شئون إدارية'
  ];

  useEffect(() => {
    const savedLeaders = getData('leaders', []);
    setLeaders(savedLeaders);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const leaderData: Leader = {
      id: editingLeader ? editingLeader.id : generateId(),
      ...formData,
      createdAt: editingLeader ? editingLeader.createdAt : new Date().toISOString()
    };

    let updatedLeaders;
    if (editingLeader) {
      updatedLeaders = leaders.map(l => l.id === editingLeader.id ? leaderData : l);
    } else {
      updatedLeaders = [...leaders, leaderData];
    }

    setLeaders(updatedLeaders);
    saveData('leaders', updatedLeaders);
    
    setFormData({ rank: '', name: '', weapon: '', position: '', mobile: '', cdmNumber: '' });
    setShowForm(false);
    setEditingLeader(null);
  };

  const handleEdit = (leader: Leader) => {
    setEditingLeader(leader);
    setFormData({
      rank: leader.rank,
      name: leader.name,
      weapon: leader.weapon,
      position: leader.position,
      mobile: leader.mobile,
      cdmNumber: leader.cdmNumber
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا القائد؟')) {
      const updatedLeaders = leaders.filter(l => l.id !== id);
      setLeaders(updatedLeaders);
      saveData('leaders', updatedLeaders);
    }
  };

  const filteredLeaders = leaders.filter(leader =>
    leader.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    leader.rank.toLowerCase().includes(searchTerm.toLowerCase()) ||
    leader.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
    leader.weapon.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const printReport = () => {
    const printWindow = window.open('', '_blank');
    const htmlContent = `
      <html dir="rtl">
        <head>
          <title>تقرير قادة الفرق واللواءات/الكتائب</title>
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
          <h1>تقرير قادة الفرق واللواءات/الكتائب بقيادة المنطقة</h1>
          <p>تاريخ التقرير: ${new Date().toLocaleDateString('ar-EG')}</p>
          <table>
            <thead>
              <tr>
                <th>الرتبة</th>
                <th>الاسم</th>
                <th>السلاح</th>
                <th>الوظيفة</th>
                <th>رقم الموبايل</th>
                <th>رقم CDM</th>
              </tr>
            </thead>
            <tbody>
              ${filteredLeaders.map(leader => `
                <tr>
                  <td>${leader.rank}</td>
                  <td>${leader.name}</td>
                  <td>${leader.weapon}</td>
                  <td>${leader.position}</td>
                  <td>${leader.mobile}</td>
                  <td>${leader.cdmNumber}</td>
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
    <Layout title="قادة الفرق واللواءات/الكتائب" onNavigate={onNavigate}>
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all"
            >
              <Plus className="w-4 h-4" />
              إضافة قائد جديد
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
              placeholder="البحث في القادة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">إجمالي القادة</p>
                <p className="text-2xl font-bold text-blue-800">{leaders.length}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">اللواءات</p>
                <p className="text-2xl font-bold text-green-800">{leaders.filter(l => l.rank === 'لواء').length}</p>
              </div>
              <Shield className="w-8 h-8 text-green-500" />
            </div>
          </div>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-600">العمداء</p>
                <p className="text-2xl font-bold text-yellow-800">{leaders.filter(l => l.rank === 'عميد').length}</p>
              </div>
              <Shield className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
          
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">العقداء</p>
                <p className="text-2xl font-bold text-purple-800">{leaders.filter(l => l.rank === 'عقيد').length}</p>
              </div>
              <Shield className="w-8 h-8 text-purple-500" />
            </div>
          </div>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">
                  {editingLeader ? 'تعديل القائد' : 'إضافة قائد جديد'}
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">الرتبة</label>
                      <select
                        value={formData.rank}
                        onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      >
                        <option value="">اختر الرتبة</option>
                        {ranks.map(rank => (
                          <option key={rank} value={rank}>{rank}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">الاسم</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                        placeholder="الاسم الكامل"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">السلاح</label>
                      <select
                        value={formData.weapon}
                        onChange={(e) => setFormData({ ...formData, weapon: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      >
                        <option value="">اختر السلاح</option>
                        {weapons.map(weapon => (
                          <option key={weapon} value={weapon}>{weapon}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">الوظيفة</label>
                      <input
                        type="text"
                        value={formData.position}
                        onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                        placeholder="الوظيفة/المنصب"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">رقم الموبايل</label>
                      <input
                        type="tel"
                        value={formData.mobile}
                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                        placeholder="01xxxxxxxxx"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">رقم CDM</label>
                      <input
                        type="text"
                        value={formData.cdmNumber}
                        onChange={(e) => setFormData({ ...formData, cdmNumber: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                        placeholder="رقم CDM"
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="px-6 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700"
                    >
                      {editingLeader ? 'تحديث' : 'حفظ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditingLeader(null);
                        setFormData({ rank: '', name: '', weapon: '', position: '', mobile: '', cdmNumber: '' });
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

        {/* Leaders List */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredLeaders.map((leader) => (
            <div key={leader.id} className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all">
              <div className="flex items-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <div className="mr-4">
                  <h3 className="text-lg font-semibold text-gray-900">{leader.rank}</h3>
                  <p className="text-sm text-gray-600">{leader.name}</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">السلاح:</span>
                  <span className="font-medium text-gray-700">{leader.weapon}</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">الوظيفة:</span>
                  <span className="font-medium text-gray-700">{leader.position}</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">الموبايل:</span>
                  <span className="font-medium text-gray-700 direction-ltr">{leader.mobile}</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  <Hash className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">CDM:</span>
                  <span className="font-medium text-gray-700">{leader.cdmNumber}</span>
                </div>
              </div>
              
              <div className="flex gap-2 mt-6 pt-4 border-t border-gray-100">
                <button
                  onClick={() => handleEdit(leader)}
                  className="flex-1 px-3 py-2 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                >
                  تعديل
                </button>
                <button
                  onClick={() => handleDelete(leader.id)}
                  className="flex-1 px-3 py-2 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
          
          {filteredLeaders.length === 0 && (
            <div className="col-span-full text-center py-12 bg-white rounded-xl shadow-lg">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">لا يوجد قادة مسجلين</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default LeadersPage;