import React from "react";
import CircularProgressBar from "../../components/CircularProgressBar";
import LineProgressBar from "../../components/LineProgressBar";

const SplitExpenseAnalytics = ({ splitExpenses }) => {
  const pendingCount = splitExpenses.filter(e => e.status === 'pending').length;
  const settledCount = splitExpenses.filter(e => e.status === 'settled').length;
  const pendingAmount = splitExpenses.filter(e => e.status === 'pending').reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  const settledAmount = splitExpenses.filter(e => e.status === 'settled').reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  const totalAmount = pendingAmount + settledAmount;

  return (
    <div className="text-white row justify-content-center">
      <div className="col-md-6 mb-5 d-flex flex-column align-items-center">
        <h4 className="text-center mb-3">Circular Progress</h4>
        <CircularProgressBar
          percentage1={pendingCount}
          percentage2={settledCount}
          color1="#dc3545"
          color2="#28a745"
          size={180}
        />
      </div>
      <div className="col-md-6 d-flex flex-column align-items-center">
        <h4 className="text-center mb-3">Progress Bar</h4>
        <LineProgressBar
          label1="Pending"
          percentage1={pendingCount}
          color1="#dc3545"
          label2="Settled"
          percentage2={settledCount}
          color2="#28a745"
          height={24}
        />
      </div>
      <div className="text-white text-center mt-4">
        <h5>Total Pending: ₹{pendingAmount} | Total Settled: ₹{settledAmount}</h5>
        <h6 className="mt-2">Grand Total: ₹{totalAmount}</h6>
      </div>
    </div>
  );
};

export default SplitExpenseAnalytics;
