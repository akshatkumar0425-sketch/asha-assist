import React, { useState, useEffect } from 'react';
import { Pill, Search, Plus, Clock, Calendar, History } from 'lucide-react';
import { blink } from '@/lib/blink';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function MedicineLog() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  const [formData, setFormData] = useState({
    medicineName: '',
    dosage: '',
    duration: ''
  });

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const pData = await blink.db.records.list({ where: { userId: user.id } });
      setPatients(pData);
      const lData = await blink.db.medicine_logs.list({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
      setLogs(lData);
    } catch (err) { toast.error('Failed to fetch medicine logs'); } finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return toast.error('Please select a patient');
    try {
      await blink.db.medicine_logs.create({
        id: `med_${Date.now()}`,
        patientId: selectedPatient,
        ...formData,
        userId: user?.id,
        createdAt: new Date().toISOString()
      });
      toast.success('Medicine log saved');
      setIsAdding(false);
      fetchData();
    } catch (err) { toast.error('Failed to save log'); }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-emerald-100 text-emerald-600 rounded-3xl">
            <Pill className="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Medicine Log</h1>
            <p className="text-xl text-slate-600">Dosage & Duration tracking.</p>
          </div>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-3 px-8 py-4 bg-emerald-600 text-white text-lg font-bold rounded-2xl shadow-lg hover:scale-[1.02] transition-all"
        >
          {isAdding ? 'View Logs' : <><Plus className="w-6 h-6" /> Log Medicine</>}
        </button>
      </div>

      {isAdding ? (
        <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl p-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-lg font-bold text-slate-700">Select Patient</label>
              <select value={selectedPatient} onChange={(e) => setSelectedPatient(e.target.value)}
                className="w-full p-4 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-emerald-500 transition-all">
                <option value="">Choose Patient...</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.patientName} ({p.age}Y)</option>)}
              </select>
            </div>
            <div className="space-y-3">
              <label className="text-lg font-bold text-slate-700">Medicine Name</label>
              <input type="text" placeholder="e.g. Paracetamol" value={formData.medicineName}
                onChange={(e) => setFormData({...formData, medicineName: e.target.value})}
                className="w-full p-4 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-emerald-500 transition-all" />
            </div>
            <div className="space-y-3">
              <label className="text-lg font-bold text-slate-700">Dosage</label>
              <input type="text" placeholder="e.g. 500mg, Twice a day" value={formData.dosage}
                onChange={(e) => setFormData({...formData, dosage: e.target.value})}
                className="w-full p-4 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-emerald-500 transition-all" />
            </div>
            <div className="space-y-3">
              <label className="text-lg font-bold text-slate-700">Duration</label>
              <input type="text" placeholder="e.g. 5 Days" value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: e.target.value})}
                className="w-full p-4 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-emerald-500 transition-all" />
            </div>
          </div>
          <button type="submit" className="w-full py-6 bg-emerald-600 text-white text-xl font-bold rounded-2xl shadow-lg hover:bg-emerald-700 transition-all">Save Medication Log</button>
        </form>
      ) : (
        <div className="space-y-6">
          {logs.map((log) => {
            const patient = patients.find(p => p.id === log.patientId);
            return (
              <div key={log.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-8 items-center">
                <div className="flex items-center gap-6 md:w-1/3">
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center font-bold text-2xl">{patient?.patientName?.charAt(0) || 'P'}</div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900">{patient?.patientName || 'Unknown Patient'}</h3>
                    <p className="text-lg text-slate-500">{log.medicineName}</p>
                  </div>
                </div>
                <div className="flex-1 grid grid-cols-2 gap-6">
                   <div className="flex items-center gap-3"><Clock className="text-emerald-500" /> <span className="text-lg font-medium">{log.dosage}</span></div>
                   <div className="flex items-center gap-3"><Calendar className="text-emerald-500" /> <span className="text-lg font-medium">{log.duration}</span></div>
                </div>
                <div className="text-right"><p className="text-lg font-bold text-slate-400">{format(new Date(log.createdAt), 'MMM d, yyyy')}</p></div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
