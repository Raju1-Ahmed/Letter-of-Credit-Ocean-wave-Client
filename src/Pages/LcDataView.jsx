import { useEffect, useState, useCallback } from "react";
import { 
  Search, Edit3, Eye, X, FileText, Printer, ArrowRightCircle, 
  Hash, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Wallet, Tag, 
  ArrowDownCircle,
  Share2
} from "lucide-react";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from "react-router-dom";

const LcDataView = () => {
  const navigate = useNavigate();
  const [lcData, setLcData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedLc, setSelectedLc] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:3000/lcdata");
      const data = await res.json();
      setLcData(data);
      setFilteredData(data);
    } catch (err) { toast.error("Database connection failed"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    const results = lcData.filter(lc => lc.lcNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    setFilteredData(results);
    setCurrentPage(1);
  }, [searchTerm, lcData]);

   // সাবমিট লজিক: এটি এখন নতুন রেকর্ড তৈরি করবে (POST)
const handleUpdateSubmit = async (e) => {
  e.preventDefault();

  const enteredCost = parseFloat(selectedLc.cost);
  const availableBalance = parseFloat(selectedLc.currentBalance);

  // ১. ব্যালেন্স শূন্য কি না চেক
  if (availableBalance <= 0) {
    toast.error("Operation Denied: Your Balance is Zero!", { theme: "colored" });
    return;
  }

  // ২. ইনপুট করা ভ্যালু ব্যালেন্সের চেয়ে বেশি কি না চেক (Strict Validation)
  if (enteredCost > availableBalance) {
    toast.warning("Access Denied: Your Balance is low!", {
      position: "top-center",
      autoClose: 3000,
      theme: "dark",
    });
    return; // এটি ফাংশনটি এখানে থামিয়ে দিবে, ফলে fetch কল হবে না (সেভ হবে না)
  }

  // ৩. সব ঠিক থাকলে ডাটা সেভ (POST) হবে
  try {
    const response = await fetch(`http://localhost:3000/AddNewTransaction`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        parentLcId: selectedLc._id,
        lcNumber: selectedLc.lcNumber,
        cost: enteredCost,
        costDescription: selectedLc.costDescription,
        updateTime: new Date().toISOString()
      }),
    });

    if (response.ok) {
      toast.success("Transaction Successfully Recorded!");
      await loadData(); // ডাটা রিফ্রেশ
      setShowUpdateModal(false); // মোডাল বন্ধ
    }
  } catch (err) {
    toast.error("Server Error: Sync failed");
  }
};



  const lastIndex = currentPage * itemsPerPage;
  const firstIndex = lastIndex - itemsPerPage;
  const currentItems = filteredData.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  if (loading) return <div className="p-20 text-center font-bold text-slate-400 animate-pulse uppercase tracking-widest">Accessing Ledger...</div>;

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-500">
      <ToastContainer />
      
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
          <input 
            type="text" placeholder="Search LC Reference..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-black pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-semibold focus:ring-4 focus:ring-blue-50 outline-none transition-all"
          />
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <th className="px-8 py-5 text-left"><div className="flex items-center gap-2"><Hash size={12}/> Reference</div></th>
              <th className="px-6 py-5 text-left">LC Amount</th>
              <th className="px-6 py-5 text-left">Remaining Balance (BDT)</th>
              <th className="px-8 py-5 text-right">Action</th>
            </tr>
          </thead>

