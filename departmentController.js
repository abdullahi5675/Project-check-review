import ServiceRequest from '../models/ServiceRequest.js';
import User from '../models/User.js';

class DepartmentController {
    // Get department dashboard overview
    static async getDepartmentOverview(req, res) {
        try {
            const { department_id } = req.params;
            console.log(`🔄 Getting department overview for: ${department_id}`);
            // Optionally: Validate department_id is a valid UUID (skip for now, assume valid)
            // Get all service requests for the department
            const serviceRequests = await ServiceRequest.findByDepartment(department_id);
            // Calculate statistics
            const stats = {
                total: serviceRequests.length,
                pending: serviceRequests.filter(req => req.status === 'pending').length,
                assigned: serviceRequests.filter(req => req.status === 'assigned').length,
                in_progress: serviceRequests.filter(req => req.status === 'in_progress').length,
                completed: serviceRequests.filter(req => req.status === 'completed').length,
                high_priority: serviceRequests.filter(req => req.priority === 'high' || req.priority === 'critical').length,
                overdue: serviceRequests.filter(req => {
                    // Simple overdue calculation (requests pending for more than 2 days)
                    const created = new Date(req.created_at);
                    const now = new Date();
                    const diffDays = Math.floor((now - created) / (1000 * 60 * 60 * 24));
                    return diffDays > 2 && req.status === 'pending';
                }).length
            };
            // Get recent activity (last 10 requests)
            const recentActivity = serviceRequests
                .slice(0, 10)
                .map(req => ({
                    id: req.id,
                    tracking_id: req.tracking_id,
                    customer_name: req.company_name,
                    service_type: req.service_type,
                    status: req.status,
                    priority: req.priority,
                    created_at: req.created_at,
                    assigned_to: req.assigned_first_name ? 
                        `${req.assigned_first_name} ${req.assigned_last_name}` : 'Unassigned'
                }));
            // Get team members for this department
            const teamMembers = await User.findByDepartment(department_id);
            res.json({
                success: true,
                data: {
                    department_id,
                    stats,
                    recent_activity: recentActivity,
                    team_members: teamMembers,
                    last_updated: new Date().toISOString()
                }
            });
        } catch (error) {
            console.error('❌ Get department overview error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch department overview',
                error: error.message
            });
        }
    }

    // Get department performance metrics
    static async getDepartmentPerformance(req, res) {
        try {
            const { department_id } = req.params;
            const { period = '30days' } = req.query; // 7days, 30days, 90days

            console.log(`📊 Getting performance metrics for ${department_id} for ${period}`);

            // Calculate date range based on period
            const endDate = new Date();
            const startDate = new Date();
            switch (period) {
                case '7days':
                    startDate.setDate(endDate.getDate() - 7);
                    break;
                case '90days':
                    startDate.setDate(endDate.getDate() - 90);
                    break;
                default: // 30 days
                    startDate.setDate(endDate.getDate() - 30);
            }
            // Get service requests for the period
            const allRequests = await ServiceRequest.findByDepartment(department_id);
            const periodRequests = allRequests.filter(req => {
                const requestDate = new Date(req.created_at);
                return requestDate >= startDate && requestDate <= endDate;
            });
            // Calculate performance metrics
            const completedRequests = periodRequests.filter(req => req.status === 'completed');
            const totalRequests = periodRequests.length;
            const completionRate = totalRequests > 0 ? (completedRequests.length / totalRequests) * 100 : 0;
            // Calculate average resolution time (in hours)
            let totalResolutionTime = 0;
            let resolvedCount = 0;
            completedRequests.forEach(req => {
                if (req.created_at && req.completed_at) {
                    const created = new Date(req.created_at);
                    const completed = new Date(req.completed_at);
                    const resolutionTime = (completed - created) / (1000 * 60 * 60); // Convert to hours
                    totalResolutionTime += resolutionTime;
                    resolvedCount++;
                }
            });
            const avgResolutionTime = resolvedCount > 0 ? totalResolutionTime / resolvedCount : 0;
            // Calculate priority distribution
            const priorityDistribution = {
                low: periodRequests.filter(req => req.priority === 'low').length,
                medium: periodRequests.filter(req => req.priority === 'medium').length,
                high: periodRequests.filter(req => req.priority === 'high').length,
                critical: periodRequests.filter(req => req.priority === 'critical').length
            };
            // Calculate status distribution
            const statusDistribution = {
                pending: periodRequests.filter(req => req.status === 'pending').length,
                assigned: periodRequests.filter(req => req.status === 'assigned').length,
                in_progress: periodRequests.filter(req => req.status === 'in_progress').length,
                completed: periodRequests.filter(req => req.status === 'completed').length
            };
            // Weekly trends (last 4 weeks)
            const weeklyTrends = this.calculateWeeklyTrends(periodRequests, 4);
            res.json({
                success: true,
                data: {
                    department_id,
                    period,
                    metrics: {
                        total_requests: totalRequests,
                        completed_requests: completedRequests.length,
                        completion_rate: Math.round(completionRate * 100) / 100, // Round to 2 decimal places
                        avg_resolution_time: Math.round(avgResolutionTime * 100) / 100, // Hours
                        customer_satisfaction: this.calculateSatisfactionScore(completedRequests) // Mock score
                    },
                    distribution: {
                        priority: priorityDistribution,
                        status: statusDistribution
                    },
                    trends: weeklyTrends,
                    date_range: {
                        start: startDate.toISOString(),
                        end: endDate.toISOString()
                    }
                }
            });
        } catch (error) {
            console.error('❌ Get department performance error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch department performance',
                error: error.message
            });
        }
    }

    // Get team workload distribution
    static async getTeamWorkload(req, res) {
        try {
            const { department_id } = req.params;
            console.log(`👥 Getting team workload for: ${department_id}`);
            // Get team members
            const teamMembers = await User.findByDepartment(department_id);
            // Get all service requests for the department
            const serviceRequests = await ServiceRequest.findByDepartment(department_id);
            // Calculate workload for each team member
            const workload = teamMembers.map(member => {
                const memberRequests = serviceRequests.filter(req => 
                    req.assigned_to === member.id && 
                    (req.status === 'assigned' || req.status === 'in_progress')
                );
                const completedRequests = serviceRequests.filter(req => 
                    req.assigned_to === member.id && 
                    req.status === 'completed'
                );
                return {
                    user_id: member.id,
                    name: `${member.first_name} ${member.last_name}`,
                    email: member.email,
                    current_workload: memberRequests.length,
                    completed_tasks: completedRequests.length,
                    assigned_requests: memberRequests.map(req => ({
                        id: req.id,
                        tracking_id: req.tracking_id,
                        service_type: req.service_type,
                        priority: req.priority,
                        status: req.status,
                        customer: req.company_name
                    }))
                };
            });
            // Calculate department summary
            const totalAssigned = workload.reduce((sum, member) => sum + member.current_workload, 0);
            const totalCompleted = workload.reduce((sum, member) => sum + member.completed_tasks, 0);
            res.json({
                success: true,
                data: {
                    department_id,
                    summary: {
                        total_team_members: teamMembers.length,
                        total_assigned_requests: totalAssigned,
                        total_completed_requests: totalCompleted,
                        avg_workload_per_member: teamMembers.length > 0 ? totalAssigned / teamMembers.length : 0
                    },
                    team_workload: workload,
                    last_updated: new Date().toISOString()
                }
            });
        } catch (error) {
            console.error('❌ Get team workload error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch team workload',
                error: error.message
            });
        }
    }

    // Get department service requests with filtering
    static async getDepartmentRequests(req, res) {
        try {
            const { department_id } = req.params;
            const { status, priority, assigned_to, page = 1, limit = 50 } = req.query;
            console.log(`📋 Getting department requests for: ${department_id}`);
            let serviceRequests = await ServiceRequest.findByDepartment(department_id);
            // Apply filters
            if (status) {
                serviceRequests = serviceRequests.filter(req => req.status === status);
            }
            if (priority) {
                serviceRequests = serviceRequests.filter(req => req.priority === priority);
            }
            if (assigned_to) {
                serviceRequests = serviceRequests.filter(req => req.assigned_to === assigned_to);
            }
            // Sort by creation date (newest first)
            serviceRequests.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            // Pagination
            const startIndex = (page - 1) * limit;
            const endIndex = page * limit;
            const paginatedRequests = serviceRequests.slice(startIndex, endIndex);
            res.json({
                success: true,
                data: paginatedRequests,
                pagination: {
                    current_page: parseInt(page),
                    total_pages: Math.ceil(serviceRequests.length / limit),
                    total_requests: serviceRequests.length,
                    requests_per_page: parseInt(limit),
                    has_next_page: endIndex < serviceRequests.length,
                    has_prev_page: startIndex > 0
                },
                filters: {
                    status: status || 'all',
                    priority: priority || 'all',
                    assigned_to: assigned_to || 'all'
                }
            });
        } catch (error) {
            console.error('❌ Get department requests error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch department requests',
                error: error.message
            });
        }
    }

    // Update request assignment
    static async assignRequestToUser(req, res) {
        try {
            const { requestId } = req.params;
            const { userId } = req.body;

            console.log(`🔧 Assigning request ${requestId} to user ${userId}`);

            if (!userId) {
                return res.status(400).json({
                    success: false,
                    message: 'User ID is required for assignment'
                });
            }

            // Verify user exists
            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            const assignedRequest = await ServiceRequest.assignToUser(requestId, userId);

            if (!assignedRequest) {
                return res.status(404).json({
                    success: false,
                    message: 'Service request not found'
                });
            }

            res.json({
                success: true,
                message: 'Request assigned successfully',
                data: assignedRequest
            });
        } catch (error) {
            console.error('❌ Assign request error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to assign request',
                error: error.message
            });
        }
    }

    // Bulk update request statuses
    static async bulkUpdateStatus(req, res) {
        try {
            const { requestIds, status } = req.body;

            console.log(`🔄 Bulk updating ${requestIds.length} requests to status: ${status}`);

            if (!requestIds || !Array.isArray(requestIds) || requestIds.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Request IDs array is required'
                });
            }

            if (!status) {
                return res.status(400).json({
                    success: false,
                    message: 'Status is required'
                });
            }

            const validStatuses = ['pending', 'assigned', 'in_progress', 'completed', 'cancelled'];
            if (!validStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid status specified'
                });
            }

            const results = [];
            const errors = [];

            // Update each request
            for (const requestId of requestIds) {
                try {
                    const updatedRequest = await ServiceRequest.updateStatus(requestId, status);
                    if (updatedRequest) {
                        results.push({
                            requestId,
                            success: true,
                            data: updatedRequest
                        });
                    } else {
                        errors.push({
                            requestId,
                            success: false,
                            error: 'Request not found'
                        });
                    }
                } catch (error) {
                    errors.push({
                        requestId,
                        success: false,
                        error: error.message
                    });
                }
            }

            res.json({
                success: true,
                message: `Bulk update completed. ${results.length} successful, ${errors.length} failed.`,
                results,
                errors: errors.length > 0 ? errors : undefined
            });
        } catch (error) {
            console.error('❌ Bulk update status error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to perform bulk update',
                error: error.message
            });
        }
    }

    // Get department analytics and insights
    static async getDepartmentAnalytics(req, res) {
        try {
            const { department } = req.params;
            const { timeframe = 'month' } = req.query; // week, month, quarter

            console.log(`📈 Getting analytics for ${department} for ${timeframe}`);

            const allRequests = await ServiceRequest.findByDepartment(department);
            
            // Calculate timeframe
            const endDate = new Date();
            const startDate = new Date();
            
            switch (timeframe) {
                case 'week':
                    startDate.setDate(endDate.getDate() - 7);
                    break;
                case 'quarter':
                    startDate.setDate(endDate.getDate() - 90);
                    break;
                default: // month
                    startDate.setDate(endDate.getDate() - 30);
            }

            const timeframeRequests = allRequests.filter(req => {
                const requestDate = new Date(req.created_at);
                return requestDate >= startDate && requestDate <= endDate;
            });

            // Service type distribution
            const serviceTypeDistribution = {};
            timeframeRequests.forEach(req => {
                const serviceType = req.service_type;
                serviceTypeDistribution[serviceType] = (serviceTypeDistribution[serviceType] || 0) + 1;
            });

            // Customer distribution
            const customerDistribution = {};
            timeframeRequests.forEach(req => {
                const customer = req.company_name;
                customerDistribution[customer] = (customerDistribution[customer] || 0) + 1;
            });

            // Response time analysis
            const completedRequests = timeframeRequests.filter(req => req.status === 'completed');
            const responseTimes = completedRequests.map(req => {
                if (req.created_at && req.completed_at) {
                    const created = new Date(req.created_at);
                    const completed = new Date(req.completed_at);
                    return (completed - created) / (1000 * 60 * 60); // Hours
                }
                return null;
            }).filter(time => time !== null);

            const avgResponseTime = responseTimes.length > 0 ? 
                responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length : 0;

            // Priority analysis
            const priorityAnalysis = {
                low: { total: 0, completed: 0, avgTime: 0 },
                medium: { total: 0, completed: 0, avgTime: 0 },
                high: { total: 0, completed: 0, avgTime: 0 },
                critical: { total: 0, completed: 0, avgTime: 0 }
            };

            timeframeRequests.forEach(req => {
                priorityAnalysis[req.priority].total++;
                if (req.status === 'completed') {
                    priorityAnalysis[req.priority].completed++;
                }
            });

            res.json({
                success: true,
                data: {
                    department,
                    timeframe,
                    insights: {
                        total_requests: timeframeRequests.length,
                        completion_rate: timeframeRequests.length > 0 ? 
                            (completedRequests.length / timeframeRequests.length) * 100 : 0,
                        avg_response_time: Math.round(avgResponseTime * 100) / 100,
                        busiest_day: this.calculateBusiestDay(timeframeRequests),
                        most_common_service: this.getMostCommonService(serviceTypeDistribution)
                    },
                    distributions: {
                        service_types: serviceTypeDistribution,
                        customers: customerDistribution,
                        priorities: priorityAnalysis
                    },
                    trends: this.calculateDailyTrends(timeframeRequests),
                    recommendations: this.generateRecommendations(timeframeRequests, priorityAnalysis)
                }
            });
        } catch (error) {
            console.error('❌ Get department analytics error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch department analytics',
                error: error.message
            });
        }
    }

    // Helper method to calculate weekly trends
    static calculateWeeklyTrends(requests, weeks = 4) {
        const trends = [];
        const now = new Date();

        for (let i = weeks - 1; i >= 0; i--) {
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - (i * 7));
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);

            const weekRequests = requests.filter(req => {
                const requestDate = new Date(req.created_at);
                return requestDate >= weekStart && requestDate <= weekEnd;
            });

            const weekCompleted = weekRequests.filter(req => req.status === 'completed');

            trends.push({
                week: `Week ${weeks - i}`,
                start_date: weekStart.toISOString().split('T')[0],
                end_date: weekEnd.toISOString().split('T')[0],
                total_requests: weekRequests.length,
                completed_requests: weekCompleted.length,
                completion_rate: weekRequests.length > 0 ? 
                    Math.round((weekCompleted.length / weekRequests.length) * 100) : 0
            });
        }

        return trends;
    }

    // Helper method to calculate satisfaction score (mock implementation)
    static calculateSatisfactionScore(completedRequests) {
        if (completedRequests.length === 0) return 0;
        
        // Mock calculation - in real system, this would come from customer feedback
        const baseScore = 85; // Base satisfaction score
        const resolutionBonus = completedRequests.length * 0.1; // Bonus for more completions
        const priorityBonus = completedRequests.filter(req => 
            req.priority === 'high' || req.priority === 'critical'
        ).length * 0.5; // Bonus for handling high priority
        
        return Math.min(100, baseScore + resolutionBonus + priorityBonus);
    }

    // Helper method to calculate busiest day
    static calculateBusiestDay(requests) {
        const dayCount = {};
        requests.forEach(req => {
            const day = new Date(req.created_at).toLocaleDateString('en-US', { weekday: 'long' });
            dayCount[day] = (dayCount[day] || 0) + 1;
        });

        return Object.entries(dayCount).reduce((a, b) => a[1] > b[1] ? a : b)[0];
    }

    // Helper method to get most common service
    static getMostCommonService(serviceDistribution) {
        const entries = Object.entries(serviceDistribution);
        if (entries.length === 0) return 'No services';
        return entries.reduce((a, b) => a[1] > b[1] ? a : b)[0];
    }

    // Helper method to calculate daily trends
    static calculateDailyTrends(requests) {
        const trends = {};
        requests.forEach(req => {
            const date = new Date(req.created_at).toISOString().split('T')[0];
            trends[date] = (trends[date] || 0) + 1;
        });

        return Object.entries(trends)
            .sort((a, b) => a[0].localeCompare(b[0]))
            .slice(-7); // Last 7 days
    }

    // Helper method to generate recommendations
    static generateRecommendations(requests, priorityAnalysis) {
        const recommendations = [];

        // Check for high pending high-priority requests
        const pendingHighPriority = requests.filter(req => 
            req.status === 'pending' && 
            (req.priority === 'high' || req.priority === 'critical')
        ).length;

        if (pendingHighPriority > 5) {
            recommendations.push({
                type: 'warning',
                message: `High priority: ${pendingHighPriority} urgent requests pending assignment`,
                action: 'Assign team members to high-priority requests immediately'
            });
        }

        // Check completion rates
        const totalRequests = requests.length;
        const completedRequests = requests.filter(req => req.status === 'completed').length;
        const completionRate = totalRequests > 0 ? (completedRequests / totalRequests) * 100 : 0;

        if (completionRate < 60) {
            recommendations.push({
                type: 'improvement',
                message: `Low completion rate: ${Math.round(completionRate)}% of requests completed`,
                action: 'Review workflow bottlenecks and provide team training'
            });
        }

        // Check for overdue requests
        const overdueRequests = requests.filter(req => {
            const created = new Date(req.created_at);
            const now = new Date();
            const diffDays = Math.floor((now - created) / (1000 * 60 * 60 * 24));
            return diffDays > 3 && req.status !== 'completed';
        }).length;

        if (overdueRequests > 0) {
            recommendations.push({
                type: 'urgent',
                message: `${overdueRequests} requests are overdue (more than 3 days)`,
                action: 'Expedite resolution of overdue requests and notify customers'
            });
        }

        // Check team workload balance
        const assignedRequests = requests.filter(req => 
            req.status === 'assigned' || req.status === 'in_progress'
        );
        
        if (assignedRequests.length > 0) {
            const userWorkload = {};
            assignedRequests.forEach(req => {
                if (req.assigned_to) {
                    userWorkload[req.assigned_to] = (userWorkload[req.assigned_to] || 0) + 1;
                }
            });

            const workloads = Object.values(userWorkload);
            const maxWorkload = Math.max(...workloads);
            const minWorkload = Math.min(...workloads);

            if (maxWorkload - minWorkload > 5) {
                recommendations.push({
                    type: 'optimization',
                    message: 'Uneven workload distribution among team members',
                    action: 'Reassign tasks to balance workload across the team'
                });
            }
        }

        return recommendations.length > 0 ? recommendations : [
            {
                type: 'success',
                message: 'Department performance is optimal',
                action: 'Continue current operations and maintain quality standards'
            }
        ];
    }
}

export default DepartmentController; 