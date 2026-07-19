import React, { useEffect } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Shield, Zap, Lock, CreditCard, PieChart, 
  ChevronDown, ArrowUpRight, Activity, Smartphone, CheckCircle2,
  Bell,
  Clock,
  Download,
  Home,
  Send,
  Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SiEthereum, SiBitcoin, SiSolana } from 'react-icons/si';

// Chain icon components for chains without react-icons entries
const ChainIcon = ({ label, color }: { label: string; color: string }) => (
  <span style={{ color, fontWeight: 700, fontSize: '1.5rem', fontFamily: 'monospace' }}>{label}</span>
);

const features = [
  {
    icon: Zap,
    title: "One-Tap Payments",
    description: "Send and receive crypto as easily as GoPay. No more confusing addresses or scary warnings."
  },
  {
    icon: Activity,
    title: "Multi-Chain Wallet",
    description: "Support for 10+ major blockchains. Automatically switches networks so you don't have to."
  },
  {
    icon: ArrowLeftRightIcon,
    title: "Smart Swap",
    description: "Get the best exchange rates instantly. Route trades across multiple DEXs for max value."
  },
  {
    icon: PieChart,
    title: "Portfolio Intelligence",
    description: "Real-time PnL, asset allocation, and performance tracking across all your holdings."
  },
  {
    icon: Shield,
    title: "Bank-Grade Security",
    description: "Self-custody combined with enterprise-grade encryption and biometric authentication."
  },
  {
    icon: Lock,
    title: "Biometric Unlock",
    description: "Face ID and Touch ID support for seamless, secure access to your funds in seconds."
  }
];

function ArrowLeftRightIcon(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>
}

const testimonials = [
  { name: "Rani S., Jakarta", text: "I was always scared of losing money in crypto. GOBlock made it feel just like my everyday banking app.", stars: 5 },
  { name: "Alex K., Singapore", text: "The swap feature is incredible. Best rates and zero confusing gas settings. It just works.", stars: 5 },
  { name: "Marco L., London", text: "Finally a self-custody wallet that doesn't look like it was built for developers. Absolutely beautiful.", stars: 5 },
  { name: "Sarah T., NY", text: "Tracking my portfolio across 4 different chains used to be a nightmare. Now it's on my home screen.", stars: 5 }
];

const faqs = [
  { q: "Is GOBlock safe?", a: "Yes. GOBlock is a non-custodial wallet, meaning only you have the keys to your funds. Not even we can access them. We combine this with biometric auth and encrypted cloud backups." },
  { q: "Which chains are supported?", a: "We currently support Ethereum, BNB Chain, Polygon, Arbitrum, Optimism, Base, Avalanche, and Solana. More are added every month." },
  { q: "How do I buy crypto?", a: "You can buy crypto directly within the app using your credit card, debit card, Apple Pay, or Google Pay via our fiat partners." },
  { q: "Are there fees?", a: "GOBlock charges a minimal 0.1% fee on swaps. Sending and receiving only incurs standard network gas fees, which we optimize to be as low as possible." }
];

