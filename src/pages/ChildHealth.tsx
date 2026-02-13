import React, { useState, useEffect } from 'react';
import { Baby, Search, Plus, Scale, Ruler, History, Syringe } from 'lucide-react';
import { blink } from '@/lib/blink';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function ChildHealth() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  const [formData, setFormData] = useState({
    vaccineName: '',
    weight: '',
    height: '',
    notes: ''
  });

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const pData = await blink.db.records.list({
        where: { userId: user.id, category: 'Pediatrics' }
      });
      setPatients(pData);
      const lData = await blink.db.child_health_logs.list({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' }
      });
      setLogs(lData);
    } catch (err) { toast.error('Failed to fetch child health data'); } finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return toast.error('Please select a child');
    try {
      await blink.db.child_health_logs.create({
        id: `child_${Date.now()}`,
        patientId: selectedPatient,
        ...formData,
        userId: user?.id,
        createdAt: new Date().toISOString()
      });
      toast.success('Child health log saved');
      setIsAdding(false);
      fetchData();
    } catch (err) { toast.error('Failed to save log'); }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-sky-100 text-sky-600 rounded-3xl">
            <Baby className="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Child Health</h1>
            <p className="text-xl text-slate-600">Vaccination & Growth monitoring.</p>
          </div>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-3 px-8 py-4 bg-sky-600 text-white text-lg font-bold rounded-2xl shadow-lg hover:scale-[1.02] transition-all"
        >
          {isAdding ? 'View Records' : <><Plus className="w-6 h-6" /> Log Milestone</>}
        </button>
      </div>

      {isAdding ? (
        <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl p-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-lg font-bold text-slate-700">Select Child</label>
              <select value={selectedPatient} onChange={(e) => setSelectedPatient(e.target.value)}
                className="w-full p-4 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-sky-500 transition-all">
                <option value="">Choose Child...</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.patientName} ({p.age}Y)</option>)}
              </select>
            </div>
            <div className="space-y-3">
              <label className="text-lg font-bold text-slate-700">Vaccine / Milestone</label>
              <div className="relative">
                <Syringe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
                <input type="text" placeholder="e.g. Polio, BCG" value={formData.vaccineName}
                  onChange={(e) => setFormData({...formData, vaccineName: e.target.value})}
                  className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-sky-500 transition-all" />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-lg font-bold text-slate-700">Weight (kg)</label>
              <div className="relative">
                <Scale className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
                <input type="text" placeholder="e.g. 12" value={formData.weight}
                  onChange={(e) => setFormData({...formData, weight: e.target.value})}
                  className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-sky-500 transition-all" />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-lg font-bold text-slate-700">Height (cm)</label>
              <div className="relative">
                <Ruler className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
                <input type="text" placeholder="e.g. 85" value={formData.height}
                  onChange={(e) => setFormData({...formData, height: e.target.value})}
                  className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-sky-500 transition-all" />
              </div>
            </div>
          </div>
          <button type="submit" className="w-full py-6 bg-sky-600 text-white text-xl font-bold rounded-2xl shadow-lg hover:bg-sky-700 transition-all">Save Growth Log</button>
        </form>
      ) : (
        <div className="space-y-6">
          {logs.map((log) => {
            const patient = patients.find(p => p.id === log.patientId);
            return (
              <div key={log.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-8">
                <div className="flex items-center gap-6 md:w-1/3">
                  <div className="w-16 h-16 bg-sky-50 text-sky-600 rounded-2xl flex items-center justify-center font-bold text-2xl">{patient?.patientName?.charAt(0) || 'C'}</div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900">{patient?.patientName || 'Unknown Child'}</h3>
                    <p className="text-lg text-slate-500">{log.vaccineName || 'Growth Check'}</p>
                  </div>
                </div>
                <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-6 text-center">
                  <div className="bg-slate-50 p-4 rounded-2xl"><p className="text-xs font-bold text-slate-400 uppercase">Weight</p><p className="text-xl font-bold text-slate-900">{log.weight} kg</p></div>
                  <div className="bg-slate-50 p-4 rounded-2xl"><p className="text-xs font-bold text-slate-400 uppercase">Height</p><p className="text-xl font-bold text-slate-900">{log.height} cm</p></div>
                  <div className="bg-slate-50 p-4 rounded-2xl hidden md:block"><p className="text-xs font-bold text-slate-400 uppercase">Date</p><p className="text-xl font-bold text-slate-900">{format(new Date(log.createdAt), 'MMM d, yyyy')}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
