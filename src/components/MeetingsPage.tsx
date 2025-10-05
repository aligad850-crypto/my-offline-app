import React, { useState, useEffect } from 'react';
import { Plus, Users, User, Briefcase, Calendar, FileText, Search } from 'lucide-react';
import Layout from './Layout';
import { Meeting } from '../types';
import { saveData, getData, generateId, formatDate } from '../utils/storage';

interface MeetingsPageProps {
  onNavigate: (page: string) => void;
}

const MeetingsPage: React.FC<MeetingsPageProps> = ({ onNavigate }) => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    rank: '',
    name: '',
    position: '',
    assignments: '',
    date: '',
    notes: '',
    status: 'منتظر' as Meeting['status']
  });

  const ranks = [
    'لواء', 'عميد', 'عقيد', 'مقدم', 'رائد', 'نقيب', 'ملازم أول', 'ملازم'
  ];

  const positions = [
    'مدنى', 'رئيس شعبة التنظيم والادارة', 'رئيس فرع ش ض', 'رئيس شعبة الامداد والتموين',
    'رئيس الشعبة الهندسية', 'قائد الميس', 'رئيس قسم الامن', 'رئيس الشئون الادارية', 'رئيس شعبة التسليح'
  ];

  const statusOptions: Meeting['status'][] = ['منتظر', 'تم الدخول', 'ارجاء', 'الغاء', 'عدم موافقة'];

  const statusColors = {
    'منتظر': 'bg-yellow-100 text-yellow-800',
    'تم الدخول': 'bg-green-100 text-green-800',
    'ارجاء': 'bg-blue-100 text-blue-800',
    'الغاء': 'bg-red-100 text-red-800',
    'عدم موافقة': 'bg-red-100 text-red-800'
  };

  useEffect(() => {
    const savedMeetings = getData('meetings', []);
    setMeetings(savedMeetings);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const meetingData: Meeting = {
      id: editingMeeting ? editingMeeting.id : generateId(),
      ...formData,
      createdAt: editingMeeting ? editingMeeting.createdAt : new Date().toISOString()
    };

    let updatedMeetings;
    if (editingMeeting) {
      updatedMeetings = meetings.map(m => m.id === editingMeeting.id ? meetingData : m);
    } else {
      updatedMeetings = [...meetings, meetingData];
    }

    setMeetings(updatedMeetings);
    saveData('meetings', updatedMeetings);
    
    setFormData({ rank: '', name: '', position: '', assignments: '', date: '', notes: '', status: 'منتظر' });
    setShowForm(false);
    setEditingMeeting(null);
  };

  const handleEdit = (meeting: Meeting) => {
    setEditingMeeting(meeting);
    setFormData({
      rank: meeting.rank,
      name: meeting.name,
      position: meeting.position,
      assignments: meeting.assignments,
      date: meeting.date,
      notes: meeting.notes,
      status: meeting.status
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذه المقابلة؟')) {
      const updatedMeetings = meetings.filter(m => m.id !== id);
      setMeetings(updatedMeetings);
      saveData('meetings', updatedMeetings);
    }
  };

  const handleStatusChange = (id: string, newStatus: Meeting['status']) => {
    const updatedMeetings = meetings.map(meeting => 
      meeting.id === id ? { ...meeting, status: newStatus } : meeting
    );
    setMeetings(updatedMeetings);
    saveData('meetings', updatedMeetings);
  };

  const filteredMeetings = meetings.filter(meeting =>
    meeting.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    meeting.rank.toLowerCase().includes(searchTerm.toLowerCase()) ||
    meeting.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const printReport = () => {
    const printWindow = window.open('', '_blank');
    const htmlContent = `
      <html dir="rtl">
        <head>
          <title>تقرير المقابلات اليومية</title>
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
          <h1>تقرير المقابلات اليومية</h1>
          <p>تاريخ التقرير: ${new Date().toLocaleDateString('ar-EG')}</p>
          <table>
            <thead>
              <tr>
                <th>الرتبة</th>
                <th>الاسم</th>
                <th>الوظيفة</th>
                <th>التكليفات</th>
                <th>التاريخ</th>
                <th>الحالة</th>
                <th>ملاحظات</th>
              </tr>
            </thead>
            <tbody>
              ${filteredMeetings.map(meeting => `
                <tr>
                  <td>${meeting.rank}</td>
                  <td>${meeting.name}</td>
                  <td>${meeting.position}</td>
                  <td>${meeting.assignments}</td>
                  <td>${formatDate(meeting.date)}</td>
                  <td>${meeting.status}</td>
                  <td>${meeting.notes}</td>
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
    <Layout title="المقابلات اليومية" onNavigate={onNavigate}>
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all"
            >
              <Plus className="w-4 h-4" />
              إضافة مقابلة جديدة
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
              placeholder="البحث في المقابلات..."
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
                  {editingMeeting ? 'تعديل المقابلة' : 'إضافة مقابلة جديدة'}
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
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">الوظيفة</label>
                      <select
                        value={formData.position}
                        onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        required
                      >
                        <option value="">اختر الوظيفة</option>
                        {positions.map(position => (
                          <option key={position} value={position}>{position}</option>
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
                      <label className="block text-sm font-medium text-gray-700 mb-2">الحالة</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as Meeting['status'] })}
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
                    <label className="block text-sm font-medium text-gray-700 mb-2">تكليفات أثناء اللقاء</label>
                    <textarea
                      value={formData.assignments}
                      onChange={(e) => setFormData({ ...formData, assignments: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      rows={3}
                      placeholder="التكليفات والمهام المطلوبة"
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
                      {editingMeeting ? 'تحديث' : 'حفظ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditingMeeting(null);
                        setFormData({ rank: '', name: '', position: '', assignments: '', date: '', notes: '', status: 'منتظر' });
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

        {/* Meetings List */}
        <div className="grid grid-cols-1 gap-4">
          {filteredMeetings.map((meeting) => (
            <div key={meeting.id} className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{meeting.rank} {meeting.name}</h3>
                    <p className="text-sm text-gray-600">{meeting.position}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[meeting.status]}`}>
                    {meeting.status}
                  </span>
                  <select
                    value={meeting.status}
                    onChange={(e) => handleStatusChange(meeting.id, e.target.value as Meeting['status'])}
                    className="text-xs border rounded px-2 py-1"
                  >
                    {statusOptions.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-gray-500">التاريخ:</span>
                  <span className="font-medium">{formatDate(meeting.date)}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-500">الوظيفة:</span>
                  <span className="font-medium">{meeting.position}</span>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">التكليفات أثناء اللقاء:</p>
                  <p className="text-gray-600 text-sm mt-1">{meeting.assignments}</p>
                </div>
                
                {meeting.notes && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">ملاحظات:</p>
                    <p className="text-gray-600 text-sm mt-1">{meeting.notes}</p>
                  </div>
                )}
              </div>
              
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => handleEdit(meeting)}
                  className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                >
                  تعديل
                </button>
                <button
                  onClick={() => handleDelete(meeting.id)}
                  className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
          
          {filteredMeetings.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl shadow-lg">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">لا توجد مقابلات مسجلة</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default MeetingsPage;