import { useState } from "react";

const LcForm = () => {
  const [formData, setFormData] = useState({
    lcNumber: "",
    lcDate: "",
    applicant: "",
    beneficiary: "",
    issuingBank: "",
    advisingBank: "",
    amount: "",
    currency: "USD",
    lcType: "Irrevocable",
    lastShipmentDate: "",
    expiryDate: "",
    goodsDescription: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // const handleSubmit = (e) => {
  //   e.preventDefault();
  //   console.log("LC Data:", formData);
  //   alert("LC Information Submitted Successfully!");
  // };
const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("http://localhost:3000/addLc", {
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
// const handleSubmit = (e) => {
//   e.preventDefault();
//   const Name = e.target.name.value;
//   const Email = e.target.email.value;
//   const formData = {
//     Name,
//     Email
//   };
  
//   console.log("LC Data:", formData);
//   alert("LC Information Submitted Successfully!");

//   fetch('http://localhost:3000/user', {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//     },
//     body: JSON.stringify(formData),
//   })
//   .then(res => res.json())
//   .then(data => {
//     console.log(data);
//   })


// }
  return (
    <div className="min-h-screen bg-[#f8fafc]  flex items-center justify-center p-6">
      <div className="w-full max-w-4xl bg-black shadow-xl rounded-2xl p-8">
        <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">
          Letter of Credit (LC) Form
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* LC Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="LC Number" name="lcNumber" value={formData.lcNumber} onChange={handleChange} />
            <Input label="LC Date" type="date" name="lcDate" value={formData.lcDate} onChange={handleChange} />
          </div>

          {/* Applicant & Beneficiary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Applicant (Importer)" name="applicant" value={formData.applicant} onChange={handleChange} />
            <Input label="Beneficiary (Exporter)" name="beneficiary" value={formData.beneficiary} onChange={handleChange} />
          </div>

          {/* Bank Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Issuing Bank" name="issuingBank" value={formData.issuingBank} onChange={handleChange} />
            <Input label="Advising Bank" name="advisingBank" value={formData.advisingBank} onChange={handleChange} />
          </div>

          {/* LC Details */}
          <div className="grid grid-cols-1  md:grid-cols-3 gap-4">
            <Input label="LC Amount" type="number" name="amount" value={formData.amount} onChange={handleChange} />

            <Select
              label="Currency"
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              options={["USD", "BDT", "EUR", "GBP"]}
            />

            <Select
              label="LC Type"
              name="lcType"
              value={formData.lcType}
              onChange={handleChange}
              options={["Irrevocable", "Revocable", "Confirmed", "Unconfirmed"]}
            />
          </div>

          {/* Shipment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Last Shipment Date" type="date" name="lastShipmentDate" value={formData.lastShipmentDate} onChange={handleChange} />
            <Input label="Expiry Date" type="date" name="expiryDate" value={formData.expiryDate} onChange={handleChange} />
          </div>

          {/* Goods Description */}
          <div>
            <label className="block font-medium mb-1">Description of Goods</label>
            <textarea
              name="goodsDescription"
              rows="3"
              value={formData.goodsDescription}
              onChange={handleChange}
              className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
            />
          </div>

          {/* Submit */}
          <div className="text-center">
            <button
              type="submit"
              className="bg-blue-600 text-white px-8 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Submit LC
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

/* 🔹 Reusable Input Component */
const Input = ({ label, type = "text", name, value, onChange }) => (
  <div>
    <label className="block font-medium mb-1">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
    />
  </div>
);

/* 🔹 Reusable Select Component */
const Select = ({ label, name, value, onChange, options }) => (
  <div>
    <label className="block font-medium mb-1">{label}</label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  </div>
);

export default LcForm;
