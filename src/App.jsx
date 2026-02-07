import { useState } from 'react'
import './App.css'
import LcForm from './Pages/LcForm'
import { Routes, Route, Navigate, } from "react-router-dom";
import LcReceiveForm from './Components/Menu/LC Dashboard/LcReceiveForm';
import DashboardLayout from './Components/Dashboard/DashboardLayout';
import DashboardHome from './Components/Dashboard/DashboardHome';
import { Router } from 'lucide-react';
import LcDataView from './Pages/LcDataView';
import LcDetailsHistory from './Pages/LcDetailsHistory';

function App() {

  return (
    <div>      
  <DashboardLayout>
   <Routes>
     <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={<DashboardHome />} />
        <Route path="/" element={<DashboardHome/>} />
        <Route path="/Addlc" element={<LcReceiveForm/>} />
        <Route path="/LcList" element={<LcDataView/>} />
        <Route path="/lcform" element={<LcForm/>} />
        <Route path="/lc-details/:id" element={<LcDetailsHistory />} />
      </Routes>  
      </DashboardLayout>
    </div>
  )
}

export default App;

