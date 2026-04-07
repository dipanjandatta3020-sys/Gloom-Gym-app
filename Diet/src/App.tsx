/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Users, Dumbbell, Utensils, User, ChevronRight } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-[#e2e8f0] sm:bg-slate-200 flex items-center justify-center p-4 font-sans text-slate-800">
      {/* Mobile Device Container */}
      <div className="w-full max-w-[390px] h-[844px] bg-[#eef2f9] sm:rounded-[40px] shadow-2xl relative overflow-hidden flex flex-col sm:border-[8px] border-white/40">
        
        {/* Header */}
        <div className="pt-14 pb-5 px-6 text-center bg-[#eef2f9] rounded-b-[32px] shadow-[0_10px_20px_rgba(174,192,216,0.2)] z-10 relative">
          <h1 className="text-[18px] font-medium text-slate-700">Diet Plans</h1>
        </div>

        {/* Content Scrollable Area */}
        <div className="flex-1 overflow-y-auto px-6 pt-8 pb-64 no-scrollbar">
          <h2 className="text-[15px] text-slate-600 mb-4 ml-1">Your Diet Plans</h2>

          {/* List Items */}
          <div className="space-y-4">
            {/* Card 1 */}
            <div className="bg-[#eef2f9] p-3.5 rounded-2xl flex items-center shadow-[6px_6px_16px_rgba(174,192,216,0.4),-6px_-6px_16px_rgba(255,255,255,0.9)] cursor-pointer active:shadow-[inset_4px_4px_8px_rgba(174,192,216,0.4),inset_-4px_-4px_8px_rgba(255,255,255,0.9)] transition-all">
              <div className="w-11 h-11 rounded-full bg-gradient-to-b from-[#56bcf9] to-[#2495e8] flex items-center justify-center shadow-[0_4px_10px_rgba(36,149,232,0.3)] shrink-0">
                <Utensils className="w-5 h-5 text-white" />
              </div>
              <div className="ml-4 flex-1">
                <h3 className="text-[15px] font-medium text-slate-700">Muscle Gain Diet</h3>
                <p className="text-[12px] text-slate-500 mt-0.5">Assigned to Rahul • Updated today</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
            </div>

            {/* Card 2 */}
            <div className="bg-[#eef2f9] p-3.5 rounded-2xl flex items-center shadow-[6px_6px_16px_rgba(174,192,216,0.4),-6px_-6px_16px_rgba(255,255,255,0.9)] cursor-pointer active:shadow-[inset_4px_4px_8px_rgba(174,192,216,0.4),inset_-4px_-4px_8px_rgba(255,255,255,0.9)] transition-all">
              <div className="w-11 h-11 rounded-full bg-gradient-to-b from-[#56bcf9] to-[#2495e8] flex items-center justify-center shadow-[0_4px_10px_rgba(36,149,232,0.3)] shrink-0">
                <Utensils className="w-5 h-5 text-white" />
              </div>
              <div className="ml-4 flex-1">
                <h3 className="text-[15px] font-medium text-slate-700">Fat Loss Meal Plan</h3>
                <p className="text-[12px] text-slate-500 mt-0.5">Assigned to Rahul • Updated today</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
            </div>
          </div>

          {/* Empty State / Info */}
          <div className="mt-12 text-center px-4">
            <p className="text-[14px] text-slate-500 leading-relaxed">
              Create and manage personalized<br/>diet plans for your clients.
            </p>
          </div>
        </div>

        {/* Bottom Action Area */}
        <div className="absolute bottom-0 left-0 right-0 px-6 pb-8 pt-12 bg-gradient-to-t from-[#eef2f9] via-[#eef2f9] to-transparent pointer-events-none flex flex-col gap-6">
          
          {/* Create Button Container */}
          <div className="pointer-events-auto">
            <div className="bg-[#eef2f9] p-2 rounded-[24px] shadow-[6px_6px_16px_rgba(174,192,216,0.4),-6px_-6px_16px_rgba(255,255,255,0.9)]">
              <button className="w-full py-3.5 rounded-[18px] bg-gradient-to-b from-[#4bc0f9] to-[#1488e4] text-white font-medium text-[16px] shadow-[0_4px_12px_rgba(20,136,228,0.4),inset_0_2px_4px_rgba(255,255,255,0.3)] active:scale-[0.98] transition-transform">
                Create Diet Plan
              </button>
            </div>
          </div>

          {/* Bottom Navigation */}
          <div className="pointer-events-auto">
            <div className="bg-[#eef2f9] h-[76px] rounded-[30px] shadow-[6px_6px_16px_rgba(174,192,216,0.4),-6px_-6px_16px_rgba(255,255,255,0.9)] flex items-center justify-between px-3">
              
              <button className="flex flex-col items-center justify-center w-[60px] h-[60px] rounded-2xl text-slate-400 hover:text-slate-600 transition-colors">
                <Users className="w-6 h-6 mb-1" />
                <span className="text-[11px] font-medium">Clients</span>
              </button>

              <button className="flex flex-col items-center justify-center w-[60px] h-[60px] rounded-2xl text-slate-400 hover:text-slate-600 transition-colors">
                <Dumbbell className="w-6 h-6 mb-1" />
                <span className="text-[11px] font-medium">Exercise</span>
              </button>

              <button className="flex flex-col items-center justify-center w-[76px] h-[60px] rounded-[22px] bg-gradient-to-b from-[#4bc0f9] to-[#1488e4] text-white shadow-[0_4px_12px_rgba(20,136,228,0.4),inset_0_2px_4px_rgba(255,255,255,0.3)]">
                <Utensils className="w-6 h-6 mb-1" />
                <span className="text-[11px] font-medium">Diet</span>
              </button>

              <button className="flex flex-col items-center justify-center w-[60px] h-[60px] rounded-2xl text-slate-400 hover:text-slate-600 transition-colors">
                <User className="w-6 h-6 mb-1" />
                <span className="text-[11px] font-medium">Profile</span>
              </button>

            </div>
          </div>
          
          {/* Home Indicator */}
          <div className="h-1 w-32 bg-slate-300 rounded-full mx-auto mt-2"></div>
        </div>
      </div>
    </div>
  );
}
