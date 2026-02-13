import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, AlertCircle, ChevronRight, BarChart3, Users, HeartPulse, Activity } from 'lucide-react';
import { blink } from '@/lib/blink';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface HealthRecord {
  id: string;
  patientName: string;
  age: string;
  symptoms: string;
  category: string;
  isHighRisk: string;
  isPregnant: string;
  nextFollowUp: string;
  notes: string;
  createdAt: string;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'high-risk' | 'pregnant'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecords();
  }, [user]);

  const fetchRecords = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await blink.db.records.list({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' }
      });
      setRecords(data as HealthRecord[]);
    } catch (err) {
      toast.error('Failed to fetch records');
    } finally {
      setLoading(false);
    }
  };

  const filteredRecords = records.filter(r => {
    const matchesSearch = r.patientName.toLowerCase().includes(search.toLowerCase()) || 
                         r.symptoms.toLowerCase().includes(search.toLowerCase());
    if (filter === 'high-risk') return matchesSearch && Number(r.isHighRisk) > 0;
    if (filter === 'pregnant') return matchesSearch && Number(r.isPregnant) > 0;
    return matchesSearch;
  });

  const stats = [
    { name: 'Total Visits', value: records.length, icon: Users, color: 'text-primary', bg: 'bg-primary/10' },
    { name: 'High Risk', value: records.filter(r => Number(r.isHighRisk) > 0).length, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-100' },
    { name: 'Maternal', value: records.filter(r => Number(r.isPregnant) > 0).length, icon: HeartPulse, color: 'text-rose-600', bg: 'bg-rose-100' },
    { name: 'Active Care', value: records.filter(r => new Date(r.nextFollowUp) > new Date()).length, icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  ];

  // Analytics data for the week
  const getChartData = () => {
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => ({
      date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
      visits: records.filter(r => r.createdAt.startsWith(date)).length
    }));
  };

  const exportData = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Patient Name,Age,Symptoms,Category,High Risk,Pregnant,Next Follow-up,Date\n" + 
      records.map(r => `${r.patientName},${r.age},"${r.symptoms}",${r.category},${Number(r.isHighRisk) > 0},${Number(r.isPregnant) > 0},${r.nextFollowUp},${r.createdAt}`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "asha_records.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Data exported successfully');
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Patient Dashboard</h1>
          <p className="text-xl text-slate-600">Track and manage patient health records.</p>
        </div>
        <button
          onClick={exportData}
          className="flex items-center gap-3 px-8 py-4 bg-primary text-white text-lg font-bold rounded-2xl shadow-lg hover:scale-[1.02] transition-all"
        >
          <Download className="w-6 h-6" />
          Export Report
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4`}>
              <stat.icon className="w-7 h-7" />
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">{stat.name}</p>
            <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex flex-col md:flex-row gap-6 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
                <input
                  type="text"
                  placeholder="Search name or symptom..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-primary transition-all"
                />
              </div>
              <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl">
                {(['all', 'high-risk', 'pregnant'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-6 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all ${
                      filter === f ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {f.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {loading ? (
                <div className="py-20 text-center">
                  <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="text-lg text-slate-500">Loading patient records...</p>
                </div>
              ) : filteredRecords.length > 0 ? (
                filteredRecords.map((record) => (
                  <div
                    key={record.id}
                    className={`group relative flex items-center justify-between p-6 rounded-2xl border transition-all hover:scale-[1.01] hover:shadow-md cursor-pointer ${
                      Number(record.isHighRisk) > 0 ? 'bg-red-50/50 border-red-100' : 'bg-white border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-6">
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-2xl ${
                        Number(record.isHighRisk) > 0 ? 'bg-red-600 text-white' : 'bg-primary/10 text-primary'
                      }`}>
                        {record.patientName.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-xl font-bold text-slate-900">{record.patientName}</h3>
                          {Number(record.isHighRisk) > 0 && (
                            <span className="bg-red-100 text-red-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">High Risk</span>
                          )}
                          {Number(record.isPregnant) > 0 && (
                            <span className="bg-rose-100 text-rose-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Pregnant</span>
                          )}
                        </div>
                        <p className="text-base text-slate-500">
                          {record.age}Y • {record.category} • {new Date(record.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-6 h-6 text-slate-300 group-hover:text-primary transition-colors" />
                  </div>
                ))
              ) : (
                <div className="py-20 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                  <p className="text-lg text-slate-500">No records found matching your search.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <BarChart3 className="w-6 h-6 text-primary" />
              Visits This Week
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getChartData()}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                  />
                  <Bar dataKey="visits" radius={[4, 4, 0, 0]}>
                    {getChartData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.visits > 5 ? '#1e40af' : '#3b82f6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-3xl text-white">
            <h3 className="text-xl font-bold mb-4">Quick Health Tip</h3>
            <p className="text-lg text-slate-300 leading-relaxed mb-6">
              Always monitor blood pressure for pregnant patients in their third trimester. High BP can indicate pre-eclampsia.
            </p>
            <div className="p-4 bg-white/10 rounded-2xl">
              <p className="text-xs font-bold text-primary-foreground/60 uppercase tracking-widest mb-1">Status</p>
              <p className="text-lg font-bold">System Online & Secure</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
