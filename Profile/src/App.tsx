import React from 'react';
import {
  Pencil,
  FileEdit,
  Settings,
  HelpCircle,
  ChevronRight,
  Users,
  Dumbbell,
  Utensils,
  User
} from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-[#eef2f9] sm:p-8 flex items-center justify-center font-sans text-slate-700">
      {/* Mobile Container */}
      <div className="w-full h-screen sm:h-[850px] max-w-[400px] bg-[#eef2f9] sm:rounded-[40px] sm:shadow-[10px_10px_30px_#d1d9e6,-10px_-10px_30px_#ffffff] overflow-hidden flex flex-col relative sm:border-4 border-white/40">
        
        {/* Header */}
        <div className="pt-14 pb-6 px-6 text-center">
          <h1 className="text-xl font-medium text-slate-700">Profile</h1>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 pb-32 no-scrollbar">
          
          {/* Profile Info */}
          <div className="flex flex-col items-center mb-10">
            <div className="relative">
              <div className="w-32 h-32 rounded-full p-2 bg-[#eef2f9] shadow-[8px_8px_16px_#d1d9e6,-8px_-8px_16px_#ffffff] flex items-center justify-center">
                <img 
                  src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&h=200" 
                  alt="Dipanjan Datta" 
                  className="w-full h-full rounded-full object-cover border-4 border-white"
                />
              </div>
              <button className="absolute bottom-1 right-1 w-8 h-8 bg-[#eef2f9] rounded-full flex items-center justify-center shadow-[4px_4px_10px_#d1d9e6,-4px_-4px_10px_#ffffff] text-[#3b9ae1] border-2 border-white">
                <Pencil size={14} fill="currentColor" className="text-[#3b9ae1]" />
              </button>
            </div>
            <h2 className="mt-6 text-2xl font-medium text-slate-700">Dipanjan Datta</h2>
            <p className="text-slate-500 text-sm mt-1">Fitness Coach</p>
          </div>

          {/* Menu Items */}
          <div className="space-y-5">
            <MenuItem 
              icon={<FileEdit size={20} className="text-white" />} 
              title="Manage Templates" 
              subtitle="Client Data" 
            />
            <MenuItem 
              icon={<Settings size={20} className="text-white" />} 
              title="Settings" 
            />
            <MenuItem 
              icon={<HelpCircle size={20} className="text-white" />} 
              title="Help & Support" 
            />
          </div>

          {/* Log Out Button */}
          <div className="mt-12">
            <button className="w-full py-4 rounded-3xl bg-[#eef2f9] shadow-[8px_8px_16px_#d1d9e6,-8px_-8px_16px_#ffffff] text-[#298be2] font-medium text-lg active:shadow-[inset_4px_4px_8px_#d1d9e6,inset_-4px_-4px_8px_#ffffff] transition-all">
              Log Out
            </button>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="absolute bottom-8 left-6 right-6 h-20 bg-[#eef2f9] rounded-3xl shadow-[8px_8px_16px_#d1d9e6,-8px_-8px_16px_#ffffff] flex items-center justify-between px-2 z-10">
          <NavItem icon={<Users size={24} />} label="Clients" />
          <NavItem icon={<Dumbbell size={24} />} label="Exercise" />
          <NavItem icon={<Utensils size={24} />} label="Diet" />
          <NavItem icon={<User size={24} />} label="Profile" active />
        </div>

        {/* iOS Home Indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-300/50 rounded-full"></div>
      </div>
    </div>
  );
}

function MenuItem({ icon, title, subtitle }: { icon: React.ReactNode, title: string, subtitle?: string }) {
  return (
    <button className="w-full flex items-center p-4 rounded-3xl bg-[#eef2f9] shadow-[8px_8px_16px_#d1d9e6,-8px_-8px_16px_#ffffff] active:shadow-[inset_4px_4px_8px_#d1d9e6,inset_-4px_-4px_8px_#ffffff] transition-all group">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#5bb5f9] to-[#298be2] flex items-center justify-center shadow-[inset_2px_2px_4px_rgba(255,255,255,0.4),2px_2px_8px_rgba(41,139,226,0.4)]">
        {icon}
      </div>
      <div className="ml-5 flex-1 text-left">
        <h3 className="text-slate-700 font-medium text-lg">{title}</h3>
        {subtitle && <p className="text-slate-400 text-sm">{subtitle}</p>}
      </div>
      <ChevronRight size={24} className="text-slate-400 group-active:text-slate-600 mr-2" />
    </button>
  );
}

function NavItem({ icon, label, active }: { icon: React.ReactNode, label: string, active?: boolean }) {
  if (active) {
    return (
      <button className="flex flex-col items-center justify-center px-6 h-16 rounded-2xl bg-gradient-to-br from-[#5bb5f9] to-[#298be2] text-white shadow-[4px_4px_12px_rgba(41,139,226,0.4)]">
        {icon}
        <span className="text-xs mt-1 font-medium">{label}</span>
      </button>
    );
  }
  return (
    <button className="flex flex-col items-center justify-center w-16 h-16 text-slate-400 hover:text-[#298be2] transition-colors">
      {icon}
      <span className="text-xs mt-1 font-medium">{label}</span>
    </button>
  );
}
