import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/api/apiClient";
import toast from "react-hot-toast";

const useMembersList = (page, size, search, status, role) => {
  return useQuery({
    queryKey: ["admin", "members", { page, size, search, status, role }],
    queryFn: async () => {
      const params = { page, size };
      if (search) params.search = search;
      if (status && status !== "All Status")
        params.status = status.toUpperCase();
      if (role && role !== "All Types") params.role = role.toUpperCase();
      const { data } = await apiClient.get("/api/admin/members", { params });
      return data;
    },
  });
};

const useMemberStats = () => {
  return useQuery({
    queryKey: ["admin", "member-stats"],
    queryFn: async () => {
      const [statsRes, activeLoansRes] = await Promise.all([
        apiClient.get("/api/admin/members/stats"),
        apiClient.get("/api/loans/stats/active-count"),
      ]);
      return {
        ...statsRes.data,
        activeLoans: activeLoansRes.data?.count || 0,
      };
    },
  });
};

const useBatchStats = (memberIds) => {
  return useQuery({
    queryKey: ["admin", "member-batch-stats", memberIds],
    queryFn: async () => {
      if (!memberIds || memberIds.length === 0) return { loans: [], fines: [] };
      const idsParam = memberIds.join(",");
      const [loansRes, finesRes] = await Promise.all([
        apiClient.get(`/api/loans/stats/members-batch?memberIds=${idsParam}`),
        apiClient.get(`/api/fines/stats/members-batch?memberIds=${idsParam}`),
      ]);
      return {
        loans: loansRes.data,
        fines: finesRes.data,
      };
    },
    enabled: memberIds.length > 0,
  });
};

const useUpdateRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, role }) => {
      const { data } = await apiClient.patch(`/api/admin/members/${id}/role`, {
        role,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin", "members"]);
      toast.success("Role updated successfully");
    },
    onError: () => {
      toast.error("Failed to update role");
    },
  });
};

const useUpdateStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }) => {
      const { data } = await apiClient.patch(
        `/api/admin/members/${id}/status`,
        { status },
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin", "members"]);
      queryClient.invalidateQueries(["admin", "member-stats"]);
      toast.success("Member status updated successfully");
    },
    onError: () => {
      toast.error("Failed to update member status");
    },
  });
};

