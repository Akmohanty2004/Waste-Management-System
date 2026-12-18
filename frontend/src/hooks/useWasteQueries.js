import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

export const queryKeys = {
  me: ['auth', 'me'],
  stats: ['waste', 'stats'],
  reports: ['waste', 'reports'],
  pendingVerification: ['waste', 'pending-verification'],
  activeJobs: ['waste', 'active-jobs'],
  waitingVerification: ['waste', 'waiting-verification'],
  rejectedJobs: ['waste', 'rejected-jobs'],
  completedJobs: ['waste', 'completed-jobs'],
  leaderboard: ['points', 'leaderboard'],
  pointsHistory: ['points', 'history'],
  adminStats: ['admin', 'commission-stats'],
  adminUsers: ['admin', 'all-users'],
  adminReports: ['admin', 'all-reports'],
};

const invalidateAllWasteAndAdmin = (queryClient) => {
  queryClient.invalidateQueries({ queryKey: ['waste'] });
  queryClient.invalidateQueries({ queryKey: ['admin'] });
  queryClient.invalidateQueries({ queryKey: ['points'] });
  queryClient.invalidateQueries({ queryKey: ['auth'] });
};

export const useWasteStats = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.stats,
    queryFn: async () => {
      const { data } = await axios.get('/waste/stats');
      return data.data;
    },
    enabled,
    refetchInterval: 30000,
  });

export const useWasteReports = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.reports,
    queryFn: async () => {
      const { data } = await axios.get('/waste/reports');
      return data.data || [];
    },
    enabled,
    refetchInterval: 5000,
  });

export const usePendingVerification = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.pendingVerification,
    queryFn: async () => {
      const { data } = await axios.get('/waste/reports/pending-verification');
      return data.data || [];
    },
    enabled,
    refetchInterval: 5000,
  });

export const useActiveJobs = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.activeJobs,
    queryFn: async () => {
      const { data } = await axios.get('/waste/jobs/my-active');
      return data.data || [];
    },
    enabled,
    refetchInterval: 5000,
  });

export const useWaitingVerification = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.waitingVerification,
    queryFn: async () => {
      const { data } = await axios.get('/waste/jobs/waiting-verification');
      return data.data || [];
    },
    enabled,
    refetchInterval: 5000,
  });

export const useRejectedJobs = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.rejectedJobs,
    queryFn: async () => {
      const { data } = await axios.get('/waste/jobs/rejected');
      return data.data || [];
    },
    enabled,
    refetchInterval: 30000,
  });

export const useCompletedJobs = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.completedJobs,
    queryFn: async () => {
      const { data } = await axios.get('/waste/jobs/completed');
      return data.data || [];
    },
    enabled,
    refetchInterval: 30000,
  });

export const useAdminCommissionStats = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.adminStats,
    queryFn: async () => {
      const { data } = await axios.get('/admin/commission-stats');
      return data.data;
    },
    enabled,
    refetchInterval: 30000,
  });

export const useAdminUsers = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.adminUsers,
    queryFn: async () => {
      const { data } = await axios.get('/admin/all-users');
      return data.data || [];
    },
    enabled,
    refetchInterval: 30000,
  });

export const useAdminReports = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.adminReports,
    queryFn: async () => {
      const { data } = await axios.get('/admin/all-reports');
      return data.data || [];
    },
    enabled,
    refetchInterval: 30000,
  });

export const useAddMoneyMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (amount) => {
      const { data } = await axios.post('/auth/add-money', { amount: Number(amount) });
      return data;
    },
    onSuccess: () => invalidateAllWasteAndAdmin(queryClient),
  });
};

export const useCreateReportMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reportData) => {
      const { data } = await axios.post('/waste/report', reportData);
      return data;
    },
    onSuccess: () => invalidateAllWasteAndAdmin(queryClient),
  });
};

export const useCancelReportMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reportId) => {
      const { data } = await axios.put(`/waste/report/${reportId}/cancel`);
      return data;
    },
    onSuccess: () => invalidateAllWasteAndAdmin(queryClient),
  });
};

export const useAcceptJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (jobId) => {
      const { data } = await axios.post(`/waste/report/${jobId}/accept`);
      return data;
    },
    onSuccess: () => invalidateAllWasteAndAdmin(queryClient),
  });
};

export const useCancelCleanerJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (jobId) => {
      const { data } = await axios.delete(`/waste/report/${jobId}/delete-cleaner-job`);
      return data;
    },
    onSuccess: () => invalidateAllWasteAndAdmin(queryClient),
  });
};

export const useUploadAfterPhotoMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ jobId, afterImage }) => {
      const { data } = await axios.post(`/waste/report/${jobId}/upload-after`, { afterImage });
      return data;
    },
    onSuccess: () => invalidateAllWasteAndAdmin(queryClient),
  });
};

export const useVerifyJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ jobId, approved, comment }) => {
      const { data } = await axios.post(`/waste/report/${jobId}/verify`, { approved, comment });
      return data;
    },
    onSuccess: () => invalidateAllWasteAndAdmin(queryClient),
  });
};

export const useCancelRejectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reportId) => {
      const { data } = await axios.post(`/waste/report/${reportId}/cancel-rejection`);
      return data;
    },
    onSuccess: () => invalidateAllWasteAndAdmin(queryClient),
  });
};

export const useRateJobMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ jobId, rating, comment }) => {
      const { data } = await axios.post(`/waste/report/${jobId}/rate`, { rating, comment });
      return data;
    },
    onSuccess: () => invalidateAllWasteAndAdmin(queryClient),
  });
};

export const useRedeemPointsMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (points) => {
      const { data } = await axios.post('/waste/redeem-points', { points: Number(points) });
      return data;
    },
    onSuccess: () => invalidateAllWasteAndAdmin(queryClient),
  });
};

export const useUpdateCleanerLiveLocationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ lat, lng, accuracy }) => {
      const { data } = await axios.put('/waste/cleaner/live-location', {
        lat,
        lng,
        accuracy,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.activeJobs });
    },
  });
};
