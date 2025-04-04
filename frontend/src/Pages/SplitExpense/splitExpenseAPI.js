import axios from "axios";

const API_URL = "http://localhost:5000/api/split-expense";

export const getSplitExpenses = async () => {
  const userId = localStorage.getItem("userId")?.trim();
  const response = await axios.get(`${API_URL}/${userId}`);
  return response.data;
};

export const createSplitExpense = async (expense) => {
  const response = await axios.post(`${API_URL}/add`, expense);
  return response.data;
};

export const updateSplitExpense = async (id, expense) => {
  const response = await axios.put(`${API_URL}/${id}`, expense);
  return response.data;
};

export const deleteSplitExpense = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};
