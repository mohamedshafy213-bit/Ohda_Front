import { defineStore } from "pinia";

const STORAGE_KEY = "ohda-business-date";

function readStoredDate() {
  if (typeof localStorage === "undefined") return null;
  const value = localStorage.getItem(STORAGE_KEY);
  return /^\d{4}-\d{2}-\d{2}$/.test(value || "") ? value : null;
}

export const useOhdaBusinessDateStore = defineStore("ohdaBusinessDate", {
  state: () => ({ businessDate: readStoredDate() }),
  getters: {
    isBackdated: (state) => !!state.businessDate
  },
  actions: {
    enter(date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return;
      this.businessDate = date;
      localStorage.setItem(STORAGE_KEY, date);
    },
    exit() {
      this.businessDate = null;
      localStorage.removeItem(STORAGE_KEY);
    }
  }
});
