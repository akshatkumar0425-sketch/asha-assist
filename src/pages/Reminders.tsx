import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, User, Phone, CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react';
import { blink } from '@/lib/blink';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';
import { format, isToday, isTomorrow, isPast, parseISO } from 'date-fns';

interface FollowUp {
  id: string;
  patientName: string;
  nextFollowUp: string;
  category: string;
  isHighRisk: string;
}

export default function Reminders() {
  const { user } = useAuth();
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFollowUps();
  }, [user]);

  const fetchFollowUps = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await blink.db.records.list({
        where: { userId: user.id },
        orderBy: { nextFollowUp: 'asc' }
      });
      // Filter out records without follow-up dates
      setFollowUps(data.filter(r => r.nextFollowUp) as FollowUp[]);
    } catch (err) {
      toast.error('Failed to fetch follow-ups');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isPast(date) && !isToday(date)) return 'bg-red-100 text-red-600 border-red-200';
    if (isToday(date)) return 'bg-amber-100 text-amber-600 border-amber-200';
    return 'bg-emerald-100 text-emerald-600 border-emerald-200';
  };

  const getStatusLabel = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isPast(date) && !isToday(date)) return 'Overdue';
    if (isToday(date)) return 'Due Today';
    if (isTomorrow(date)) return 'Due Tomorrow';
    return format(date, 'MMM d, yyyy');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Follow-ups & Events</h1>
          <p className="text-xl text-slate-600">Don't miss a patient check-up.</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 text-center min-w-[120px]">
          <p className="text-sm font-bold text-slate-400 uppercase">Today</p>
          <p className="text-3xl font-bold text-primary">{format(new Date(), 'dd')}</p>
          <p className="text-sm font-bold text-slate-900">{format(new Date(), 'MMM')}</p>
        </div>
      </div>

      <div className="space-y-6">
        {loading ? (
          <div className="py-20 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-lg text-slate-500">Syncing calendar...</p>
          </div>
        ) : followUps.length > 0 ? (
          followUps.map((item) => (
            <div
              key={item.id}
              className="group bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-all flex flex-col md:flex-row"
            >
              <div className={`md:w-40 flex flex-col items-center justify-center p-6 border-b md:border-b-0 md:border-r border-slate-50 ${
                Number(item.isHighRisk) > 0 ? 'bg-red-50' : 'bg-slate-50'
              }`}>
                <span className={`text-sm font-bold uppercase tracking-widest mb-1 ${
                  Number(item.isHighRisk) > 0 ? 'text-red-600' : 'text-slate-400'
                }`}>
                  {item.category}
                </span>
                <p className="text-lg font-bold text-slate-900">{getStatusLabel(item.nextFollowUp)}</p>
              </div>

              <div className="flex-1 p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg ${
                    Number(item.isHighRisk) > 0 ? 'bg-red-600' : 'bg-primary'
                  }`}>
                    <User className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-1">{item.patientName}</h3>
                    <div className="flex items-center gap-3 text-slate-500">
                      <Clock className="w-4 h-4" />
                      <span className="text-lg">Follow-up Visit</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button className="flex-1 md:flex-none px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                    <Phone className="w-5 h-5" />
                    Call
                  </button>
                  <button 
                    onClick={() => {
                      toast.success('Follow-up marked as completed');
                    }}
                    className="flex-1 md:flex-none px-6 py-3 bg-primary text-white font-bold rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    Done
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CalendarIcon className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">No upcoming follow-ups</h3>
            <p className="text-lg text-slate-500 max-w-sm mx-auto">
              Your calendar is clear. New follow-ups appear here after recording patient visits.
            </p>
          </div>
        )}
      </div>

      <div className="bg-primary p-10 rounded-[3rem] text-white relative overflow-hidden shadow-2xl">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-4">Immunization Drive</h2>
          <p className="text-xl opacity-90 mb-8 max-w-md">
            Polio vaccination drive starts this Monday. Ensure all child health records are updated.
          </p>
          <div className="flex items-center gap-4">
            <div className="px-6 py-2 bg-white/20 backdrop-blur-md rounded-full font-bold">
              March 18, 2024
            </div>
            <div className="px-6 py-2 bg-white/20 backdrop-blur-md rounded-full font-bold">
              All Centers
            </div>
          </div>
        </div>
        <CalendarIcon className="absolute -bottom-10 -right-10 w-64 h-64 opacity-10" />
      </div>
    </div>
  );
}
