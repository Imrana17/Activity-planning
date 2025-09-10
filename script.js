// script.js

// DOM Elements
const projectCreationSection = document.getElementById('project-creation');
const activitySection = document.getElementById('activity-section');
const projectForm = document.getElementById('project-form');
const activityForm = document.getElementById('activity-form');
const activitiesContainer = document.getElementById('activities-container');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const currentProjectName = document.getElementById('current-project-name');
const projectDates = document.getElementById('project-dates');
const changeProjectBtn = document.getElementById('change-project');

// State
let currentProject = null;
let activities = [];

// Load saved data from localStorage
window.addEventListener('DOMContentLoaded', () => {
    const savedProject = localStorage.getItem('currentProject');
    const savedActivities = localStorage.getItem('activities');

    if (savedProject && savedActivities) {
        currentProject = JSON.parse(savedProject);
        activities = JSON.parse(savedActivities);
        showActivitySection();
        renderActivities();
    } else {
        // Set default dates
        document.getElementById('start-date').valueAsDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 30);
        document.getElementById('end-date').valueAsDate = endDate;
    }
});

// Event Listeners
projectForm.addEventListener('submit', handleProjectCreate);
activityForm.addEventListener('submit', handleActivityAdd);
changeProjectBtn.addEventListener('click', handleChangeProject);

// Create a new project
function handleProjectCreate(e) {
    e.preventDefault();

    const projectName = document.getElementById('project-name').value;
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;

    currentProject = { name: projectName, startDate, endDate };
    activities = [];

    saveToLocalStorage();
    showActivitySection();
    renderActivities();
}

// Add new activity
function handleActivityAdd(e) {
    e.preventDefault();

    const name = document.getElementById('activity-name').value;
    const duration = document.getElementById('activity-duration').value;
    const priority = document.getElementById('activity-priority').value;

    const activity = {
        id: Date.now(),
        name,
        duration: parseInt(duration),
        priority,
        completed: false
    };

    activities.push(activity);
    saveToLocalStorage();
    renderActivities();

    activityForm.reset();
    document.getElementById('activity-priority').value = 'Medium';
}

// Change project
function handleChangeProject() {
    currentProject = null;
    activities = [];
    localStorage.clear();

    projectCreationSection.classList.remove('hidden');
    activitySection.classList.add('hidden');
    projectForm.reset();

    // Reset dates
    document.getElementById('start-date').valueAsDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);
    document.getElementById('end-date').valueAsDate = endDate;
}

// Mark activity complete/incomplete
function toggleActivityComplete(id) {
    const activity = activities.find(a => a.id === id);
    if (activity) {
        activity.completed = !activity.completed;
        saveToLocalStorage();
        renderActivities();
    }
}

// Delete an activity
function deleteActivity(id) {
    activities = activities.filter(a => a.id !== id);
    saveToLocalStorage();
    renderActivities();
}

// Render all activities and update progress
function renderActivities() {
    const completedCount = activities.filter(a => a.completed).length;
    const totalCount = activities.length;
    const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

    progressBar.style.width = `${progressPercentage}%`;
    progressText.textContent = `${completedCount} of ${totalCount} completed`;

    activitiesContainer.innerHTML = '';

    if (activities.length === 0) {
        activitiesContainer.innerHTML = `
            <div class="text-center py-6 text-gray-500">
                No activities added yet. Start by adding your first activity!
            </div>`;
        return;
    }

    activities.forEach(activity => {
        const activityElement = document.createElement('div');
        activityElement.className = `flex items-center justify-between p-3 border rounded-lg activity-item ${
            activity.completed ? 'bg-green-50 border-green-200 completed' : 'bg-white border-gray-200'
        }`;

        activityElement.innerHTML = `
            <div class="flex items-center">
                <button onclick="toggleActivityComplete(${activity.id})"
                    class="w-6 h-6 rounded-full border mr-3 flex items-center justify-center ${
                        activity.completed ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300'
                    }">
                    ${activity.completed ? '<i class="fas fa-check text-xs"></i>' : ''}
                </button>
                <div>
                    <div class="font-medium ${activity.completed ? 'line-through text-gray-500' : ''}">
                        ${activity.name}
                    </div>
                    <div class="text-sm text-gray-500">
                        ${activity.duration} hours • 
                        <span class="ml-1 ${
                            activity.priority === 'High' ? 'text-red-500' :
                            activity.priority === 'Medium' ? 'text-yellow-500' : 'text-green-500'
                        }">${activity.priority} priority</span>
                    </div>
                </div>
            </div>
            <button onclick="deleteActivity(${activity.id})" class="text-gray-400 hover:text-red-500">
                <i class="fas fa-trash"></i>
            </button>`;

        activitiesContainer.appendChild(activityElement);
    });
}

// Format date nicely
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Show activity section with project info
function showActivitySection() {
    projectCreationSection.classList.add('hidden');
    activitySection.classList.remove('hidden');
    currentProjectName.textContent = currentProject.name;
    projectDates.textContent = `${formatDate(currentProject.startDate)} - ${formatDate(currentProject.endDate)}`;
}

// Save data to localStorage
function saveToLocalStorage() {
    localStorage.setItem('currentProject', JSON.stringify(currentProject));
    localStorage.setItem('activities', JSON.stringify(activities));
}

// Make functions available globally
window.toggleActivityComplete = toggleActivityComplete;
window.deleteActivity = deleteActivity;
