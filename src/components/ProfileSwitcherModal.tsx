import React, { useState } from 'react';
import type { ProfileVaultRecord } from '../auth/profileSessionManager';
import { Lock, Plus, Trash2, UserCheck, X } from 'lucide-react';

interface ProfileSwitcherModalProps {
  isOpen: boolean;
  profiles: ProfileVaultRecord[];
  activeProfileName: string | null;
  onSwitchProfile: (profileId: string, passcode?: string) => Promise<{ ok: boolean; reason?: string }>;
  onDeleteProfile: (profileId: string) => void;
  onCreateNew: () => void;
  onClose: () => void;
}

export const ProfileSwitcherModal: React.FC<ProfileSwitcherModalProps> = ({
  isOpen,
  profiles,
  activeProfileName,
  onSwitchProfile,
  onDeleteProfile,
  onCreateNew,
  onClose,
}) => {
  const [selectedLockedId, setSelectedLockedId] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSelect = async (record: ProfileVaultRecord) => {
    setErrorMsg(null);
    if (record.passcodeHash) {
      setSelectedLockedId(record.id);
      setPinInput('');
      return;
    }
    const res = await onSwitchProfile(record.id);
    if (!res.ok) {
      setErrorMsg(res.reason || 'Unable to switch profile.');
    } else {
      onClose();
    }
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLockedId) return;
    const res = await onSwitchProfile(selectedLockedId, pinInput);
    if (!res.ok) {
      setErrorMsg(res.reason || 'Incorrect PIN.');
    } else {
      setSelectedLockedId(null);
      setPinInput('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="w-full max-w-md bg-slate-900 border-2 border-lime-500/40 rounded-2xl p-6 shadow-2xl flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-100">Athlete Profile Vault</h2>
            <p className="text-xs text-slate-400">Switch local runner accounts securely</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Profile Switcher"
            className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X size={16} />
          </button>
        </div>

        {errorMsg && (
          <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {selectedLockedId ? (
          <form onSubmit={handleUnlockSubmit} className="flex flex-col gap-3 bg-slate-950/70 p-4 rounded-xl border border-amber-500/30">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
              <Lock size={14} />
              <span>Enter Passcode to Unlock Profile</span>
            </div>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter profile PIN..."
              autoFocus
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-lime-400"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedLockedId(null);
                  setErrorMsg(null);
                }}
                className="px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded-lg bg-lime-500 hover:bg-lime-400 text-slate-950 font-black text-xs uppercase"
              >
                Unlock & Switch
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
            {profiles.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                No saved athlete profiles yet. Create your first runner profile below!
              </div>
            ) : (
              profiles.map((p) => {
                const isActive = activeProfileName === p.profile.name;
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between p-3 rounded-xl border transition ${
                      isActive
                        ? 'bg-lime-500/15 border-lime-500/50'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <button
                      onClick={() => handleSelect(p)}
                      className="flex items-center gap-3 text-left flex-1"
                    >
                      <div className="w-8 h-8 rounded-lg bg-lime-500/20 text-lime-400 font-black flex items-center justify-center text-sm">
                        {p.profile.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                          <span>{p.profile.name}</span>
                          {p.passcodeHash && <Lock size={11} className="text-amber-400" />}
                          {isActive && <UserCheck size={12} className="text-lime-400" />}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {p.profile.currentWeightKg}kg → {p.profile.targetWeightKg}kg • BMI {p.profile.initialBMI}
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => onDeleteProfile(p.id)}
                      aria-label={`Delete ${p.profile.name}`}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}

        <button
          onClick={() => {
            onClose();
            onCreateNew();
          }}
          className="w-full py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5 transition"
        >
          <Plus size={14} />
          <span>Register New Athlete Profile</span>
        </button>
      </div>
    </div>
  );
};
