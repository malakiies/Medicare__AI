package com.medicare.ai.dto;

import java.util.List;
import java.util.Map;

public record DashboardStats(long totalPatients, long totalDoctors, long appointmentsToday, long appointmentsThisWeek,
                             long aiTasks, List<DayCount> weekly, Map<String, Long> byStatus,
                             List<AppointmentResponse> upcoming) {
    public record DayCount(String label, long count) {}
}
