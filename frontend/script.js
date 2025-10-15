const BACKEND_URL = "http://127.0.0.1:5000/generate_plan";

// ===== Enhanced Blob Movement =====
const blobs = document.querySelectorAll('.blob');
let mouseX = 0;
let mouseY = 0;
let currentX = 0;
let currentY = 0;

document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

function animateBlobs() {
    currentX += (mouseX - currentX) * 0.05;
    currentY += (mouseY - currentY) * 0.05;

    blobs.forEach((blob, index) => {
        const speed = (index + 1) * 0.03;
        const x = (currentX * speed) - blob.offsetWidth / 2;
        const y = (currentY * speed) - blob.offsetHeight / 2;
        
        blob.style.transform = `translate(${x}px, ${y}px)`;
    });

    requestAnimationFrame(animateBlobs);
}

animateBlobs();

// ===== Input Validation =====
function validateInputs(goal, startDate, horizonDays) {
    const errors = [];

    if (!goal || goal.trim().length < 3) {
        errors.push("Goal must be at least 3 characters long");
    }

    if (!startDate) {
        errors.push("Please select a start date");
    } else {
        const selectedDate = new Date(startDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
            errors.push("Start date cannot be in the past");
        }
    }

    if (!horizonDays || horizonDays < 1) {
        errors.push("Duration must be at least 1 day");
    } else if (horizonDays > 365) {
        errors.push("Duration cannot exceed 365 days");
    }

    return errors;
}

// ===== Show Status =====
function showStatus(statusEl, message, type = 'info') {
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️',
        loading: '⏳'
    };
    
    const colors = {
        success: '#6efff5',
        error: '#ff6ec7',
        warning: '#ffb347',
        info: '#4facfe',
        loading: '#00f2fe'
    };

    statusEl.innerHTML = `
        <div style="
            padding: 15px 20px; 
            border-radius: 12px; 
            background: rgba(255, 255, 255, 0.1);
            border-left: 4px solid ${colors[type]};
            animation: slideIn 0.5s ease-out;
            margin-top: 20px;
        ">
            <span style="font-size: 1.2em; margin-right: 10px;">${icons[type]}</span>
            <span>${message}</span>
        </div>
    `;
}

// ===== Generate Plan =====
async function generatePlan() {
    const goal = document.getElementById("goal").value;
    const startDate = document.getElementById("startDate").value;
    const horizonDays = document.getElementById("horizon").value;

    const statusEl = document.getElementById("status");
    const tasksGrid = document.getElementById("tasksGrid");
    const timelineChart = document.getElementById("timelineChart");

    tasksGrid.innerHTML = "";
    timelineChart.innerHTML = "";

    // Validate
    const errors = validateInputs(goal, startDate, horizonDays);
    if (errors.length > 0) {
        showStatus(statusEl, errors.join(', '), 'error');
        return;
    }

    showStatus(statusEl, 'Generating your personalized plan...', 'loading');

    const generateBtn = document.querySelector('button');
    generateBtn.disabled = true;

    try {
        const response = await fetch(BACKEND_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                goal, 
                start_date: startDate, 
                horizon_days: parseInt(horizonDays) 
            })
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();
        
        // Debug: Log the response
        console.log('API Response:', data);

        if (data.error) {
            showStatus(statusEl, data.error, 'error');
            return;
        }

        const tasks = data.tasks || [];
        const resources = data.resources || [];
        
        // Debug: Log tasks to check resource field
        console.log('Tasks with resources:', tasks.map(t => ({ title: t.title, resource: t.resource })));

        if (tasks.length === 0) {
            showStatus(statusEl, 'No tasks generated. Try a different goal.', 'warning');
            return;
        }

        showStatus(statusEl, `Successfully generated ${tasks.length} tasks!`, 'success');

        // Display Tasks
        displayTasks(tasks, tasksGrid);

        // Display Task Resources (resources from each task)
        displayTaskResources(tasks, tasksGrid);

        // Display General Resources (if backend provides separate resources array)
        if (resources.length > 0) {
            displayResources(resources, tasksGrid);
        }

        // Timeline
        createTimeline(tasks, startDate, timelineChart);

        setTimeout(() => {
            tasksGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 500);

    } catch (error) {
        showStatus(statusEl, `Network error: ${error.message}`, 'error');
    } finally {
        generateBtn.disabled = false;
    }
}

