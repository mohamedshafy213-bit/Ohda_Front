import { defineStore } from "pinia";
import { apiGet, apiPost } from "@/utilities/fetchApi";

const CACHE_MS = 30_000;

export const useBranchOperationsStore = defineStore("branchOperations", {
  state: () => ({
    status: null,
    loadedAt: 0,
    loading: false
  }),

  getters: {
    missingRequirement: (state) => state.status?.nextRequired || null,
    redirectTo: (state) => {
      switch (state.status?.nextRequired) {
        case "MONTH_ENDED": return "/ohda/month-closing";
        case "MONTH_NOT_OPEN": return "/ohda/open-month";
        case "PREVIOUS_DRAWER_OPEN":
        case "DRAWER_NOT_OPEN": return "/ohda/finance";
        default: return null;
      }
    }
  },

  actions: {
    async fetchStatus(force = false) {
      if (!localStorage.getItem("accessToken")) return null;
      if (!force && this.status && Date.now() - this.loadedAt < CACHE_MS) return this.status;
      this.loading = true;
      try {
        const response = await apiGet("/api/branch-operations/status");
        this.status = response.data;
        this.loadedAt = Date.now();
        return this.status;
      } finally {
        this.loading = false;
      }
    },

    async openMonth(payload) {
      const response = await apiPost("/api/branch-operations/periods/open", payload);
      this.loadedAt = 0;
      // The period is already committed if this refresh fails; do not turn a
      // successful open into a visible failure because the follow-up GET
      // briefly failed.
      try {
        await this.fetchStatus(true);
      } catch {
        // A later navigation will retry the status fetch.
      }
      return response.data;
    },

    invalidate() {
      this.loadedAt = 0;
    }
  }
});