<tbody className="divide-y divide-slate-50">
  {currentItems.map((lc) => {
    // const navigate = useNavigate(); // Navigation এর জন্য
    const balance = Number(lc.bankMoneyReceived || 0) - Number(lc.cost || 0);
    
    return (
      <tr 
        key={lc._id} 
        onClick={() => navigate(`/lc-details/${lc._id}`)} // পুরো রো ক্লিক করলে নতুন পেজে যাবে
        className="group hover:bg-slate-50/80 transition-all cursor-pointer"
      >
        <td className="px-8 py-5 font-bold text-slate-800 text-sm">{lc.lcNumber}</td>
        <td className="px-6 py-5 font-bold text-slate-900 italic">${Number(lc.lcAmount).toLocaleString()}</td>
        <td className="px-6 py-5">
          <span className={`text-sm font-black ${balance <= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>৳ {balance.toLocaleString()}</span>
        </td>
        <td className="px-8 py-5" onClick={(e) => e.stopPropagation()}> {/* বাটনে ক্লিক করলে যাতে রো-এর ক্লিক কাজ না করে */}
          <div className="flex justify-end gap-2">
            <button 
              onClick={() => { setSelectedLc(lc); setShowViewModal(true); }} 
              className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all"
            >
              <Eye size={16} />
            </button>
            <button 
              onClick={() => { setSelectedLc({...lc, currentBalance: balance}); setShowUpdateModal(true); }} 
              className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all"
            >
              <Edit3 size={16} />
            </button>
          </div>
        </td>
      </tr>
    )
  })}
</tbody>

        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center px-4">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Page {currentPage} of {totalPages || 1}</p>
          <div className="flex gap-2">
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-30"><ChevronLeft size={18}/></button>
              <button disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage(prev => prev + 1)} className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-30"><ChevronRight size={18}/></button>
          </div>
      </div>

{/* VIEW MODAL WITH ADVANCED FEATURES */}
{showViewModal && selectedLc && (
  <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/70 backdrop-blur-xl animate-in fade-in p-4">
    <div className="bg-white rounded-[3rem] w-full max-w-4xl shadow-[0_40px_100px_rgba(0,0,0,0.3)] overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-300">
      
      {/* Dynamic Header */}
      <div className="bg-slate-900 px-10 py-12 text-white relative">
        <div className="relative z-10 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-emerald-500 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-emerald-500/40">
              <FileText size={32} />
            </div>
            <div>
              <h3 className="text-3xl font-black tracking-tighter">LC Statement</h3>
              <p className="text-emerald-400 text-xs font-black uppercase tracking-[0.3em] flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span> Verified Archive
              </p>
            </div>
          </div>
          <button onClick={() => setShowViewModal(false)} className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all"><X size={24}/></button>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
      </div>

      <div className="p-10 grid grid-cols-1 lg:grid-cols-3 gap-10 bg-[#f8fafc] max-h-[70vh] overflow-y-auto">
        
        {/* Left Column: Core Data */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 border-b pb-2">Reference Details</h4>
            <div className="grid grid-cols-2 gap-6">
              <DetailItem label="Reference ID" value={selectedLc.lcNumber} />
              <DetailItem label="Issuance Date" value={selectedLc.lcDate} />
              <DetailItem label="Issuing Bank" value={selectedLc.bankName || "Prime Bank Ltd"} />
              <DetailItem label="Operational Status" value="ACTIVE / SETTLED" />
            </div>
          </section>

          {/* New Feature: Mini Transaction History */}
          <section>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 border-b pb-2">Recent Cost Logs</h4>
            <div className="bg-white rounded-3xl border border-slate-100 p-2">
               {/* এখানে আপনি map() চালিয়ে ট্রানজ্যাকশন দেখাতে পারেন */}
               <div className="flex justify-between items-center p-4 hover:bg-slate-50 rounded-2xl transition-all">
                  <div className="flex gap-3 items-center">
                    <div className="w-8 h-8 bg-rose-50 text-rose-500 rounded-lg flex items-center justify-center"><ArrowDownCircle size={14}/></div>
                    <span className="text-xs font-bold text-slate-700">{selectedLc.costDescription || "Initial Entry"}</span>
                  </div>
                  <span className="text-xs font-black text-rose-600">- ৳{Number(selectedLc.cost).toLocaleString()}</span>
               </div>
            </div>
          </section>
        </div>

        {/* Right Column: Financial Analytics */}
        <div className="space-y-6">
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-xl shadow-slate-200">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 leading-none">Net Liquidity</p>
             <h2 className="text-3xl font-black text-emerald-400 leading-none">৳ {(Number(selectedLc.bankMoneyReceived) - Number(selectedLc.cost || 0)).toLocaleString()}</h2>
             
             <div className="mt-8 space-y-4">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-tighter">
                  <span className="text-slate-400">Utilization</span>
                  <span className="text-white">{((Number(selectedLc.cost || 0) / Number(selectedLc.bankMoneyReceived)) * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full" 
                    style={{ width: `${(Number(selectedLc.cost || 0) / Number(selectedLc.bankMoneyReceived)) * 100}%` }}
                  ></div>
                </div>
             </div>
          </div>

          <button onClick={() => window.print()} className="w-full bg-white border border-slate-200 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-50 transition-all">
            <Printer size={18}/> Generate PDF Report
          </button>
          
          <button className="w-full bg-emerald-50 text-emerald-700 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-emerald-100 transition-all">
            <Share2 size={18}/> Share Document
          </button>
        </div>
      </div>
    </div>
  </div>
)}


      {/* UPDATE MODAL */}
      {showUpdateModal && selectedLc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
              <div><h3 className="text-xl font-bold italic flex items-center gap-2"><Wallet size={20} className="text-emerald-400"/> Settlement</h3><p className="text-slate-400 text-[10px] uppercase mt-1">Ref: {selectedLc.lcNumber}</p></div>
              <button onClick={() => setShowUpdateModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-all"><X size={20}/></button>
            </div>
            <form onSubmit={handleUpdateSubmit} className="p-8 space-y-6">
           <div>
  <label className="block text-[10px] font-black text-slate-500 uppercase mb-2">Cost (BDT)</label>
  <div 
    className="relative" 
    onClick={() => selectedLc.currentBalance <= 0 && toast.error("Zero Balance!")}
  >
    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">৳</span>
    <input 
      required 
      type="number" 
      disabled={selectedLc.currentBalance <= 0} 
      className={`w-full text-black border-2 rounded-xl pl-10 pr-4 py-3.5 text-sm font-black outline-none transition-all 
        ${selectedLc.currentBalance <= 0 ? 'bg-slate-100 cursor-not-allowed opacity-50' : 'bg-white border-slate-100 focus:border-blue-500'}
        ${parseFloat(selectedLc.cost) > selectedLc.currentBalance ? 'border-rose-500 bg-rose-50' : ''} // Visual Red warning
      `}
      value={selectedLc.cost} 
      
      /* --- THE ONCHANGE LOGIC IS HERE --- */
      onChange={(e) => {
        const val = e.target.value;
        const numericVal = parseFloat(val);

        // Check if value is higher than balance while typing
        if (numericVal > selectedLc.currentBalance) {
          toast.warning("Warning: Value exceeds available balance!", {
            toastId: "balance-warn", // Prevents multiple duplicate toasts
            autoClose: 1000
          });
        }
        
        setSelectedLc({...selectedLc, cost: val});
      }}
    />
  </div>
  
  {/* Optional: Real-time balance status below input */}
  {parseFloat(selectedLc.cost) > 0 && (
    <p className={`text-[9px] font-bold mt-2 uppercase tracking-widest ${parseFloat(selectedLc.cost) > selectedLc.currentBalance ? 'text-rose-600' : 'text-emerald-600'}`}>
      Remaining after this: ৳ {(selectedLc.currentBalance - (parseFloat(selectedLc.cost) || 0)).toLocaleString()}
    </p>
  )}
</div>

              <div><label className="block text-[10px] font-black text-slate-500 uppercase mb-2">Description</label>
                <textarea required rows="3" className="w-full text-black bg-white border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-blue-500"
                    value={selectedLc.costDescription} onChange={(e) => setSelectedLc({...selectedLc, costDescription: e.target.value})}></textarea>
              </div>
              <button type="submit" disabled={selectedLc.currentBalance <= 0} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl disabled:bg-slate-200 disabled:text-slate-400 transition-all">SAVE <ArrowRightCircle size={20} className="text-emerald-400" /></button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const DetailItem = ({ label, value, isBold, isEmerald, isRose }) => (
  <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{label}</p><p className={`text-sm ${isBold ? 'font-black' : 'font-bold'} ${isEmerald ? 'text-emerald-600' : isRose ? 'text-rose-600' : 'text-slate-800'}`}>{value}</p></div>
);

export default LcDataView;