// ===== Display Tasks =====
function displayTasks(tasks, container) {
    const section = document.createElement('div');
    section.innerHTML = '<h2 style="margin-bottom: 20px; color: #4facfe; font-size: 2em;">📋 Your Action Plan</h2>';
    
    const grid = document.createElement('div');
    grid.className = 'task-grid';

    tasks.forEach((task, index) => {
        const card = document.createElement("div");
        card.className = "task-card";
        
        // Create the card content
        const titleEl = document.createElement('h3');
        titleEl.style.cssText = 'margin-bottom: 10px; color: #4facfe; font-size: 1.3em;';
        titleEl.textContent = `${index + 1}. ${task.title}`;
        
        const descEl = document.createElement('p');
        descEl.style.cssText = 'color: #b8c5d6; margin: 15px 0; line-height: 1.6;';
        descEl.textContent = task.description;
        
        const deadlineEl = document.createElement('div');
        deadlineEl.style.cssText = 'display: flex; align-items: center; gap: 8px; margin-top: 15px;';
        deadlineEl.innerHTML = `
            <span style="color: #00f2fe;">📅</span>
            <span style="color: #b8c5d6;"><b>Deadline:</b> ${formatDate(task.deadline)}</span>
        `;
        
        card.appendChild(titleEl);
        card.appendChild(descEl);
        card.appendChild(deadlineEl);
        
        // Add resource link if available
        if (task.resource && task.resource.trim() !== '') {
            console.log('Adding resource link:', task.resource);
            
            const resourceDiv = document.createElement('div');
            resourceDiv.style.cssText = 'margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.1);';
            
            const resourceLink = document.createElement('a');
            // Ensure URL has proper protocol
            let resourceUrl = task.resource.trim();
            if (!resourceUrl.startsWith('http://') && !resourceUrl.startsWith('https://')) {
                resourceUrl = 'https://' + resourceUrl;
            }
            
            console.log('Final URL:', resourceUrl);
            
            resourceLink.href = resourceUrl;
            resourceLink.target = '_blank';
            resourceLink.rel = 'noopener noreferrer';
            resourceLink.style.cssText = `
                color: #6efff5; 
                text-decoration: none;
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 8px 16px;
                background: rgba(110, 255, 245, 0.1);
                border-radius: 8px;
                border: 1px solid rgba(110, 255, 245, 0.3);
                transition: all 0.3s ease;
                font-size: 0.95em;
                cursor: pointer;
            `;
            resourceLink.innerHTML = '🔗 View Resource';
            
            // Test click handler
            resourceLink.onclick = function(e) {
                console.log('Link clicked! Opening:', this.href);
                // Let the default behavior happen
                return true;
            };
            
            resourceLink.addEventListener('mouseenter', function() {
                this.style.background = 'rgba(110, 255, 245, 0.2)';
                this.style.transform = 'translateX(5px)';
            });
            
            resourceLink.addEventListener('mouseleave', function() {
                this.style.background = 'rgba(110, 255, 245, 0.1)';
                this.style.transform = 'translateX(0)';
            });
            
            resourceDiv.appendChild(resourceLink);
            card.appendChild(resourceDiv);
        }
        
        grid.appendChild(card);
        setTimeout(() => card.classList.add("show"), index * 100);
    });

    section.appendChild(grid);
    container.appendChild(section);
}

// ===== Display Resources =====
function displayResources(resources, container) {
    const section = document.createElement("div");
    section.style.marginTop = "40px";
    section.innerHTML = '<h2 style="margin-bottom: 20px; color: #00f2fe; font-size: 1.8em;">📚 Suggested Resources</h2>';

    resources.forEach((resource, index) => {
        const item = document.createElement('li');
        item.style.cssText = `
            background: rgba(255, 255, 255, 0.08);
            padding: 15px 20px;
            margin: 10px 0;
            border-radius: 12px;
            border-left: 3px solid #6efff5;
            transition: all 0.3s ease;
        `;
        item.innerHTML = `
            <a href="${resource}" target="_blank" style="
                color: #4facfe; 
                text-decoration: none;
                display: flex;
                align-items: center;
                gap: 10px;
            ">
                🔗 ${resource}
            </a>
        `;
        item.onmouseenter = () => {
            item.style.background = 'rgba(255, 255, 255, 0.12)';
            item.style.transform = 'translateX(10px)';
        };
        item.onmouseleave = () => {
            item.style.background = 'rgba(255, 255, 255, 0.08)';
            item.style.transform = 'translateX(0)';
        };
        list.appendChild(item);
    });

    section.appendChild(list);
    container.appendChild(section);
}

