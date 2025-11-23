// Usage Chart Component - Bandwidth & Service Usage Visualization
class UsageChart {
    static async render(containerId, customerId = null) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = `
            <div class="usage-chart-container">
                <div class="chart-header">
                    <h3><i class="fas fa-chart-area"></i> Usage Analytics</h3>
                    <div class="chart-controls">
                        <select id="chartPeriod" onchange="UsageChart.updatePeriod()">
                            <option value="7">Last 7 days</option>
                            <option value="30" selected>Last 30 days</option>
                            <option value="90">Last 90 days</option>
                        </select>
                    </div>
                </div>
                
                <div class="usage-stats">
                    <div class="usage-stat">
                        <div class="stat-icon bandwidth"><i class="fas fa-wifi"></i></div>
                        <div class="stat-info">
                            <h4 id="totalUsage">0 GB</h4>
                            <p>Total Usage</p>
                        </div>
                    </div>
                    <div class="usage-stat">
                        <div class="stat-icon peak"><i class="fas fa-arrow-up"></i></div>
                        <div class="stat-info">
                            <h4 id="peakUsage">0 GB</h4>
                            <p>Peak Day</p>
                        </div>
                    </div>
                    <div class="usage-stat">
                        <div class="stat-icon avg"><i class="fas fa-chart-line"></i></div>
                        <div class="stat-info">
                            <h4 id="avgUsage">0 GB</h4>
                            <p>Daily Average</p>
                        </div>
                    </div>
                </div>
                
                <div class="chart-wrapper">
                    <canvas id="usageChart" width="400" height="200"></canvas>
                </div>
                
                <div class="usage-breakdown">
                    <h4>Service Breakdown</h4>
                    <div class="breakdown-list" id="serviceBreakdown">
                        <div class="loading">Loading service breakdown...</div>
                    </div>
                </div>
            </div>
        `;
        
        this.addChartStyles();
        await this.loadUsageData(customerId);
    }
    
    static getSampleUsageData() {
        return {
            daily: [
                { date: '2024-01-01', usage: 45.2 },
                { date: '2024-01-02', usage: 52.1 },
                { date: '2024-01-03', usage: 38.7 },
                { date: '2024-01-04', usage: 61.3 },
                { date: '2024-01-05', usage: 48.9 }
            ],
            services: [
                { name: 'Internet Browsing', usage: 285.4, percentage: 45 },
                { name: 'Video Streaming', usage: 190.3, percentage: 30 },
                { name: 'File Downloads', usage: 95.1, percentage: 15 },
                { name: 'Email & Communication', usage: 63.4, percentage: 10 }
            ]
        };
    }
    
    static async loadUsageData(customerId = null) {
        const usageData = this.getSampleUsageData();
        this.updateStats(usageData);
        this.createChart(usageData.daily);
        this.updateServiceBreakdown(usageData.services);
    }
    
    static updateStats(data) {
        const totalUsage = data.daily.reduce((sum, day) => sum + day.usage, 0);
        const peakUsage = Math.max(...data.daily.map(day => day.usage));
        const avgUsage = totalUsage / data.daily.length;
        
        document.getElementById('totalUsage').textContent = totalUsage.toFixed(1) + ' GB';
        document.getElementById('peakUsage').textContent = peakUsage.toFixed(1) + ' GB';
        document.getElementById('avgUsage').textContent = avgUsage.toFixed(1) + ' GB';
    }
    
    static createChart(dailyData) {
        const ctx = document.getElementById('usageChart').getContext('2d');
        
        if (this.chartInstance) {
            this.chartInstance.destroy();
        }
        
        this.chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: dailyData.map(day => new Date(day.date).toLocaleDateString()),
                datasets: [{
                    label: 'Daily Usage (GB)',
                    data: dailyData.map(day => day.usage),
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }
    
    static updateServiceBreakdown(services) {
        const container = document.getElementById('serviceBreakdown');
        
        let html = '';
        services.forEach(service => {
            html += `
                <div class="breakdown-item">
                    <div class="service-info">
                        <div class="service-name">${service.name}</div>
                        <div class="service-usage">${service.usage.toFixed(1)} GB</div>
                    </div>
                    <div class="usage-bar">
                        <div class="usage-fill" style="width: ${service.percentage}%"></div>
                    </div>
                    <div class="usage-percentage">${service.percentage}%</div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }
    
    static addChartStyles() {
        if (!document.getElementById('usage-chart-styles')) {
            const style = document.createElement('style');
            style.id = 'usage-chart-styles';
            style.textContent = `
                .usage-chart-container { background: white; border-radius: 10px; padding: 1.5rem; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                .chart-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
                .usage-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
                .usage-stat { display: flex; align-items: center; gap: 1rem; padding: 1rem; background: #f8f9fa; border-radius: 8px; }
                .stat-icon { width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; }
                .stat-icon.bandwidth { background: #3498db; }
                .stat-icon.peak { background: #e74c3c; }
                .stat-icon.avg { background: #27ae60; }
                .breakdown-item { display: grid; grid-template-columns: 2fr 3fr auto; align-items: center; gap: 1rem; padding: 0.75rem 0; border-bottom: 1px solid #ecf0f1; }
                .usage-bar { height: 8px; background: #ecf0f1; border-radius: 4px; overflow: hidden; }
                .usage-fill { height: 100%; background: #3498db; border-radius: 4px; }
            `;
            document.head.appendChild(style);
        }
    }
}

UsageChart.chartInstance = null;
