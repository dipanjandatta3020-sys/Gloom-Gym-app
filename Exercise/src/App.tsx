import React from 'react';
import { Dumbbell, ChevronRight, Users, Utensils, User } from 'lucide-react';

const programs = [
  { title: 'Weight Loss Plan', subtitle: 'Assigned to John • Updated 2 days ago' },
  { title: 'Build Muscle Mass', subtitle: 'Assigned to John • Updated 5 days ago' },
  { title: 'Strength Training', subtitle: 'Assigned to John • Updated 1 week ago' },
  { title: 'Bodyweight Fitness', subtitle: 'Assigned to John • Updated 1 week ago' },
];

export default function App() {
  return (
    <div className="min-h-screen bg-[#EBF2FA] flex items-center justify-center p-4 font-sans text-slate-800">
      {/* Mobile Device Container */}
      <div className="w-full max-w-[400px] h-[850px] bg-[#EBF2FA] rounded-[48px] shadow-[12px_12px_36px_rgba(163,177,198,0.5),-12px_-12px_36px_rgba(255,255,255,0.8)] relative overflow-hidden flex flex-col border-[8px] border-[#EBF2FA]">
        
        {/* Header */}
        <div className="pt-12 pb-6 px-6 text-center z-10 relative">
          <h1 className="text-xl font-medium text-slate-700 tracking-wide">Exercise Programs</h1>
          {/* Subtle top inner shadow overlay for the screen edge effect */}
          <div className="absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-black/5 to-transparent pointer-events-none"></div>
        </div>

        {/* Content Scrollable Area */}
        <div className="flex-1 overflow-y-auto px-6 pb-32 no-scrollbar">
          <h2 className="text-[15px] font-medium text-slate-700 mb-4 ml-1">Your Programs</h2>
          
          <div className="space-y-4">
            {programs.map((prog, idx) => (
              <div key={idx} className="bg-[#EBF2FA] rounded-[24px] p-4 flex items-center gap-4 shadow-[6px_6px_16px_rgba(163,177,198,0.5),-6px_-6px_16px_rgba(255,255,255,0.8)] cursor-pointer hover:shadow-[4px_4px_10px_rgba(163,177,198,0.5),-4px_-4px_10px_rgba(255,255,255,0.8)] transition-shadow">
                {/* Icon */}
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#48B5FF] to-[#1B8BFF] flex items-center justify-center text-white shrink-0 shadow-inner">
                  <Dumbbell size={20} className="text-white" />
                </div>
                
                {/* Text */}
                <div className="flex-1">
                  <h3 className="text-[15px] font-medium text-slate-700">{prog.title}</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">{prog.subtitle}</p>
                </div>
                
                {/* Chevron */}
                <ChevronRight size={20} className="text-slate-400 shrink-0" />
              </div>
            ))}
          </div>

          <div className="mt-10 text-center px-4">
            <p className="text-[13px] text-slate-500 leading-relaxed">
              Create and manage training programs<br/>for your clients.
            </p>
          </div>

          {/* Create Button Container */}
          <div className="mt-8 bg-[#EBF2FA] rounded-[32px] p-2 shadow-[6px_6px_16px_rgba(163,177,198,0.5),-6px_-6px_16px_rgba(255,255,255,0.8)]">
            <button className="w-full py-4 rounded-[24px] bg-gradient-to-r from-[#48B5FF] to-[#1B8BFF] text-white font-medium text-[15px] shadow-[0_4px_10px_rgba(27,139,255,0.3)] hover:opacity-90 transition-opacity">
              Create Training Program
            </button>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="absolute bottom-6 left-6 right-6 bg-[#EBF2FA] rounded-[32px] p-2 shadow-[6px_6px_16px_rgba(163,177,198,0.5),-6px_-6px_16px_rgba(255,255,255,0.8)] flex justify-between items-center">
          <NavItem icon={<Users size={22} />} label="Clients" />
          <NavItem icon={<Dumbbell size={22} />} label="Exercise" />
          <NavItem icon={<Utensils size={22} />} label="Diet" active />
          <NavItem icon={<User size={22} />} label="Profile" />
        </div>
        
        {/* Home Indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-300 rounded-full"></div>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  if (active) {
    return (
      <div className="flex flex-col items-center justify-center w-[96px] h-[64px] bg-gradient-to-b from-[#48B5FF] to-[#1B8BFF] rounded-[24px] text-white shadow-[0_4px_10px_rgba(27,139,255,0.3)]">
        {icon}
        <span className="text-[11px] font-medium mt-1">{label}</span>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center w-[64px] h-[64px] text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">
      {icon}
      <span className="text-[11px] font-medium mt-1">{label}</span>
    </div>
  );
}
