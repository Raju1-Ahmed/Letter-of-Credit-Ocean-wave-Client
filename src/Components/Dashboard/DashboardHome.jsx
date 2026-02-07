import { useEffect, useState } from "react";
import { motion } from "framer-motion"; // High-end animations
import { 
  TrendingUp, CreditCard, CheckCircle2, AlertCircle, 
  Banknote, AreaChart as ChartIcon, Calendar 
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend 
} from 'recharts';

const DashboardHome = () => {
  const [stats, setStats] = useState({
    totalLc: 0, totalValue: 0, totalReceived: 0, totalSpent: 0, netBalance: 0
  });
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const lcRes = await fetch("http://localhost:3000/lcdata");
        const lcData = await lcRes.json();
        const transRes = await fetch("http://localhost:3000/transactions");
        const transData = await transRes.json();

        const totalReceived = lcData.reduce((acc, curr) => acc + Number(curr.bankMoneyReceived || 0), 0);
        const totalSpent = transData.reduce((acc, curr) => acc + Number(curr.cost || 0), 0);
        
        setStats({
          totalLc: lcData.length,
          totalValue: lcData.reduce((acc, curr) => acc + Number(curr.lcAmount || 0), 0),
          totalReceived,
          totalSpent,
          netBalance: totalReceived - totalSpent
        });

        const trend = transData.slice(-8).map(item => ({
          name: new Date(item.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
          Expense: Number(item.cost),
          Deposit: totalReceived / (lcData.length || 1)
        }));
        setChartData(trend);
      } catch (err) { console.error(err); } 
      finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  // Animation variants for staggered entrance
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.1, delayChildren: 0.2 } 
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } }
  };

  if (loading) return <div className="p-20 text-center font-black text-slate-300 animate-pulse tracking-widest">INITIALIZING SECURE ANALYTICS...</div>;

  return (
    <motion.div 
      initial="hidden" 
      animate="visible" 
      variants={containerVariants} 
      className="space-y-8 p-2"
    >
      {/* HEADER SECTION */}
      <motion.div variants={itemVariants} className="flex justify-between items-end">
        <div className="space-y-1">
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Finance <span className="text-emerald-500">Pulse</span></h2>
          <p className="text-slate-500 text-xs font-black uppercase tracking-[0.3em]">Real-time Transactional Intelligence</p>
        </div>
        <div className="bg-white border border-slate-200 px-5 py-2.5 rounded-2xl flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow cursor-default">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
            <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest leading-none">System Live</span>
        </div>
      </motion.div>

      {/* STAT CARDS - STAGGERED ENTRY */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Active LCs" value={stats.totalLc} change="Archive" isPositive={true} icon={<TrendingUp className="text-blue-600"/>} bg="bg-blue-50" variants={itemVariants} />
        <StatCard title="Total Spent" value={`৳ ${stats.totalSpent.toLocaleString()}`} change="Expense" isPositive={false} icon={<AlertCircle className="text-rose-600"/>} bg="bg-rose-50" variants={itemVariants} />
        <StatCard title="Total Received" value={`৳ ${stats.totalReceived.toLocaleString()}`} change="Income" isPositive={true} icon={<CheckCircle2 className="text-emerald-600"/>} bg="bg-emerald-50" variants={itemVariants} />
        <StatCard title="Liquidity" value={`৳ ${stats.netBalance.toLocaleString()}`} change="Net" isPositive={stats.netBalance > 0} icon={<Banknote className="text-purple-600"/>} bg="bg-purple-50" variants={itemVariants} />
      </div>

      {/* CHART SECTION - SPRING ANIMATION */}
      <motion.div 
        variants={itemVariants} 
        className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-[0_30px_60px_rgba(0,0,0,0.02)]"
      >
        <div className="flex items-center justify-between mb-12">
            <div>
                <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                    <ChartIcon size={24} className="text-emerald-500"/> Expenditure Flow
                </h3>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Comparison: Capital vs Operational Cost</p>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 font-bold text-[10px] text-slate-500 uppercase tracking-widest">
                <Calendar size={14}/> Feb 2026 Snapshot
            </div>
        </div>

        <div className="h-[450px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorDeposit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 800, fill: '#94a3b8'}} dy={20} />
              <YAxis hide={true} />
              <Tooltip 
                contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', padding: '20px' }}
                itemStyle={{ fontSize: '13px', fontWeight: 'bold' }}
              />
              <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '50px', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '2px' }} />
              
              <Area 
                type="monotone" 
                dataKey="Deposit" 
                stroke="#10b981" 
                strokeWidth={5} 
                fillOpacity={1} 
                fill="url(#colorDeposit)" 
                animationBegin={800}
                animationDuration={2500} // Smooth real-time flow
                animationEasing="ease-in-out"
              />
              <Area 
                type="monotone" 
                dataKey="Expense" 
                stroke="#f43f5e" 
                strokeWidth={5} 
                fillOpacity={1} 
                fill="url(#colorExpense)" 
                animationBegin={1200}
                animationDuration={2500}
                animationEasing="ease-in-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </motion.div>
  );
};

const StatCard = ({ title, value, change, isPositive, icon, bg, variants }) => (
    <motion.div 
      variants={variants}
      whileHover={{ y: -10, transition: { duration: 0.2 } }}
      className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 group cursor-default"
    >
      <div className="flex justify-between items-start mb-8">
        <div className={`${bg} p-4 rounded-2xl group-hover:scale-110 transition-transform shadow-inner`}>
          {icon}
        </div>
        <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-wider ${isPositive ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
          {change}
        </span>
      </div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none mb-3 leading-tight">{title}</p>
      <p className="text-4xl font-black text-slate-900 tracking-tighter leading-none">{value}</p>
    </motion.div>
);

export default DashboardHome;
