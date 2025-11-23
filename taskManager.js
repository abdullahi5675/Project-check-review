// Task Manager Component - Department Task & Workflow Management
class TaskManager {
    static currentDepartment = null;
    static tasks = [];
    
    static async render(containerId, department = 'network') {
        this.currentDepartment = department;
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = `
            <div class="task-manager">
                <div class="task-header">
                    <h3><i class="fas fa-tasks"></i> Task Management - ${this.getDepartmentName(department)}</h3>
                    <div class="task-controls">
                        <button class="btn btn-primary" onclick="TaskManager.showAssignTaskModal()">
                            <i class="fas fa-plus"></i> Assign Task
                        </button>
                        <select id="taskFilter" onchange="TaskManager.filterTasks()">
                            <option value="all">All Tasks</option>
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                </div>
                
                <div class="task-stats">
                    <div class="stat-item">
                        <div class="stat-number" id="totalTasks">0</div>
                        <div class="stat-label">Total Tasks</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number" id="pendingTasks">0</div>
                        <div class="stat-label">Pending</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number" id="inProgressTasks">0</div>
                        <div class="stat-label">In Progress</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number" id="completedTasks">0</div>
                        <div class="stat-label">Completed</div>
                    </div>
                </div>
                
                <div class="task-board">
                    <div class="task-column" data-status="pending">
                        <div class="column-header">
                            <h4><i class="fas fa-clock"></i> Pending</h4>
                            <span class="task-count" id="pendingCount">0</span>
                        </div>
                        <div class="task-list" id="pendingList">
                            <div class="loading">Loading tasks...</div>
                        </div>
                    </div>
                    
                    <div class="task-column" data-status="in_progress">
                        <div class="column-header">
                            <h4><i class="fas fa-cog fa-spin"></i> In Progress</h4>
                            <span class="task-count" id="inProgressCount">0</span>
                        </div>
                        <div class="task-list" id="inProgressList">
                            <div class="loading">Loading tasks...</div>
                        </div>
                    </div>
                    
                    <div class="task-column" data-status="completed">
                        <div class="column-header">
                            <h4><i class="fas fa-check-circle"></i> Completed</h4>
                            <span class="task-count" id="completedCount">0</span>
                        </div>
                        <div class="task-list" id="completedList">
                            <div class="loading">Loading tasks...</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        this.addTaskStyles();
        await this.loadTasks();
    }
    
    static async loadTasks() {
        try {
            // In real app, fetch from API
            this.tasks = this.getSampleTasks();
            this.updateStats();
            this.renderTasks();
        } catch (error) {
            console.error('Error loading tasks:', error);
        }
    }
    
    static getSampleTasks() {
        return [
            {
                id: 'task-001',
                title: 'Install Fiber Internet - ABC Corp',
                description: 'Install 100Mbps fiber internet connection at ABC Corporation office',
                status: 'pending',
                priority: 'high',
                assignedTo: 'John Engineer',
                serviceRequestId: 'SR-2024-0001',
                dueDate: '2024-02-15',
                createdAt: '2024-01-15',
                estimatedHours: 4
            },
            {
                id: 'task-002',
                title: 'Network Configuration - XYZ Ltd',
                description: 'Configure network equipment and test connectivity',
                status: 'in_progress',
                priority: 'medium',
                assignedTo: 'Sarah Tech',
                serviceRequestId: 'SR-2024-0002',
                dueDate: '2024-02-20',
                createdAt: '2024-01-18',
                estimatedHours: 6,
                progress: 60
            },
            {
                id: 'task-003',
                title: 'Maintenance Check - Tech Solutions',
                description: 'Routine maintenance and performance check',
                status: 'completed',
                priority: 'low',
                assignedTo: 'Mike Support',
                serviceRequestId: 'SR-2024-0003',
                dueDate: '2024-01-30',
                createdAt: '2024-01-10',
                completedAt: '2024-01-28',
                estimatedHours: 2,
                actualHours: 1.5
            }
        ];
    }
    
    static updateStats() {
        const total = this.tasks.length;
        const pending = this.tasks.filter(t => t.status === 'pending').length;
        const inProgress = this.tasks.filter(t => t.status === 'in_progress').length;
        const completed = this.tasks.filter(t => t.status === 'completed').length;
        
        document.getElementById('totalTasks').textContent = total;
        document.getElementById('pendingTasks').textContent = pending;
        document.getElementById('inProgressTasks').textContent = inProgress;
        document.getElementById('completedTasks').textContent = completed;
        
        document.getElementById('pendingCount').textContent = pending;
        document.getElementById('inProgressCount').textContent = inProgress;
        document.getElementById('completedCount').textContent = completed;
    }
    
    static renderTasks() {
        const statuses = ['pending', 'in_progress', 'completed'];
        
        statuses.forEach(status => {
            const tasks = this.tasks.filter(task => task.status === status);
            const listId = status === 'in_progress' ? 'inProgressList' : status + 'List';
            const container = document.getElementById(listId);
            
            if (tasks.length === 0) {
                container.innerHTML = '<div class="no-tasks">No tasks</div>';
                return;
            }
            
            let html = '';
            tasks.forEach(task => {
                html += this.renderTaskCard(task);
            });
            
            container.innerHTML = html;
        });
    }
    
    static renderTaskCard(task) {
        const priorityClass = `priority-${task.priority}`;
        const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'completed';
        
        return `
            <div class="task-card ${priorityClass} ${isOverdue ? 'overdue' : ''}" data-task-id="${task.id}">
                <div class="task-header">
                    <h5>${task.title}</h5>
                    <div class="task-priority">
                        <span class="priority-badge ${priorityClass}">${task.priority}</span>
                    </div>
                </div>
                
                <div class="task-content">
                    <p>${task.description}</p>
                    
                    <div class="task-meta">
                        <div class="meta-item">
                            <i class="fas fa-user"></i>
                            <span>${task.assignedTo}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-calendar"></i>
                            <span>${new Date(task.dueDate).toLocaleDateString()}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-ticket-alt"></i>
                            <span>${task.serviceRequestId}</span>
                        </div>
                    </div>
                    
                    ${task.status === 'in_progress' && task.progress ? `
                        <div class="task-progress">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${task.progress}%"></div>
                            </div>
                            <span class="progress-text">${task.progress}%</span>
                        </div>
                    ` : ''}
                </div>
                
                <div class="task-actions">
                    ${task.status === 'pending' ? `
                        <button class="btn-sm btn-primary" onclick="TaskManager.startTask('${task.id}')">
                            <i class="fas fa-play"></i> Start
                        </button>
                    ` : ''}
                    
                    ${task.status === 'in_progress' ? `
                        <button class="btn-sm btn-success" onclick="TaskManager.completeTask('${task.id}')">
                            <i class="fas fa-check"></i> Complete
                        </button>
                        <button class="btn-sm btn-warning" onclick="TaskManager.updateProgress('${task.id}')">
                            <i class="fas fa-edit"></i> Update
                        </button>
                    ` : ''}
                    
                    <button class="btn-sm btn-secondary" onclick="TaskManager.viewTask('${task.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                </div>
            </div>
        `;
    }
    
    static showAssignTaskModal() {
        alert('Assign Task - Demo Mode\nThis would open a form to assign new tasks to team members.');
    }
    
    static startTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.status = 'in_progress';
            task.progress = 0;
            this.updateStats();
            this.renderTasks();
            alert(`Task "${task.title}" has been started.`);
        }
    }
    
    static completeTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.status = 'completed';
            task.completedAt = new Date().toISOString();
            task.progress = 100;
            this.updateStats();
            this.renderTasks();
            alert(`Task "${task.title}" has been completed!`);
        }
    }
    
    static updateProgress(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            const newProgress = prompt(`Update progress for "${task.title}"\nCurrent: ${task.progress || 0}%\nEnter new progress (0-100):`, task.progress || 0);
            if (newProgress !== null && !isNaN(newProgress)) {
                task.progress = Math.max(0, Math.min(100, parseInt(newProgress)));
                this.renderTasks();
            }
        }
    }
    
    static viewTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            alert(`Task Details:\n\nTitle: ${task.title}\nDescription: ${task.description}\nAssigned to: ${task.assignedTo}\nStatus: ${task.status}\nPriority: ${task.priority}\nDue Date: ${task.dueDate}`);
        }
    }
    
    static filterTasks() {
        const filter = document.getElementById('taskFilter').value;
        const taskCards = document.querySelectorAll('.task-card');
        
        taskCards.forEach(card => {
            const taskId = card.dataset.taskId;
            const task = this.tasks.find(t => t.id === taskId);
            
            if (filter === 'all' || task.status === filter) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }
    
    static getDepartmentName(department) {
        const names = {
            'network': 'Network Department',
            'support': 'Support Department',
            'billing': 'Billing Department',
            'technical': 'Technical Department',
            'management': 'Management'
        };
        return names[department] || department;
    }
    
    static addTaskStyles() {
        if (!document.getElementById('task-manager-styles')) {
            const style = document.createElement('style');
            style.id = 'task-manager-styles';
            style.textContent = `
                .task-manager { background: white; border-radius: 10px; padding: 1.5rem; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                .task-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
                .task-controls { display: flex; gap: 1rem; align-items: center; }
                .task-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 2rem; }
                .stat-item { text-align: center; padding: 1rem; background: #f8f9fa; border-radius: 8px; }
                .stat-number { font-size: 2rem; font-weight: bold; color: #2c3e50; }
                .stat-label { color: #7f8c8d; font-size: 0.9rem; }
                .task-board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
                .task-column { background: #f8f9fa; border-radius: 8px; padding: 1rem; }
                .column-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 2px solid #ecf0f1; }
                .column-header h4 { margin: 0; color: #2c3e50; }
                .task-count { background: #3498db; color: white; padding: 0.25rem 0.5rem; border-radius: 12px; font-size: 0.8rem; }
                .task-card { background: white; border-radius: 8px; padding: 1rem; margin-bottom: 1rem; box-shadow: 0 2px 5px rgba(0,0,0,0.1); border-left: 4px solid #ecf0f1; }
                .task-card.priority-high { border-left-color: #e74c3c; }
                .task-card.priority-medium { border-left-color: #f39c12; }
                .task-card.priority-low { border-left-color: #27ae60; }
                .task-card.overdue { background: #fdf2f2; }
                .task-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem; }
                .task-header h5 { margin: 0; color: #2c3e50; font-size: 0.9rem; }
                .priority-badge { padding: 0.25rem 0.5rem; border-radius: 12px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase; }
                .priority-badge.priority-high { background: #fadbd8; color: #e74c3c; }
                .priority-badge.priority-medium { background: #fef9e7; color: #f39c12; }
                .priority-badge.priority-low { background: #d5f4e6; color: #27ae60; }
                .task-content p { margin: 0.5rem 0; color: #7f8c8d; font-size: 0.8rem; }
                .task-meta { display: flex; flex-direction: column; gap: 0.25rem; margin: 0.5rem 0; }
                .meta-item { display: flex; align-items: center; gap: 0.5rem; font-size: 0.7rem; color: #95a5a6; }
                .task-progress { margin: 0.5rem 0; }
                .progress-bar { height: 6px; background: #ecf0f1; border-radius: 3px; overflow: hidden; }
                .progress-fill { height: 100%; background: #3498db; transition: width 0.3s ease; }
                .progress-text { font-size: 0.7rem; color: #7f8c8d; }
                .task-actions { display: flex; gap: 0.5rem; margin-top: 1rem; }
                .btn-sm { padding: 0.25rem 0.5rem; border: none; border-radius: 4px; cursor: pointer; font-size: 0.7rem; }
                .btn-primary { background: #3498db; color: white; }
                .btn-success { background: #27ae60; color: white; }
                .btn-warning { background: #f39c12; color: white; }
                .btn-secondary { background: #95a5a6; color: white; }
                .no-tasks { text-align: center; color: #bdc3c7; padding: 2rem; }
                @media (max-width: 768px) {
                    .task-board { grid-template-columns: 1fr; }
                    .task-stats { grid-template-columns: repeat(2, 1fr); }
                }
            `;
            document.head.appendChild(style);
        }
    }
}