// ===== Display Task Resources =====
function displayTaskResources(tasks, container) {
    const resourcesSection = document.createElement("div");
    resourcesSection.style.marginTop = "40px";
    resourcesSection.innerHTML = '<h2 style="margin-bottom: 20px; color: #00f2fe; font-size: 1.8em;">📚 Recommended Resources</h2>';
    
    tasks.forEach((task, index) => {
        if (task.resource && task.resource.trim() !== '') {
            const res = document.createElement("div");
            res.style.cssText = `
                background: rgba(255, 255, 255, 0.08);
                backdrop-filter: blur(20px);
                border-radius: 14px;
                padding: 20px;
                margin-top: 20px;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
                border: 1px solid rgba(255, 255, 255, 0.1);
                transition: all 0.3s ease;
                animation-delay: ${index * 0.1}s;
            `;
            
            const titleEl = document.createElement('h4');
            titleEl.style.cssText = 'margin-bottom: 8px; color: #00f2fe;';
            titleEl.textContent = task.title;
            
            const descEl = document.createElement('p');
            descEl.style.cssText = 'color: #b8c5d6; font-size: 0.95em; margin-bottom: 10px;';
            descEl.innerHTML = '💡 Suggested learning materials: ';
            
            const link = document.createElement('a');
            let resourceUrl = task.resource.trim();
            if (!resourceUrl.startsWith('http://') && !resourceUrl.startsWith('https://')) {
                resourceUrl = 'https://' + resourceUrl;
            }
            link.href = resourceUrl;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.style.cssText = 'color: #4facfe; text-decoration: underline; cursor: pointer;';
            link.textContent = 'Click here';
            
            descEl.appendChild(link);
            res.appendChild(titleEl);
            res.appendChild(descEl);
            
            res.onmouseenter = function() {
                this.style.transform = 'translateX(10px)';
                this.style.background = 'rgba(255, 255, 255, 0.12)';
                this.style.boxShadow = '0 6px 30px rgba(79, 172, 254, 0.3)';
            };
            
            res.onmouseleave = function() {
                this.style.transform = 'translateX(0)';
                this.style.background = 'rgba(255, 255, 255, 0.08)';
                this.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.2)';
            };
            
            resourcesSection.appendChild(res);
        }
    });
    
    // Only append if there are resources
    if (resourcesSection.children.length > 1) {
        container.appendChild(resourcesSection);
    }
}

// ===== Create Timeline =====
function createTimeline(tasks, startDate, container) {
    const colors = ['#4facfe', '#00f2fe', '#ff6ec7', '#6efff5', '#b794f4'];
    
    // Calculate proper height based on number of tasks
    const chartHeight = Math.max(400, tasks.length * 60 + 150);
    
    const chartData = tasks.map((task, index) => {
        const taskStart = new Date(startDate);
        const taskEnd = new Date(task.deadline);
        
        return {
            x: [taskStart, taskEnd],
            y: [task.title, task.title],
            mode: "lines",
            line: { 
                width: 20, 
                color: colors[index % colors.length] 
            },
            name: task.title,
            hoverinfo: "text",
            text: `<b>${task.title}</b><br>${task.description}<br>📅 ${formatDate(task.deadline)}`
        };
    });

    const layout = {
        title: {
            text: "📅 Project Timeline",
            font: { color: '#4facfe', size: 24 }
        },
        showlegend: false,
        xaxis: { 
            title: "Date", 
            type: "date",
            gridcolor: 'rgba(255, 255, 255, 0.1)',
            color: '#b8c5d6',
            tickfont: { size: 12 }
        },
        yaxis: { 
            title: "Tasks", 
            automargin: true,
            gridcolor: 'rgba(255, 255, 255, 0.1)',
            color: '#b8c5d6',
            tickfont: { size: 11 },
            tickmode: 'linear'
        },
        height: chartHeight,
        margin: { l: 200, r: 50, t: 100, b: 80 },
        paper_bgcolor: 'rgba(0, 0, 0, 0)',
        plot_bgcolor: 'rgba(255, 255, 255, 0.05)',
        hovermode: 'closest',
        autosize: true
    };

    const config = {
        responsive: true,
        displayModeBar: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['lasso2d', 'select2d']
    };

    Plotly.newPlot(container, chartData, layout, config);
}

// ===== Utility =====
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').value = today;
});