import React, { useState, useEffect } from 'react';
import { Heart, Search, Plus, Calendar, Scale, Activity, History } from 'lucide-react';
import { blink } from '@/lib/blink';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface PregnancyLog {
  id: string;
  patientId: string;
  patientName?: string;
  trimester: string;
  weight: string;
  bp: string;
  notes: string;
  createdAt: string;
}

export default function Pregnancy() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<PregnancyLog[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  const [formData, setFormData] = useState({
    trimester: '1',
    weight: '',
    bp: '',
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
        where: { userId: user.id, isPregnant: '1' }
      });
      setPatients(pData);
      
      const lData = await blink.db.pregnancy_logs.list({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' }
      });
      setLogs(lData as PregnancyLog[]);
    } catch (err) {
      toast.error('Failed to fetch pregnancy data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return toast.error('Please select a patient');
    
    try {
      await blink.db.pregnancy_logs.create({
        id: `preg_${Date.now()}`,
        patientId: selectedPatient,
        trimester: formData.trimester,
        weight: formData.weight,
        bp: formData.bp,
        notes: formData.notes,
        userId: user?.id,
        createdAt: new Date().toISOString()
      });
      
      toast.success('Pregnancy log saved');
      setIsAdding(false);
      fetchData();
    } catch (err) {
      toast.error('Failed to save log');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-rose-100 text-rose-600 rounded-3xl">
            <Heart className="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Pregnancy Tracking</h1>
            <p className="text-xl text-slate-600">Trimester milestones & ANC logs.</p>
          </div>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-3 px-8 py-4 bg-rose-600 text-white text-lg font-bold rounded-2xl shadow-lg hover:scale-[1.02] transition-all"
        >
          {isAdding ? 'View Records' : (
            <><Plus className="w-6 h-6" /> Log ANC Visit</>
          )}
        </button>
      </div>

      {isAdding ? (
        <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl p-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-lg font-bold text-slate-700">Select Patient</label>
              <select
                value={selectedPatient}
                onChange={(e) => setSelectedPatient(e.target.value)}
                className="w-full p-4 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-rose-500 transition-all"
              >
                <option value="">Choose Patient...</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.patientName} ({p.age}Y)</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-lg font-bold text-slate-700">Trimester</label>
              <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl">
                {['1', '2', '3'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setFormData({...formData, trimester: t})}
                    className={`flex-1 py-3 rounded-xl text-lg font-bold transition-all ${
                      formData.trimester === t ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    {t}{t === '1' ? 'st' : t === '2' ? 'nd' : 'rd'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-lg font-bold text-slate-700">Weight (kg)</label>
              <div className="relative">
                <Scale className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
                <input
                  type="text"
                  placeholder="e.g. 62"
                  value={formData.weight}
                  onChange={(e) => setFormData({...formData, weight: e.target.value})}
                  className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-rose-500 transition-all"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-lg font-bold text-slate-700">Blood Pressure</label>
              <div className="relative">
                <Activity className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
                <input
                  type="text"
                  placeholder="e.g. 120/80"
                  value={formData.bp}
                  onChange={(e) => setFormData({...formData, bp: e.target.value})}
                  className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-rose-500 transition-all"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-lg font-bold text-slate-700">Clinical Notes</label>
            <textarea
              rows={4}
              placeholder="Fetal movement, medication adherence, etc..."
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              className="w-full p-6 bg-slate-50 border-none rounded-2xl text-lg focus:ring-2 focus:ring-rose-500 transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full py-6 bg-rose-600 text-white text-xl font-bold rounded-2xl shadow-lg hover:bg-rose-700 transition-all"
          >
            Save ANC Log
          </button>
        </form>
      ) : (
        <div className="space-y-6">
          {logs.map((log) => {
            const patient = patients.find(p => p.id === log.patientId);
            return (
              <div key={log.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-8">
                <div className="flex items-center gap-6 md:w-1/3">
                  <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center font-bold text-2xl">
                    {patient?.patientName?.charAt(0) || 'P'}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900">{patient?.patientName || 'Unknown Patient'}</h3>
                    <p className="text-lg text-slate-500">{log.trimester} Trimester Visit</p>
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div className="bg-slate-50 p-4 rounded-2xl text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Weight</p>
                    <p className="text-xl font-bold text-slate-900">{log.weight} kg</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">BP</p>
                    <p className="text-xl font-bold text-slate-900">{log.bp}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl text-center hidden md:block">
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Date</p>
                    <p className="text-xl font-bold text-slate-900">{format(new Date(log.createdAt), 'MMM d, yyyy')}</p>
                  </div>
                </div>

                <div className="bg-rose-50/50 p-6 rounded-2xl flex-1 border border-rose-100">
                   <p className="text-sm font-bold text-rose-600 uppercase mb-2 flex items-center gap-2">
                     <History className="w-4 h-4" /> Clinical Notes
                   </p>
                   <p className="text-lg text-slate-700">{log.notes || 'No specific notes recorded.'}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
