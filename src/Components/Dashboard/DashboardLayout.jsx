import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { 
  LayoutDashboard, PlusCircle, ListOrdered, Wallet, 
  Bell, UserCircle, Search, Trash2, X, ShieldCheck 
} from "lucide-react";
import { toast, ToastContainer } from 'react-toastify';

const DashboardLayout = ({ children }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [allData, setAllData] = useState([]);
  const [searchResults, setSearchResults] = useState([]);

  // ১. সকল ডাটা লোড করা (সার্চ করার জন্য)
  const fetchData = async () => {
    try {
      const res = await fetch("http://localhost:3000/lcdata");
      const data = await res.json();
      setAllData(data);
    } catch (err) {
      console.error("Search fetch failed", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ২. সার্চ লজিক
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setSearchResults([]);
    } else {
      const filtered = allData.filter(lc =>
        lc.lcNumber.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setSearchResults(filtered);
    }
  }, [searchTerm, allData]);

  // ৩. ডিলিট ফাংশনালিটি
  const handleDelete = async (id, e) => {
    e.stopPropagation(); // ন্যাভিগেশন আটকানোর জন্য
    if (window.confirm("Are you sure you want to delete this LC record?")) {
      try {
        const res = await fetch(`http://localhost:3000/lcdata/${id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          toast.error("Record Deleted permanently");
          fetchData(); // লিস্ট রিফ্রেশ
          setSearchTerm(""); // সার্চ ক্লিয়ার
        }
      } catch (err) {
        toast.error("Delete failed");
      }
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f8fafc]">
      <ToastContainer />
      
      {/* SIDEBAR (Same as before) */}
      <aside className="w-72 bg-[#0f172a] hidden md:flex flex-col border-r border-slate-800">
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <div className="w-4 h-4 bg-white rounded-sm rotate-45"></div>
            </div>
            <span className="text-xl font-bold text-white tracking-tight">LC Portal <span className="text-emerald-500 font-black">.</span></span>
          </div>
        </div>
        <nav className="flex-1 px-4 space-y-1.5 mt-4">
          <MenuLink to="/dashboard" label="Dashboard" icon={<LayoutDashboard size={20} />} />
          <MenuLink to="/Addlc" label="Add New" icon={<PlusCircle size={20} />} />
          <MenuLink to="/LcList" label="Statement " icon={<ListOrdered size={20} />} />
          <MenuLink to="/bank-receive" label="Bank Receive" icon={<Wallet size={20} />} />
        </nav>
      </aside>

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col">
        
        {/* TOP BAR */}
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-slate-100 px-8 py-4 flex justify-between items-center">
          
          {/* Functional Search Bar */}
          <div className="relative group">
            <div className="flex items-center gap-4 bg-slate-100 px-4 py-2 rounded-xl w-96 border-2 border-transparent focus-within:border-emerald-500 focus-within:bg-white transition-all">
              <Search size={18} className="text-slate-400" />
              <input 
                type="text" 
                placeholder="Search LC numbers..." 
                className="bg-transparent text-black outline-none text-sm w-full font-semibold"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && <X size={16} className="cursor-pointer text-slate-400" onClick={() => setSearchTerm("")} />}
            </div>

            {/* SEARCH RESULTS DROPDOWN */}
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 mt-2 w-full bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-3 bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Matching Records ({searchResults.length})
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {searchResults.map((lc) => (
                    <div key={lc._id} className="group flex items-center justify-between p-4 hover:bg-emerald-50 transition-colors border-b border-slate-50 last:border-0">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-900">{lc.lcNumber}</span>
                        <span className="text-[10px] font-medium text-slate-400">{lc.lcDate} | ৳{Number(lc.bankMoneyReceived).toLocaleString()}</span>
                      </div>
                      <button 
                        onClick={(e) => handleDelete(lc._id, e)}
                        className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                        title="Delete Permanently"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-6">
            <button className="relative text-slate-500 hover:text-slate-900 transition-colors">
              <Bell size={22} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-3 border-l pl-6">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-900">Admin User</p>
                <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Super Admin</p>
              </div>
              <UserCircle size={38} className="text-slate-300" />
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main className="p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

const MenuLink = ({ to, label, icon }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
        isActive
          ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 translate-x-2"
          : "text-slate-400 hover:bg-slate-800 hover:text-white"
      }`
    }
  >
    {icon}
    {label}
  </NavLink>
);

export default DashboardLayout;
