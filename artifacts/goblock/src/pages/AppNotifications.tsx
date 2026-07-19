import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, ArrowDownLeft, ShieldAlert, Zap, CheckCircle2 } from 'lucide-react';

const mockNotifications = [
  { id: 1, type: 'receive', title: 'Payment Received', desc: 'You received 0.5 ETH ($1,923.62) from Alex', time: '2 hours ago', read: false },
  { id: 2, type: 'success', title: 'Swap Completed', desc: 'Successfully swapped 1.5 BNB for ETH', time: 'Yesterday', read: false },
  { id: 3, type: 'alert', title: 'Security Alert', desc: 'New login detected from Safari on Mac', time: 'Yesterday', read: true },
  { id: 4, type: 'price', title: 'Price Alert: SOL', desc: 'Solana is up 5% in the last 24 hours', time: 'Jul 16', read: true },
  { id: 5, type: 'receive', title: 'Payment Received', desc: 'You received 300 MATIC from 0x9i0...', time: 'Jul 15', read: true },
];

export default function AppNotifications() {
  const [notifications, setNotifications] = useState(mockNotifications);

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const getIcon = (type: string) => {
    switch(type) {
      case 'receive': return <ArrowDownLeft className="w-5 h-5 text-success" />;
      case 'success': return <CheckCircle2 className="w-5 h-5 text-primary" />;
      case 'alert': return <ShieldAlert className="w-5 h-5 text-danger" />;
      case 'price': return <Zap className="w-5 h-5 text-accent" />;
      default: return <Bell className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getBg = (type: string) => {
    switch(type) {
      case 'receive': return 'bg-success/10 border-success/20';
      case 'success': return 'bg-primary/10 border-primary/20';
      case 'alert': return 'bg-danger/10 border-danger/20';
      case 'price': return 'bg-accent/10 border-accent/20';
      default: return 'bg-white/5 border-border';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold">Notifications</h2>
        <button 
          onClick={markAllRead}
          className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
        >
          Mark all as read
        </button>
      </div>

      <div className="glass-card border-border overflow-hidden">
        {notifications.length > 0 ? (
          <div className="divide-y divide-border/50">
            {notifications.map((notif) => (
              <div 
                key={notif.id} 
                className={`p-4 md:p-6 flex gap-4 transition-colors hover:bg-white/5 ${!notif.read ? 'bg-primary/5' : ''}`}
              >
                <div className={`w-12 h-12 rounded-full shrink-0 flex items-center justify-center border ${getBg(notif.type)}`}>
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className={`font-semibold truncate ${!notif.read ? 'text-foreground' : 'text-foreground/80'}`}>
                      {notif.title}
                    </h4>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{notif.time}</span>
                  </div>
                  <p className={`text-sm ${!notif.read ? 'text-foreground/90' : 'text-muted-foreground'} line-clamp-2`}>
                    {notif.desc}
                  </p>
                </div>
                {!notif.read && (
                  <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0"></div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Bell className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">All caught up</h3>
            <p className="text-muted-foreground text-sm">You don't have any new notifications.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