function PhoneMockup() {
  return (
    <motion.div 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: [0, -15, 0], opacity: 1 }}
      transition={{ 
        y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
        opacity: { duration: 1 }
      }}
      className="relative w-[300px] h-[600px] md:w-[340px] md:h-[680px] rounded-[48px] border-[8px] border-zinc-800 bg-background shadow-2xl overflow-hidden mx-auto z-10"
    >
      {/* Dynamic Island */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[32px] bg-zinc-900 rounded-b-3xl z-50"></div>
      
      {/* Screen Content */}
      <div className="w-full h-full p-6 flex flex-col gap-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background pointer-events-none"></div>
        
        <div className="mt-8 flex justify-between items-center relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-primary font-bold text-xs">Ξ</span>
            </div>
            <span className="font-semibold text-sm">Mainnet</span>
          </div>
          <Bell className="w-5 h-5 text-muted-foreground" />
        </div>

        <div className="glass-card p-6 flex flex-col items-center gap-2 relative z-10 box-glow mt-4 border-primary/30">
          <span className="text-sm text-muted-foreground">Total Balance</span>
          <h2 className="text-4xl font-bold tracking-tighter text-glow">$14,762.78</h2>
          <span className="text-success text-sm font-medium bg-success/10 px-2 py-0.5 rounded-full">+2.37% (24h)</span>
        </div>

        <div className="grid grid-cols-4 gap-4 relative z-10">
          {[
            { icon: Send, label: "Send" },
            { icon: Download, label: "Receive" },
            { icon: ArrowLeftRightIcon, label: "Swap" },
            { icon: CreditCard, label: "Buy" }
          ].map((action, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-full glass flex items-center justify-center bg-white/5 border border-white/10">
                <action.icon className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">{action.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 relative z-10 flex-1">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Assets</h3>
            <span className="text-xs text-primary font-medium">View all</span>
          </div>
          <div className="space-y-4">
            {[
              { sym: "ETH", name: "Ethereum", bal: "1.2847", val: "$4,940.18", col: "#627EEA" },
              { sym: "BTC", name: "Bitcoin", bal: "0.0421", val: "$2,830.57", col: "#F7931A" },
              { sym: "SOL", name: "Solana", bal: "12.30", val: "$2,244.14", col: "#9945FF" }
            ].map((t, i) => (
              <div key={i} className="flex justify-between items-center p-3 rounded-xl hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-lg" style={{ backgroundColor: t.col }}>
                    {t.sym[0]}
                  </div>
                  <div>
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.bal} {t.sym}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{t.val}</div>
                  <div className="text-xs text-success">+1.2%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Nav Mock */}
        <div className="absolute bottom-4 left-4 right-4 glass rounded-2xl py-3 px-4 flex justify-between items-center border border-white/10 z-20">
          <Home className="w-5 h-5 text-primary" />
          <PieChart className="w-5 h-5 text-muted-foreground" />
          <ArrowLeftRightIcon className="w-5 h-5 text-muted-foreground" />
          <Clock className="w-5 h-5 text-muted-foreground" />
          <Settings className="w-5 h-5 text-muted-foreground" />
        </div>
      </div>
    </motion.div>
  );
}

function Accordion({ q, a }: { q: string, a: string }) {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <div className="glass-card overflow-hidden border border-white/5 mb-4">
      <button 
        className="w-full p-6 text-left flex justify-between items-center focus:outline-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="font-semibold text-lg">{q}</span>
        <ChevronDown className={cn("w-5 h-5 transition-transform duration-300", isOpen && "rotate-180")} />
      </button>
      <motion.div 
        initial={false} 
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        className="px-6 pb-6 text-muted-foreground"
      >
        {a}
      </motion.div>
    </div>
  );
}

export default function LandingPage() {
  useEffect(() => {
    document.title = "GOBlock — Crypto as Easy as GoPay";
  }, []);

  const [scrolled, setScrolled] = React.useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30 relative overflow-hidden">
      
      {/* Aurora Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-primary/20 blur-[120px] opacity-50 animate-pulse mix-blend-screen"></div>
        <div className="absolute top-[20%] right-[-20%] w-[60vw] h-[60vw] rounded-full bg-accent/10 blur-[150px] opacity-40 mix-blend-screen" style={{ animationDuration: '7s' }}></div>
      </div>

      {/* Navbar */}
      <nav className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4 flex items-center justify-between",
        scrolled ? "glass border-b border-border py-3" : "bg-transparent"
      )}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center relative">
            <div className="w-4 h-4 bg-white rounded-full"></div>
            <div className="absolute inset-0 rounded-full box-glow animate-pulse"></div>
          </div>
          <span className="font-bold text-xl tracking-tight">GOBlock</span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#security" className="hover:text-white transition-colors">Security</a>
          <a href="#ecosystem" className="hover:text-white transition-colors">Ecosystem</a>
          <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
        </div>

        <div className="flex items-center gap-4">
          <button className="hidden sm:block text-sm font-medium hover:text-primary transition-colors">Download</button>
          <Link href="/app" className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 rounded-full font-semibold transition-all box-glow-hover flex items-center gap-2">
              Launch App
              <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 pt-40 pb-20 px-6 max-w-[1400px] mx-auto min-h-[90vh] flex flex-col md:flex-row items-center justify-between gap-12">
        <div className="flex-1 space-y-8 max-w-2xl">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-sm font-medium"
          >
            <span className="w-2 h-2 rounded-full bg-accent box-glow"></span>
            Welcome to the future of finance
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] text-glow"
          >
            Crypto as Easy as <span className="text-primary">GoPay.</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl md:text-2xl text-muted-foreground leading-relaxed max-w-lg"
          >
            The everyday crypto wallet for everyone. Impossibly smooth, deeply secure, and beautiful by design.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 pt-4"
          >
            <Link href="/app" className="h-14 px-8 rounded-full bg-primary hover:bg-primary/90 text-white font-bold text-lg transition-all box-glow flex items-center justify-center gap-2 w-full sm:w-auto">
                Launch Web App
                <ArrowUpRight className="w-5 h-5" />
            </Link>
            <button className="h-14 px-8 rounded-full border border-white/20 hover:bg-white/5 font-bold text-lg transition-all flex items-center justify-center gap-2 w-full sm:w-auto">
              <Smartphone className="w-5 h-5" />
              Download iOS / Android
            </button>
          </motion.div>
        </div>

        <div className="flex-1 w-full flex justify-center relative">
          <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full w-3/4 h-3/4 m-auto"></div>
          <PhoneMockup />
        </div>
      </section>

      {/* Trusted By */}
      <section className="py-12 border-y border-white/5 relative z-10 bg-black/20">
        <div className="max-w-7xl mx-auto px-6 overflow-hidden">
          <p className="text-center text-sm font-medium text-muted-foreground mb-8">POWERED BY LEADING ECOSYSTEMS</p>
          <div className="flex items-center justify-between opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            <SiEthereum className="w-10 h-10 hover:text-[#627EEA] transition-colors cursor-pointer" />
            <SiBitcoin className="w-10 h-10 hover:text-[#F7931A] transition-colors cursor-pointer" />
            <ChainIcon label="M" color="#8247E5" />
            <ChainIcon label="OP" color="#FF0420" />
            <ChainIcon label="A" color="#E84142" />
            <SiSolana className="w-10 h-10 hover:text-[#9945FF] transition-colors cursor-pointer" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-32 px-6 max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">Built for everyday use.</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">Complex technology hidden behind a beautiful, intuitive interface.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ y: -8 }}
              className="glass-card p-8 group hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,149,255,0.1)] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
              <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <feature.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Security */}
      <section id="security" className="py-32 relative z-10 bg-black/40 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-8 border border-accent/20">
                <Shield className="w-8 h-8 text-accent" />
              </div>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">Your keys.<br/>Your crypto.</h2>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                We believe in true self-custody. GOBlock encrypts your private keys locally on your device. We never have access to your funds. Period.
              </p>
              
              <div className="space-y-4">
                {[
                  "End-to-End Encryption",
                  "Secure Enclave Integration",
                  "Encrypted Cloud Backups",
                  "Biometric Enforced Transactions"
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-success" />
                    <span className="text-lg font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-accent/20 blur-[120px] rounded-full"></div>
              <div className="glass-card p-8 md:p-12 relative z-10 border-white/10">
                <div className="text-center mb-8">
                  <Lock className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold">Authenticate to Send</h3>
                </div>
                <div className="bg-background rounded-2xl p-6 border border-white/5 text-center shadow-inner">
                  <p className="text-muted-foreground mb-6">Scan Face to confirm 1.5 ETH transfer to Alex</p>
                  <div className="w-20 h-20 mx-auto rounded-xl border-2 border-primary border-dashed flex items-center justify-center animate-pulse">
                    <div className="w-16 h-16 bg-primary/20 rounded-lg"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 px-6 max-w-7xl mx-auto relative z-10">
        <h2 className="text-4xl md:text-5xl font-bold text-center mb-16">Loved by thousands.</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.map((t, i) => (
            <div key={i} className="glass-card p-8 hover:bg-white/5 transition-colors">
              <div className="flex gap-1 mb-4 text-primary">
                {[...Array(t.stars)].map((_, j) => <svg key={j} className="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>)}
              </div>
              <p className="text-lg mb-6 leading-relaxed">"{t.text}"</p>
              <div className="font-semibold text-muted-foreground">{t.name}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-32 px-6 max-w-3xl mx-auto relative z-10">
        <h2 className="text-4xl font-bold text-center mb-12">Common Questions</h2>
        <div>
          {faqs.map((faq, i) => (
            <Accordion key={i} q={faq.q} a={faq.a} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 px-6 relative z-10 border-t border-white/5 overflow-hidden">
        <div className="absolute inset-0 bg-primary/10 blur-[100px]"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10 glass-card p-12 md:p-20 border-primary/20">
          <h2 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">Ready to go?</h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">Join thousands of users experiencing the easiest way to interact with crypto.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/app" className="h-14 px-8 rounded-full bg-primary hover:bg-primary/90 text-white font-bold text-lg transition-all box-glow flex items-center justify-center gap-2">
                Launch Web App
                <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/40 pt-20 pb-10 px-6 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <div className="w-4 h-4 bg-white rounded-full"></div>
              </div>
              <span className="font-bold text-2xl tracking-tight">GOBlock</span>
            </div>
            <p className="text-muted-foreground max-w-sm mb-6">
              The everyday crypto wallet for everyone. Impossibly smooth, deeply secure, and beautiful by design.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-6 text-lg">Product</h4>
            <ul className="space-y-4 text-muted-foreground">
              <li><a href="#" className="hover:text-white transition-colors">Download</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Supported Chains</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-6 text-lg">Company</h4>
            <ul className="space-y-4 text-muted-foreground">
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div>GOBlock © 2025. All rights reserved.</div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
            <a href="#" className="hover:text-white transition-colors">Discord</a>
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
