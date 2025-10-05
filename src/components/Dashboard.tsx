import React from 'react';
import { Calendar, Users, FileText, Target, TrendingUp, AlertTriangle } from 'lucide-react';
import Layout from './Layout';
import { getData, isUpcoming } from '../utils/storage';
import { Commitment, Meeting, Correspondence, Directive } from '../types';

interface DashboardProps {
  onNavigate: (page: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const commitments: Commitment[] = getData('commitments', []);
  const meetings: Meeting[] = getData('meetings', []);
  const correspondences: Correspondence[] = getData('correspondences', []);
  const directives: Directive[] = getData('directives', []);

  const upcomingCommitments = commitments.filter(c => isUpcoming(c.date));
  const pendingDirectives = directives.filter(d => d.status === 'جارى التنفيذ');

  const stats = [
    {
      id: 'commitments',
      title: 'الالتزامات اليومية',
      count: commitments.length,
      icon: Calendar,
      color: 'from-blue-500 to-blue-600',
      upcoming: upcomingCommitments.length
    },
    {
      id: 'meetings',
      title: 'المقابلات',
      count: meetings.length,
      icon: Users,
      color: 'from-green-500 to-green-600',
      upcoming: meetings.filter(m => isUpcoming(m.date)).length
    },
    {
      id: 'correspondences',
      title: 'المكاتبات',
      count: correspondences.length,
      icon: FileText,
      color: 'from-purple-500 to-purple-600',
      upcoming: correspondences.filter(c => isUpcoming(c.date)).length
    },
    {
      id: 'directives',
      title: 'التوجيهات',
      count: directives.length,
      icon: Target,
      color: 'from-orange-500 to-orange-600',
      upcoming: pendingDirectives.length
    }
  ];

  return (
    <Layout title="الصفحة الرئيسية" onNavigate={onNavigate}>
      <div className="space-y-6">
        {/* Alerts */}
        {(upcomingCommitments.length > 0 || pendingDirectives.length > 0) && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-center">
              <AlertTriangle className="w-5 h-5 text-amber-600 ml-2" />
              <h3 className="text-lg font-semibold text-amber-800">تنبيهات مهمة</h3>
            </div>
            <div className="mt-3 space-y-2">
              {upcomingCommitments.length > 0 && (
                <div className="text-amber-700">
                  • يوجد {upcomingCommitments.length} التزام قادم خلال 24 ساعة
                </div>
              )}
              {pendingDirectives.length > 0 && (
                <div className="text-amber-700">
                  • يوجد {pendingDirectives.length} توجيه قيد التنفيذ
                </div>
              )}
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div
              key={stat.id}
              className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-105"
              onClick={() => onNavigate(stat.id)}
            >
              <div className="flex items-center">
                <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-lg flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className="mr-4">
                  <h3 className="text-lg font-semibold text-gray-900">{stat.title}</h3>
                  <p className="text-3xl font-bold text-gray-800">{stat.count}</p>
                  {stat.upcoming > 0 && (
                    <p className="text-sm text-amber-600 font-medium">
                      {stat.upcoming} قادم
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Commitments */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">الالتزامات القادمة</h3>
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div className="space-y-3">
              {upcomingCommitments.slice(0, 5).map((commitment) => (
                <div key={commitment.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{commitment.type}</p>
                    <p className="text-sm text-gray-600">{commitment.location}</p>
                  </div>
                  <div className="text-sm font-medium text-blue-600">
                    {commitment.date}
                  </div>
                </div>
              ))}
              {upcomingCommitments.length === 0 && (
                <p className="text-gray-500 text-center py-4">لا توجد التزامات قادمة</p>
              )}
            </div>
          </div>

          {/* Directive Status Chart */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">إحصائيات التوجيهات</h3>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div className="space-y-4">
              {['تم التنفيذ', 'جارى التنفيذ', 'ارجاء', 'الغاء المتابعة'].map((status) => {
                const count = directives.filter(d => d.status === status).length;
                const percentage = directives.length > 0 ? (count / directives.length) * 100 : 0;
                const colors = {
                  'تم التنفيذ': 'bg-green-500',
                  'جارى التنفيذ': 'bg-blue-500',
                  'ارجاء': 'bg-yellow-500',
                  'الغاء المتابعة': 'bg-red-500'
                };
                
                return (
                  <div key={status} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">{status}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${colors[status as keyof typeof colors]}`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;