export default function AdminBorrowers() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [roleFilter, setRoleFilter] = useState("All Types");

  const {
    data: pageData,
    isLoading,
    error,
  } = useMembersList(page, size, searchTerm, statusFilter, roleFilter);
  const members = pageData?.content || [];

  const memberIds = members.map((m) => m.memberId);
  const { data: batchStats } = useBatchStats(memberIds);

  const { data: stats } = useMemberStats();
  const updateRoleMut = useUpdateRole();
  const updateStatusMut = useUpdateStatus();

  const [roleModal, setRoleModal] = useState({
    isOpen: false,
    member: null,
    role: "",
  });
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    member: null,
  });

  const handleUpdateRole = (member) => {
    setRoleModal({ isOpen: true, member, role: member.role || "MEMBER" });
  };

  const confirmUpdateRole = () => {
    if (
      roleModal.role &&
      ["MEMBER", "LIBRARIAN", "ADMIN"].includes(roleModal.role.toUpperCase())
    ) {
      updateRoleMut.mutate({
        id: roleModal.member.memberId,
        role: roleModal.role.toUpperCase(),
      });
      setRoleModal({ isOpen: false, member: null, role: "" });
    }
  };

  const handleDelete = (member) => {
    setDeleteModal({ isOpen: true, member });
  };

  const confirmDelete = () => {
    updateStatusMut.mutate({
      id: deleteModal.member.memberId,
      status: "INACTIVE",
    });
    setDeleteModal({ isOpen: false, member: null });
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setPage(0);
  };

  const handleRoleFilter = (e) => {
    setRoleFilter(e.target.value);
    setPage(0);
  };

  const handleStatusFilter = (e) => {
    setStatusFilter(e.target.value);
    setPage(0);
  };

  const handlePrevious = () => setPage((p) => Math.max(0, p - 1));
  const handleNext = () => setPage((p) => (!pageData?.last ? p + 1 : p));

  return (
    <div className="space-y-8 animate-in fade-in duration-500 w-full">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold text-primary tracking-tight">
            Member Management
          </h2>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card border border-border p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 flex items-center justify-center rounded-lg">
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              groups
            </span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
              Total Members
            </p>
            <h4 className="text-2xl font-bold text-primary">
              {stats?.total || 0}
            </h4>
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 flex items-center justify-center rounded-lg">
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              verified_user
            </span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
              Active Members
            </p>
            <h4 className="text-2xl font-bold text-primary">
              {stats?.active || 0}
            </h4>
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 flex items-center justify-center rounded-lg">
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              library_books
            </span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
              Active Loans
            </p>
            <h4 className="text-2xl font-bold text-primary">
              {stats?.activeLoans || 0}
            </h4>
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 flex items-center justify-center rounded-lg">
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              block
            </span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
              Suspended
            </p>
            <h4 className="text-2xl font-bold text-primary">
              {stats?.suspended || 0}
            </h4>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-muted/30 p-4 rounded-xl flex flex-wrap items-center gap-4 border border-border">
        <div className="flex-1 min-w-[300px] relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
            search
          </span>
          <input
            className="w-full pl-12 pr-4 h-12 bg-background border border-border rounded-lg focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none"
            placeholder="Search by name, email, ID..."
            type="text"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
        <div className="flex items-center gap-3 w-full lg:w-auto overflow-x-auto">
          <select
            className="h-12 px-4 bg-background border border-border rounded-lg text-sm font-medium outline-none cursor-pointer hover:border-muted-foreground"
            value={statusFilter}
            onChange={handleStatusFilter}
          >
            <option>All Status</option>
            <option>Active</option>
            <option>Suspended</option>
            <option>Inactive</option>
          </select>
          <select 
            value={roleFilter}
            onChange={handleRoleFilter}
            className="h-12 px-4 bg-background border border-border rounded-lg text-sm font-medium outline-none cursor-pointer hover:border-muted-foreground"
          >
            <option>All Types</option>
            <option value="MEMBER">Member</option>
            <option value="LIBRARIAN">Librarian</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-muted/30">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Member
                </th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Active Loans
                </th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Reservations
                </th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Fine
                </th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-8 text-center text-muted-foreground"
                  >
                    Loading members...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-8 text-center text-destructive"
                  >
                    Error loading members
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-8 text-center text-muted-foreground"
                  >
                    No members found
                  </td>
                </tr>
              ) : (
                members.map((member, index) => {
                  // Generate mock stats based on memberId for display purposes
                  const loanStat = batchStats?.loans?.find(
                    (l) => l.memberId === member.memberId,
                  );
                  const activeLoans = loanStat?.activeLoans || 0;
                  const loanPercentage = (activeLoans / 5) * 100;
                  const reservations = loanStat?.reservations || 0;
                  const fineStat = batchStats?.fines?.find(
                    (f) => f.memberId === member.memberId,
                  );
                  const fine = fineStat?.totalUnpaidFine || 0;

                  return (
                    <tr
                      key={member.memberId}
                      className="hover:bg-muted/30 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            className="w-10 h-10 rounded-full object-cover bg-muted border border-border"
                            src={`https://i.pravatar.cc/150?u=${member.email}`}
                            alt={member.fullName || "Member"}
                          />
                          <div>
                            <p className="font-bold text-sm text-primary">
                              {member.fullName || "Unknown Member"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-muted-foreground">
                        {member.membershipNumber ||
                          `LIB-2026-000${member.memberId}`}
                      </td>
                      <td className="px-6 py-4">
                        <div className="w-32 space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-bold">
                            <span>{activeLoans}/5</span>
                            <span>{loanPercentage}%</span>
                          </div>
                          <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${loanPercentage > 80 ? "bg-destructive" : "bg-blue-500"}`}
                              style={{ width: `${loanPercentage}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-muted-foreground">
                        {reservations} Active
                      </td>
                      <td
                        className={`px-6 py-4 text-sm font-bold ${fine > 0 ? "text-destructive" : "text-muted-foreground"}`}
                      >
                        {fine > 0 ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(fine) : "None"}
                      </td>
                      <td className="px-6 py-4">
                        {member.status === "ACTIVE" ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            Active
                          </span>
                        ) : member.status === "SUSPENDED" ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                            Suspended
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400">
                            {member.status || "Inactive"}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleUpdateRole(member)}
                            disabled={updateRoleMut.isPending}
                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-blue-100 text-blue-600 transition-colors"
                            title="Update Role"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              manage_accounts
                            </span>
                          </button>
                          <button
                            onClick={() => handleDelete(member)}
                            disabled={
                              updateStatusMut.isPending ||
                              member.status === "INACTIVE"
                            }
                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-100 text-red-600 transition-colors disabled:opacity-50"
                            title="Deactivate"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              delete
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 bg-muted/30 border-t border-border flex justify-between items-center">
          <p className="text-xs font-medium text-muted-foreground">
            Showing {pageData?.totalElements > 0 ? page * size + 1 : 0} to{" "}
            {Math.min((page + 1) * size, pageData?.totalElements || 0)} of{" "}
            {pageData?.totalElements || 0} members
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevious}
              disabled={page === 0}
              className="w-8 h-8 flex items-center justify-center border border-border rounded hover:bg-muted transition-colors disabled:opacity-50 text-muted-foreground"
            >
              <span className="material-symbols-outlined text-[18px]">
                chevron_left
              </span>
            </button>
            <button className="w-8 h-8 flex items-center justify-center bg-primary text-primary-foreground rounded text-xs font-bold">
              {page + 1}
            </button>
            <button
              onClick={handleNext}
              disabled={pageData?.last}
              className="w-8 h-8 flex items-center justify-center border border-border rounded hover:bg-muted transition-colors disabled:opacity-50 text-xs font-bold text-muted-foreground"
            >
              <span className="material-symbols-outlined text-[18px]">
                chevron_right
              </span>
            </button>
          </div>
        </div>

        {/* Role Update Modal */}
        {roleModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-card w-full max-w-md rounded-xl shadow-lg border border-border overflow-hidden">
              <div className="p-6">
                <h3 className="text-xl font-bold text-primary mb-2">
                  Update Role
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Select a new role for{" "}
                  {roleModal.member?.fullName || roleModal.member?.email}.
                </p>

                <select
                  value={roleModal.role}
                  onChange={(e) =>
                    setRoleModal({ ...roleModal, role: e.target.value })
                  }
                  className="w-full bg-background border border-border rounded-lg px-4 py-3 outline-none focus:border-primary/50 transition-colors"
                >
                  <option value="MEMBER">Member</option>
                  <option value="LIBRARIAN">Librarian</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div className="bg-muted/30 px-6 py-4 flex justify-end gap-3 border-t border-border">
                <button
                  onClick={() =>
                    setRoleModal({ isOpen: false, member: null, role: "" })
                  }
                  className="px-4 py-2 rounded-lg font-bold text-muted-foreground hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmUpdateRole}
                  disabled={updateRoleMut.isPending}
                  className="px-4 py-2 rounded-lg font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Deactivate Modal */}
        {deleteModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-card w-full max-w-md rounded-xl shadow-lg border border-border overflow-hidden">
              <div className="p-6">
                <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                  <span
                    className="material-symbols-outlined text-2xl"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    warning
                  </span>
                </div>
                <h3 className="text-xl font-bold text-primary mb-2">
                  Deactivate Member
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Are you sure you want to deactivate{" "}
                  <strong>
                    {deleteModal.member?.fullName || deleteModal.member?.email}
                  </strong>
                  ? They will no longer be able to borrow books.
                </p>
              </div>
              <div className="bg-muted/30 px-6 py-4 flex justify-end gap-3 border-t border-border">
                <button
                  onClick={() =>
                    setDeleteModal({ isOpen: false, member: null })
                  }
                  className="px-4 py-2 rounded-lg font-bold text-muted-foreground hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={updateStatusMut.isPending}
                  className="px-4 py-2 rounded-lg font-bold bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors"
                >
                  Deactivate
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
