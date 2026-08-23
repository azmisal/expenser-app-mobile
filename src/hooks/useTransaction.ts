import { useQuery } from "@tanstack/react-query";
import { API_BASE_URL } from "../config/api";

export function useTransactions() {
  return useQuery({
    queryKey: ["transactions"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/transactions`);
      if (!res.ok) throw new Error("Failed to fetch transactions");
      return res.json();
    },
  });
}