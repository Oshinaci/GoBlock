import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, DollarSign, Globe, Bell, Shield, Clock, AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

// Custom Simple Switch Component using tailwind styling since we don't have shadcn installed
function Switch({ checked, onChange }: { checked: boolean, onChange: (c: boolean) => void }) {
  return (
    <button 
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${checked ? 'bg-primary' : 'bg-input'}`}
    >
      <span className={`pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  );
}

export default function AppSettings() {
  const [alerts, setAlerts] = useState(true);
  const [txNotif, setTxNotif] = useState(true);
  const [biometric, setBiometric] = useState(true);
  const [showResetDialog, setShowResetDialog] = useState(false);

  const settingSection = (title: string, children: React.ReactNode) => (
    <div className="mb-8">
      <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">{title}</h3>
      <div className="glass-card border-border overflow-hidden divide-y divide-border/50">
        {children}
      </div>
    </div>
  );

  const settingRow = (icon: React.ReactNode, title: string, description: string, action: React.ReactNode) => (
    <div className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
      <div className="flex items-center gap-4">
        <div className="text-muted-foreground">{icon}</div>
        <div>
          <div className="font-semibold text-sm">{title}</div>
          <div className="text-xs text-muted-foreground">{description}</div>
        </div>
      </div>
      <div>{action}</div>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl mx-auto"
    >
      <h2 className="text-2xl font-bold mb-6">Settings</h2>

      {settingSection("Appearance",
        <>
          {settingRow(<Moon className="w-5 h-5"/>, "Theme", "Dark mode is forced for optimal experience", 
            <span className="text-sm text-primary font-medium">Dark Mode</span>
          )}
          {settingRow(<DollarSign className="w-5 h-5"/>, "Display Currency", "Base currency for portfolio", 
            <select className="bg-background border border-border rounded-lg text-sm p-1.5 outline-none">
              <option>USD ($)</option>
              <option>EUR (€)</option>
              <option>IDR (Rp)</option>
            </select>
          )}
          {settingRow(<Globe className="w-5 h-5"/>, "Language", "App display language", 
            <select className="bg-background border border-border rounded-lg text-sm p-1.5 outline-none">
              <option>English</option>
              <option>Bahasa Indonesia</option>
              <option>Chinese</option>
            </select>
          )}
        </>
      )}

      {settingSection("Notifications",
        <>
          {settingRow(<Bell className="w-5 h-5"/>, "Price Alerts", "Get notified on 5% movements", 
            <Switch checked={alerts} onChange={setAlerts} />
          )}
          {settingRow(<Bell className="w-5 h-5"/>, "Transaction Updates", "Receive & Send confirmations", 
            <Switch checked={txNotif} onChange={setTxNotif} />
          )}
        </>
      )}

      {settingSection("Security",
        <>
          {settingRow(<Shield className="w-5 h-5"/>, "Biometric Authentication", "Face ID / Touch ID for app access", 
            <Switch checked={biometric} onChange={setBiometric} />
          )}
          {settingRow(<Clock className="w-5 h-5"/>, "Auto-lock Timer", "Require auth after inactivity", 
            <select className="bg-background border border-border rounded-lg text-sm p-1.5 outline-none">
              <option>1 Minute</option>
              <option>5 Minutes</option>
              <option>15 Minutes</option>
              <option>Never</option>
            </select>
          )}
        </>
      )}

      {settingSection("Danger Zone",
        <>
          <button 
            className="w-full flex items-center justify-between p-4 hover:bg-danger/10 transition-colors text-left group"
            onClick={() => setShowResetDialog(true)}
          >
            <div className="flex items-center gap-4">
              <AlertTriangle className="w-5 h-5 text-danger" />
              <div>
                <div className="font-semibold text-sm text-danger">Reset Wallet Data</div>
                <div className="text-xs text-danger/70">Wipe all local data and keys from this device</div>
              </div>
            </div>
          </button>
        </>
      )}

      <div className="text-center text-xs text-muted-foreground mt-8 pb-8">
        <p>GOBlock App v1.0.0 (Build 4829)</p>
        <div className="flex items-center justify-center gap-4 mt-2">
          <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
          <span>•</span>
          <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
        </div>
      </div>

      <Dialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <DialogContent className="sm:max-w-[425px] bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-danger flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Reset Wallet
            </DialogTitle>
            <DialogDescription className="pt-4 text-foreground/80">
              Are you absolutely sure? This will delete all your wallet data from this device. 
              If you haven't backed up your recovery phrase, <span className="font-bold text-danger">you will permanently lose access to your funds.</span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex gap-3 sm:gap-0">
            <button 
              className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors flex-1"
              onClick={() => setShowResetDialog(false)}
            >
              Cancel
            </button>
            <button 
              className="px-4 py-2 bg-danger hover:bg-danger/90 text-white font-bold rounded-lg transition-colors flex-1"
              onClick={() => {
                setShowResetDialog(false);
                // logic would go here
              }}
            >
              Yes, Reset Everything
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
