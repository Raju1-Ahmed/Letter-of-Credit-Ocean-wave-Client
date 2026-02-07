import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, History, Wallet, ArrowDownCircle, Clock, Calendar, Download } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; // সরাসরি autoTable ইমপোর্ট করুন

const LcDetailsHistory = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mainLc, setMainLc] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // PDF জেনারেট করার ফিক্সড ফাংশন
  const exportToPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["Date & Time", "Description", "Debit (BDT)", "Balance (BDT)"];
    const tableRows = [];

    // Initial Balance Row
    tableRows.push([
      mainLc?.lcDate || "N/A",
      "Initial Deposit",
      `+ ${Number(mainLc?.bankMoneyReceived).toLocaleString()}`,
      Number(mainLc?.bankMoneyReceived).toLocaleString()
    ]);

    // Transaction Rows calculation
    let tempBalance = Number(mainLc?.bankMoneyReceived || 0);
    transactions.forEach((item) => {
      tempBalance -= Number(item.cost);
      const rowData = [
        `${new Date(item.updateTime || item.createdAt).toLocaleDateString()} ${new Date(item.updateTime || item.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`,
        item.costDescription,
        `- ${Number(item.cost).toLocaleString()}`,
        tempBalance.toLocaleString()
      ];
      tableRows.push(rowData);
    });

    // Styling the PDF
    doc.setFontSize(18);
    doc.text("LC Transaction Statement", 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`LC Reference: ${mainLc?.lcNumber}`, 14, 30);
    doc.text(`Report Generated: ${new Date().toLocaleString()}`, 14, 36);

    // --- ফিক্সড অংশ: doc.autoTable এর বদলে সরাসরি autoTable ব্যবহার করুন ---
    autoTable(doc, {
      startY: 45,
      head: [tableColumn],
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42] }, // Slate-900 color
      styles: { fontSize: 9 },
    });

    doc.save(`Statement_${mainLc?.lcNumber}.pdf`);
  };

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const lcRes = await fetch(`http://localhost:3000/lcdata`);
        const allLc = await lcRes.json();
        const currentLc = allLc.find(item => item._id === id);
        setMainLc(currentLc);

        const transRes = await fetch(`http://localhost:3000/transactions`);
        const allTrans = await transRes.json();
        const filteredTrans = allTrans.filter(t => t.parentLcId === id);
        
        const sortedTrans = filteredTrans.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        setTransactions(sortedTrans);
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [id]);

  if (loading) return <div className="p-20 text-center font-bold text-slate-400 animate-pulse uppercase tracking-widest">Generating Ledger...</div>;

  const totalCost = transactions.reduce((acc, curr) => acc + Number(curr.cost || 0), 0);
  const remainingBalance = Number(mainLc?.bankMoneyReceived || 0) - totalCost;
  let currentRunningBalance = Number(mainLc?.bankMoneyReceived || 0);

  return (
    <div className="max-w-5xl mx-auto space-y-6 p-6 animate-in fade-in duration-500">
      
      {/* Header and Actions */}
      <div className="flex justify-between items-center">
        <button 
          onClick={() => navigate(-1)} 
          className="group flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold text-xs uppercase tracking-widest transition-all"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
        </button>
        
        <button 
          onClick={exportToPDF}
          className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 active:scale-95"
        >
          <Download size={16} /> Export Statement (PDF)
        </button>
      </div>

      {/* Financial Summary Card */}
      <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-emerald-500/20 p-2 rounded-xl">
                <History className="text-emerald-400" size={24} />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Statement of Account</h2>
            </div>
            <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em]">LC Reference</p>
            <h3 className="text-xl font-bold text-emerald-400">{mainLc?.lcNumber}</h3>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-[2rem] p-6 border border-white/10">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Available Settlement Balance</p>
            <p className={`text-4xl font-black ${remainingBalance <= 0 ? 'text-rose-400' : 'text-white'}`}>
                ৳ {remainingBalance.toLocaleString()}
            </p>
            <div className="mt-4 pt-4 border-t border-white/5 flex justify-between">
                <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase text-slate-400">Initial Deposit</p>
                    <p className="text-sm font-bold text-emerald-400">৳ {Number(mainLc?.bankMoneyReceived).toLocaleString()}</p>
                </div>
                <div className="text-right">
                    <p className="text-[9px] font-bold text-slate-500 uppercase text-slate-400">Total Expenses</p>
                    <p className="text-sm font-bold text-rose-400">৳ {totalCost.toLocaleString()}</p>
                </div>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
      </div>

      {/* Transaction Timeline */}
      <div className="space-y-4">
        <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-2 font-sans">Debit History</h4>
        
        <div className="bg-white p-6 rounded-3xl border border-slate-100 flex justify-between items-center opacity-80 italic shadow-sm">
          <div className="flex gap-4 items-center">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
              <Wallet size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 font-sans">Initial Deposit</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase">{mainLc?.lcDate}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-black text-emerald-600">+ ৳ {Number(mainLc?.bankMoneyReceived).toLocaleString()}</p>
            <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mt-1">Balance: ৳ {Number(mainLc?.bankMoneyReceived).toLocaleString()}</p>
          </div>
        </div>

        {transactions.map((item) => {
          currentRunningBalance -= Number(item.cost);
          const dt = new Date(item.updateTime || item.createdAt);
          return (
            <div key={item._id} className="group bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex justify-between items-center hover:border-rose-200 transition-all">
              <div className="flex gap-4 items-center">
                <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ArrowDownCircle size={20} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-800 font-sans">{item.costDescription || "Operational Cost"}</p>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                      <Calendar size={12} /> {dt.toLocaleDateString('en-GB')}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-bold text-blue-400 uppercase tracking-tighter">
                      <Clock size={12} /> {dt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right font-sans">
                <p className="text-lg font-black text-rose-600">- ৳ {Number(item.cost).toLocaleString()}</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mt-1">
                    Remaining: <span className={currentRunningBalance <= 0 ? 'text-rose-500' : 'text-slate-900'}>৳ {currentRunningBalance.toLocaleString()}</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LcDetailsHistory;
