import { useNavigate } from 'react-router-dom';
import { Mic, LayoutDashboard, Calendar, Heart, Baby, Pill, Activity, ShieldCheck } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  const mainActions = [
    { name: 'Voice Entry', description: 'Record a patient visit', icon: Mic, path: '/voice', color: 'bg-primary' },
    { name: 'Dashboard', description: 'View all patient records', icon: LayoutDashboard, path: '/dashboard', color: 'bg-indigo-600' },
    { name: 'Reminders', description: 'Follow-ups & Events', icon: Calendar, path: '/reminders', color: 'bg-amber-600' },
  ];

  const modules = [
    { name: 'Pregnancy', icon: Heart, path: '/pregnancy', color: 'text-rose-600', bgColor: 'bg-rose-50' },
    { name: 'Child Health', icon: Baby, path: '/child-health', color: 'text-sky-600', bgColor: 'bg-sky-50' },
    { name: 'Medicine Log', icon: Pill, path: '/medicine', color: 'text-emerald-600', bgColor: 'bg-emerald-50' },
    { name: 'Chronic', icon: Activity, path: '/chronic', color: 'text-violet-600', bgColor: 'bg-violet-50' },
  ];

  return (
    <div className="space-y-12 animate-fade-in">
      <section>
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-primary/10 rounded-2xl">
            <ShieldCheck className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Welcome, Worker</h1>
            <p className="text-xl text-slate-600">What would you like to do today?</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mainActions.map((action) => (
            <button
              key={action.path}
              onClick={() => navigate(action.path)}
              className="group relative flex flex-col items-start p-8 rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all overflow-hidden text-left"
            >
              <div className={`p-5 ${action.color} text-white rounded-2xl mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
                <action.icon className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{action.name}</h2>
              <p className="text-lg text-slate-500">{action.description}</p>
              
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <action.icon className="w-32 h-32" />
              </div>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
          Specialized Modules
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {modules.map((module) => (
            <button
              key={module.path}
              onClick={() => navigate(module.path)}
              className="flex flex-col items-center p-8 rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all"
            >
              <div className={`p-6 ${module.bgColor} ${module.color} rounded-full mb-4`}>
                <module.icon className="w-10 h-10" />
              </div>
              <span className="text-xl font-bold text-slate-800">{module.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-primary/5 rounded-3xl p-10 border border-primary/10">
        <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
          <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center shadow-md">
            <ShieldCheck className="w-12 h-12 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Did you know?</h3>
            <p className="text-xl text-slate-600">
              ASHA Assist works offline. Your records will automatically sync to the server when you are back in network.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
