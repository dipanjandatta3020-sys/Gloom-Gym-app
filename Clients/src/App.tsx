import React from 'react';
import { MoreHorizontal, Search, Plus, FolderDown, ChevronRight, Users, Dumbbell, Utensils, User } from 'lucide-react';

const clients = [
  { id: 1, name: 'John Doe', status: 'Diet updated today', image: 'https://picsum.photos/seed/john/100/100' },
  { id: 2, name: 'Sarah Smith', status: 'New client', image: 'https://picsum.photos/seed/sarah/100/100' },
  { id: 3, name: 'Alex Johnson', status: '5 Workouts completed', image: 'https://picsum.photos/seed/alex/100/100' },
  { id: 4, name: 'Mike Wilson', status: 'Diet updated 2d ago', image: 'https://picsum.photos/seed/mike1/100/100' },
  { id: 5, name: 'Mike Wilson', status: 'Diet updated 2d ago', image: 'https://picsum.photos/seed/mike2/100/100' },
  { id: 6, name: 'Emily Davis', status: '', image: 'https://picsum.photos/seed/emily1/100/100' },
  { id: 7, name: 'Emily Davis', status: '', image: 'https://picsum.photos/seed/emily2/100/100' },
];

export default function App() {
  return (
    <div className="min-h-screen bg-[#EBF3FA] flex justify-center items-center p-4 font-sans text-slate-800">
      {/* Mobile Device Mockup Container */}
      <div className="w-full max-w-[400px] h-[850px] bg-[#EBF3FA] rounded-[45px] shadow-[20px_20px_60px_#c5d2e0,-20px_-20px_60px_#ffffff] overflow-hidden flex flex-col relative border-[6px] border-[#EBF3FA]">
        
        {/* Header */}
        <header className="flex justify-between items-center px-6 pt-12 pb-6">
          <button className="w-12 h-12 rounded-2xl bg-[#EBF3FA] shadow-[5px_5px_10px_#c5d2e0,-5px_-5px_10px_#ffffff] flex items-center justify-center text-slate-600 active:shadow-[inset_4px_4px_8px_#c5d2e0,inset_-4px_-4px_8px_#ffffff] transition-shadow">
            <MoreHorizontal size={24} />
          </button>
          
          <h1 className="text-2xl font-semibold text-slate-800 tracking-tight">Clients</h1>
          
          <div className="flex gap-4">
            <button className="w-12 h-12 rounded-2xl bg-[#EBF3FA] shadow-[5px_5px_10px_#c5d2e0,-5px_-5px_10px_#ffffff] flex items-center justify-center text-slate-600 active:shadow-[inset_4px_4px_8px_#c5d2e0,inset_-4px_-4px_8px_#ffffff] transition-shadow">
              <Search size={22} />
            </button>
            <button className="w-12 h-12 rounded-2xl bg-[#2CB1E1] shadow-[5px_5px_10px_#c5d2e0,-5px_-5px_10px_#ffffff] flex items-center justify-center text-white active:scale-95 transition-transform">
              <Plus size={26} />
            </button>
          </div>
        </header>

        {/* Content Scrollable Area */}
        <div className="flex-1 overflow-y-auto px-6 pb-36 no-scrollbar">
          
          {/* Archived */}
          <div className="flex items-center gap-3 mb-6 px-2">
            <div className="w-8 h-8 rounded-lg bg-[#EBF3FA] shadow-[inset_2px_2px_5px_#c5d2e0,inset_-2px_-2px_5px_#ffffff] flex items-center justify-center">
               <FolderDown size={16} className="text-[#2CB1E1]" />
            </div>
            <span className="font-medium text-slate-600">Archived</span>
          </div>

          {/* Client List */}
          <div className="flex flex-col gap-5">
            {clients.map((client, index) => (
              <div 
                key={`${client.id}-${index}`} 
                className="bg-[#EBF3FA] rounded-3xl p-4 flex items-center justify-between shadow-[6px_6px_16px_#c5d2e0,-6px_-6px_16px_#ffffff] active:shadow-[inset_4px_4px_10px_#c5d2e0,inset_-4px_-4px_10px_#ffffff] transition-shadow cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="relative w-14 h-14 rounded-full p-1 bg-[#EBF3FA] shadow-[inset_2px_2px_5px_#c5d2e0,inset_-2px_-2px_5px_#ffffff]">
                    <img 
                      src={client.image} 
                      alt={client.name} 
                      className="w-full h-full rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[17px] text-slate-800">{client.name}</h3>
                    {client.status && (
                      <p className="text-[13px] text-slate-500 mt-0.5">{client.status}</p>
                    )}
                  </div>
                </div>
                <ChevronRight size={20} className="text-slate-400 mr-2" />
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="absolute bottom-0 left-0 right-0 bg-[#EBF3FA] rounded-t-[40px] shadow-[0_-10px_25px_rgba(197,210,224,0.6)] px-6 pt-6 pb-8">
          <div className="flex justify-between items-center">
            
            <button className="flex flex-col items-center gap-1.5 bg-[#2CB1E1] text-white px-7 py-3 rounded-2xl shadow-[4px_4px_12px_#c5d2e0,-4px_-4px_12px_#ffffff]">
              <Users size={24} />
              <span className="text-[11px] font-semibold tracking-wide">Clients</span>
            </button>
            
            <button className="flex flex-col items-center gap-1.5 text-slate-400 px-4 py-2 hover:text-slate-600 transition-colors">
              <Dumbbell size={24} />
              <span className="text-[11px] font-medium tracking-wide">Exercise</span>
            </button>
            
            <button className="flex flex-col items-center gap-1.5 text-slate-400 px-4 py-2 hover:text-slate-600 transition-colors">
              <Utensils size={24} />
              <span className="text-[11px] font-medium tracking-wide">Diet</span>
            </button>
            
            <button className="flex flex-col items-center gap-1.5 text-slate-400 px-4 py-2 hover:text-slate-600 transition-colors">
              <User size={24} />
              <span className="text-[11px] font-medium tracking-wide">Profile</span>
            </button>

          </div>
          
          {/* Home Indicator */}
          <div className="w-32 h-1.5 bg-slate-300 rounded-full mx-auto mt-6"></div>
        </div>

      </div>
    </div>
  );
}
