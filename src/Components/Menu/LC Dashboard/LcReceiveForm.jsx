import { useState } from "react";
import { FileText, Calendar, DollarSign, ArrowRightCircle, ShieldCheck } from "lucide-react";

const LcReceiveForm = () => {
  const [formData, setFormData] = useState({
    lcNumber: "",
    lcDate: "",
    lcAmount: "",
    bankMoneyReceived: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("http://localhost:3000/AddAllLcData", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const result = await response.json();

    if (response.ok) {
      alert("LC Information Successfully Inserted ✅");
      console.log("Server Response:", result);

      // optional: form reset
      // setFormData({
      //   lcNumber: "",
      //   lcDate: "",
      //   applicant: "",
      //   beneficiary: "",
      //   issuingBank: "",
      //   advisingBank: "",
      //   amount: "",
      //   currency: "USD",
      //   lcType: "Irrevocable",
      //   lastShipmentDate: "",
      //   expiryDate: "",
      //   goodsDescription: "",
      // });
      alert("LC Information Successfully Inserted ✅");
    } else {
      alert("Failed to insert LC ❌");
      console.error(result);
    }
  } catch (error) {
    console.error("Fetch Error:", error);
    alert("Server error occurred ❌");
  }
};
  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4 antialiased">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden">
        
        {/* Header Section */}
        <div className="bg-slate-900 px-8 py-10 text-white relative">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400">Secure Transaction</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight">LC Receipt</h2>
            <p className="text-slate-400 text-sm mt-1 font-medium">Record incoming Letter of Credit details</p>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          
          <div className="grid grid-cols-1 gap-5">
            {/* LC Number */}
            <FormField
              label="LC Reference Number"
              icon={<FileText className="w-4 h-4" />}
              name="lcNumber"
              value={formData.lcNumber}
              onChange={handleChange}
              placeholder="e.g. LC-2026-001"
            />

            {/* LC Date */}
            <FormField
              label="Issuance Date"
              type="date"
              icon={<Calendar className="w-4 h-4" />}
              name="lcDate"
              value={formData.lcDate}
              onChange={handleChange}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* LC Amount - Dollar Sign kept here */}
              <FormField
                label="LC Amount"
                type="number"
                icon={<DollarSign className="w-4 h-4" />}
                name="lcAmount"
                value={formData.lcAmount}
                onChange={handleChange}
                placeholder="0.00"
              />

              {/* Received Amount - Changed to Taka Symbol (৳) */}
              <FormField
                label="Received Amount"
                type="number"
                icon={<span className="text-lg font-bold leading-none">৳</span>}
                name="bankMoneyReceived"
                value={formData.bankMoneyReceived}
                onChange={handleChange}
                placeholder="0.00"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="group w-full mt-4 bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-slate-200"
          >
            Confirm & Save Entry
            <ArrowRightCircle className="w-5 h-5 text-emerald-400 group-hover:translate-x-1 transition-transform" />
          </button>

          <p className="text-center text-slate-400 text-[11px] font-medium uppercase tracking-wider">
            Enterprise Grade Data Encryption Active
          </p>
        </form>
      </div>
    </div>
  );
};

const FormField = ({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  icon
}) => (
  <div className="space-y-1.5">
    <label className="block text-[13px] font-bold text-slate-600 ml-1">
      {label}
    </label>
    <div className="relative group">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors flex items-center justify-center min-w-[18px]">
        {icon}
      </div>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-slate-100 focus:border-slate-900 outline-none transition-all"
        required
      />
    </div>
  </div>
);

export default LcReceiveForm;
