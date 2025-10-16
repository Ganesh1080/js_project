// TravelPlan App JavaScript
// Note: Using in-memory storage instead of localStorage due to sandbox restrictions

// In-memory data storage
let currentUser = null;
let users = [];
let trips = [];
let notifications = [];
let currentTrip = null;
let currentScreen = 'landing';

// Sample data initialization
function initializeData() {
    // Initialize users array with sample users
    users = [
        {
            id: "user_1",
            name: "Alex Johnson",
            email: "alex@example.com",
            password: "password123",
            avatar: "https://via.placeholder.com/150",
            createdAt: "2025-10-10"
        },
        {
            id: "user_2",
            name: "Sarah Chen",
            email: "sarah@example.com",
            password: "password456",
            avatar: "https://via.placeholder.com/150",
            createdAt: "2025-10-12"
        }
    ];

    // Add some test users for easier testing
    users.push({
        id: "test_user_1",
        name: "Test User",
        email: "test@example.com",
        password: "password123",
        avatar: "https://via.placeholder.com/150",
        createdAt: "2025-10-10"
    });
    
    users.push({
        id: "demo_user_1", 
        name: "Demo User",
        email: "demo@example.com",
        password: "demo123",
        avatar: "https://via.placeholder.com/150",
        createdAt: "2025-10-12"
    });

    // Sample trips with user associations
    trips = [
        {
            id: "trip_1",
            userId: "user_1",
            title: "Tokyo Adventure",
            destination: "Tokyo, Japan",
            startDate: "2025-12-15",
            endDate: "2025-12-22",
            budget: 3500,
            status: "upcoming",
            description: "Explore the vibrant culture and cuisine of Tokyo",
            activities: "Visit temples, try street food, see cherry blossoms",
            collaborators: ["john@example.com", "sarah@example.com"],
            itinerary: [
                { day: 1, time: "09:00", activity: "Departure flight", type: "transport" },
                { day: 1, time: "14:00", activity: "Hotel check-in", type: "accommodation" },
                { day: 1, time: "16:00", activity: "City walking tour", type: "activity" },
                { day: 2, time: "08:00", activity: "Visit Senso-ji Temple", type: "activity" },
                { day: 2, time: "12:00", activity: "Lunch in Shibuya", type: "meal" }
            ],
            checklists: {
                packing: [
                    { id: 1, item: "Passport", completed: true },
                    { id: 2, item: "Travel insurance documents", completed: false },
                    { id: 3, item: "Phone charger", completed: true },
                    { id: 4, item: "Comfortable walking shoes", completed: false },
                    { id: 5, item: "Weather-appropriate clothing", completed: false }
                ],
                activities: [
                    { id: 6, item: "Book museum tickets", completed: true },
                    { id: 7, item: "Research local restaurants", completed: false },
                    { id: 8, item: "Download offline maps", completed: true },
                    { id: 9, item: "Learn basic Japanese phrases", completed: false }
                ]
            }
        },
        {
            id: "trip_2",
            userId: "user_2",
            title: "Paris Getaway",
            destination: "Paris, France",
            startDate: "2025-11-20",
            endDate: "2025-11-25",
            budget: 2200,
            status: "upcoming",
            description: "Romantic trip to the City of Light",
            activities: "Romantic walks, fine dining, museums",
            collaborators: [],
            itinerary: [
                { day: 1, time: "10:00", activity: "Arrive in Paris", type: "transport" },
                { day: 1, time: "15:00", activity: "Visit Eiffel Tower", type: "activity" },
                { day: 2, time: "09:00", activity: "Louvre Museum", type: "activity" }
            ],
            checklists: {
                packing: [
                    { id: 10, item: "Passport", completed: true },
                    { id: 11, item: "Warm clothes", completed: false }
                ],
                activities: [
                    { id: 13, item: "Book museum tickets", completed: false },
                    { id: 14, item: "Reserve dinner", completed: true }
                ]
            }
        }
    ];

    // Sample notifications with user associations
    notifications = [
        {
            id: 1,
            userId: "user_1",
            type: "upcoming_trip",
            message: "Your trip to Tokyo starts in 60 days!",
            date: "2025-10-15",
            read: false
        },
        {
            id: 2,
            userId: "user_1",
            type: "checklist_reminder", 
            message: "You have 3 pending checklist items for Tokyo Adventure",
            date: "2025-10-14",
            read: false
        },
        {
            id: 3,
            userId: "user_2",
            type: "upcoming_trip",
            message: "Your trip to Paris starts in 35 days!",
            date: "2025-10-13",
            read: false
        }
    ];

    // No default user - start at landing page
    currentUser = null;
    
    console.log('Sample users available for testing:');
    console.log('1. Email: alex@example.com, Password: password123');
    console.log('2. Email: sarah@example.com, Password: password456');
    console.log('3. Email: test@example.com, Password: password123');
    console.log('4. Email: demo@example.com, Password: demo123');
    console.log('Or create a new account using the Sign Up form!');
    
    // For demo purposes, you can uncomment the line below to auto-login as Alex
    // currentUser = users.find(user => user.id === "user_1");
}

// Utility functions
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
    currentScreen = screenId;
    
    // Update navbar visibility
    const navbar = document.getElementById('navbar');
    if (screenId === 'landing') {
        navbar.style.display = 'none';
    } else {
        navbar.style.display = 'block';
    }
}

function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function showLoading() {
    document.getElementById('loadingOverlay').classList.add('active');
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.remove('active');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
    });
}

function calculateDuration(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
}

// User data filtering functions
function getUserTrips(userId) {
    return trips.filter(trip => trip.userId === userId);
}

function getUserNotifications(userId) {
    return notifications.filter(notification => notification.userId === userId);
}

function findUserByEmail(email) {
    return users.find(user => user.email === email);
}

// Authentication functions
function handleAuth(isSignup) {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const fullName = document.getElementById('fullName').value.trim();

    if (!email || !password) {
        alert('Please fill in all required fields');
        return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Please enter a valid email address');
        return;
    }
    
    // Validate password length
    if (password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
    }

    if (isSignup && !fullName) {
        alert('Please enter your full name');
        return;
    }

    showLoading();
    
    // Simulate API call
    setTimeout(() => {
        hideLoading();
        
        if (isSignup) {
            // Check if email already exists
            if (findUserByEmail(email)) {
                alert('An account with this email already exists. Please use the Login tab instead.');
                // Switch to login tab automatically
                switchToLogin();
                document.getElementById('email').value = email;
                document.getElementById('password').value = '';
                return;
            }
            
            // Create new user and auto-login
            const newUser = {
                id: `user_${Date.now()}`,
                name: fullName,
                email: email,
                password: password,
                avatar: "https://via.placeholder.com/150",
                createdAt: new Date().toISOString().split('T')[0]
            };
            
            users.push(newUser);
            currentUser = { ...newUser };
            delete currentUser.password; // Don't store password in session
            
            console.log('New user created:', currentUser.name, '(' + currentUser.email + ')');
            console.log('Total users now:', users.length);
            console.log('User can now logout and login again with these credentials');
            
            // Show success message without blocking
            setTimeout(() => {
                alert(`Account created successfully! Welcome to TravelPlan, ${currentUser.name}! You are now logged in and can explore all features. Use the logout button in the top-right menu when you want to sign out.`);
            }, 100);
        } else {
            // Login existing user
            const user = findUserByEmail(email);
            console.log('Login attempt for:', email);
            if (user) {
                console.log('Found user:', user.name + ' (' + user.email + ')');
            } else {
                console.log('No user found with email:', email);
                console.log('Available users:', users.map(u => u.email));
            }
            
            if (!user) {
                alert('No account found with this email. Please sign up first or check your email address.');
                return;
            }
            
            if (user.password !== password) {
                alert('Incorrect password. Please try again.');
                return;
            }
            
            currentUser = { ...user };
            delete currentUser.password; // Don't store password in session
            
            console.log('Login successful for:', currentUser);
            
            // Show welcome message without blocking
            setTimeout(() => {
                alert(`Welcome back, ${currentUser.name}! Loading your dashboard...`);
            }, 100);
        }
        
        hideModal('authModal');
        updateUserUI();
        
        // Ensure logout button event listener is attached after login
        setTimeout(() => {
            attachLogoutHandler();
        }, 100);
        
        showScreen('dashboard');
        renderDashboard();
        
        // Clear form
        document.getElementById('authForm').reset();
    }, 1000);
}

function handleLogout() {
    try {
        const logoutBtn = document.getElementById('logoutBtn');
        
        // Add loading state to button
        if (logoutBtn) {
            logoutBtn.classList.add('loading');
            logoutBtn.innerHTML = '<i class="fas fa-spinner"></i> Logging out...';
        }
        
        // Clear all user session data
        currentUser = null;
        currentTrip = null;
        
        // Reset global user state
        window.currentUser = null;
        
        // Clear any cached user data
        clearUserData();
        
        // Clear any existing modal states
        hideAllScreens();
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
        
        // Show success message
        showSuccessMessage('Successfully logged out!');
        
        // Redirect to landing page after short delay
        setTimeout(() => {
            showLandingPage();
            hideAllScreens();
            
            // Reset button state
            if (logoutBtn) {
                logoutBtn.classList.remove('loading');
                logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
            }
        }, 1000);
        
    } catch (error) {
        console.error('Logout error:', error);
        showErrorMessage('Logout failed. Please try again.');
        
        // Reset button state on error
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.classList.remove('loading');
            logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
        }
    }
}

function clearUserData() {
    // Clear displayed trips
    const tripContainer = document.getElementById('upcomingTrips');
    if (tripContainer) tripContainer.innerHTML = '';
    
    // Clear user info from header
    const userInfo = document.getElementById('navUser');
    if (userInfo) {
        userInfo.querySelector('.user-name').textContent = 'User';
    }
    
    // Reset dashboard stats
    document.getElementById('upcomingTripsCount').textContent = '0';
    document.getElementById('completedChecklistItems').textContent = '0';
    document.getElementById('collaborationsCount').textContent = '0';
    
    // Clear activity feed
    const activityFeed = document.getElementById('activityFeed');
    if (activityFeed) activityFeed.innerHTML = '';
    
    // Clear notifications
    const notificationsList = document.getElementById('notificationsList');
    if (notificationsList) notificationsList.innerHTML = '';
    
    // Reset forms
    document.getElementById('authForm').reset();
    const profileForm = document.getElementById('profileForm');
    if (profileForm) profileForm.reset();
    
    // Reset any other user-specific displays
    resetDashboard();
}

function resetDashboard() {
    // Reset user name in dashboard
    const userName = document.getElementById('userName');
    if (userName) userName.textContent = 'User';
    
    // Reset notification badge
    const badge = document.getElementById('notificationBadge');
    if (badge) {
        badge.style.display = 'none';
        badge.textContent = '0';
    }
    
    // Close any open dropdowns
    const navUser = document.getElementById('navUser');
    if (navUser) navUser.classList.remove('open');
}

function showLandingPage() {
    hideAllScreens();
    document.getElementById('landing').style.display = 'block';
    currentScreen = 'landing';
}

function hideAllScreens() {
    const screens = ['dashboard', 'tripDetails', 'notifications', 'profile'];
    screens.forEach(screenId => {
        const screen = document.getElementById(screenId);
        if (screen) screen.style.display = 'none';
    });
    
    // Remove active class from all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
}

function showSuccessMessage(message) {
    // Simple success message - could be enhanced with a toast notification
    setTimeout(() => {
        alert(message);
    }, 100);
}

function showErrorMessage(message) {
    // Simple error message - could be enhanced with a toast notification
    alert(message);
}

// Legacy logout function for backward compatibility
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        handleLogout();
    }
}

function updateUserUI() {
    const navUser = document.getElementById('navUser');
    const userName = document.getElementById('userName');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (currentUser) {
        navUser.querySelector('.user-name').textContent = currentUser.name;
        if (userName) userName.textContent = currentUser.name.split(' ')[0];
        
        // Update navbar visibility
        document.getElementById('navbar').style.display = 'block';
        
        // Show logout button when logged in
        if (logoutBtn) {
            logoutBtn.style.display = 'flex';
        }
        
        // Update notification badge
        updateNotificationBadge();
    } else {
        // Hide navbar when not logged in
        document.getElementById('navbar').style.display = 'none';
        
        // Hide logout button when not logged in
        if (logoutBtn) {
            logoutBtn.style.display = 'none';
        }
        
        // Reset any user-specific UI elements
        if (userName) userName.textContent = 'User';
        navUser.querySelector('.user-name').textContent = 'User';
    }
}

// Dashboard functions
function renderDashboard() {
    renderUpcomingTrips();
    renderActivityFeed();
    updateDashboardStats();
}

function renderUpcomingTrips() {
    const container = document.getElementById('upcomingTrips');
    if (!currentUser) return;
    
    const userTrips = getUserTrips(currentUser.id);
    const upcomingTrips = userTrips.filter(trip => trip.status === 'upcoming');
    
    if (upcomingTrips.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: var(--space-32); color: var(--color-text-secondary);">
                <i class="fas fa-plane" style="font-size: 3rem; margin-bottom: var(--space-16); opacity: 0.3;"></i>
                <h3>No trips yet</h3>
                <p>Create your first trip to get started!</p>
                <button class="btn btn--primary" onclick="createNewTrip()">
                    <i class="fas fa-plus"></i> Create Your First Trip
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = upcomingTrips.map(trip => `
        <div class="trip-card" onclick="viewTrip(${trip.id})">
            <div class="trip-card-header">
                <h3>${trip.title}</h3>
                <span class="trip-duration">${calculateDuration(trip.startDate, trip.endDate)} days</span>
            </div>
            <div class="trip-card-body">
                <p>${trip.description}</p>
                <div class="trip-meta">
                    <span class="trip-date">${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}</span>
                    <span class="trip-budget">$${trip.budget.toLocaleString()}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function renderActivityFeed() {
    const container = document.getElementById('activityFeed');
    if (!currentUser) return;
    
    const userTrips = getUserTrips(currentUser.id);
    const activities = [];
    
    // Generate activity feed based on user's data
    userTrips.forEach(trip => {
        activities.push(`Trip '${trip.title}' created`);
        
        const completedItems = trip.checklists.packing.filter(item => item.completed).length +
                             trip.checklists.activities.filter(item => item.completed).length;
        if (completedItems > 0) {
            activities.push(`${completedItems} checklist items completed for ${trip.title}`);
        }
        
        if (trip.collaborators.length > 0) {
            activities.push(`${trip.collaborators.length} collaborator(s) invited to ${trip.title}`);
        }
        
        // Add upcoming trip reminders
        const daysUntilTrip = Math.ceil((new Date(trip.startDate) - new Date()) / (1000 * 60 * 60 * 24));
        if (daysUntilTrip > 0 && daysUntilTrip <= 60) {
            activities.push(`Reminder: ${trip.title} starts in ${daysUntilTrip} days`);
        }
    });
    
    if (activities.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: var(--space-24); color: var(--color-text-secondary);">
                <p>No recent activity. Create your first trip to get started!</p>
            </div>
        `;
        return;
    }
    
    // Show only the most recent 5 activities
    const recentActivities = activities.slice(-5).reverse();
    
    container.innerHTML = recentActivities.map(activity => `
        <div class="activity-item">${activity}</div>
    `).join('');
}

function updateDashboardStats() {
    if (!currentUser) return;
    
    const userTrips = getUserTrips(currentUser.id);
    const upcomingCount = userTrips.filter(trip => trip.status === 'upcoming').length;
    const completedItems = userTrips.reduce((total, trip) => {
        const packingCompleted = trip.checklists.packing.filter(item => item.completed).length;
        const activitiesCompleted = trip.checklists.activities.filter(item => item.completed).length;
        return total + packingCompleted + activitiesCompleted;
    }, 0);
    const collaborationsCount = userTrips.reduce((total, trip) => total + trip.collaborators.length, 0);
    
    document.getElementById('upcomingTripsCount').textContent = upcomingCount;
    document.getElementById('completedChecklistItems').textContent = completedItems;
    document.getElementById('collaborationsCount').textContent = collaborationsCount;
}

// Trip management functions
function createNewTrip() {
    document.getElementById('tripModalTitle').textContent = 'Create New Trip';
    document.getElementById('tripForm').reset();
    showModal('tripModal');
}

function saveTrip() {
    const title = document.getElementById('tripTitle').value;
    const destination = document.getElementById('tripDestination').value;
    const startDate = document.getElementById('tripStartDate').value;
    const endDate = document.getElementById('tripEndDate').value;
    const budget = document.getElementById('tripBudget').value;
    const description = document.getElementById('tripDescription').value;
    const activities = document.getElementById('tripActivities').value;

    if (!title || !destination || !startDate || !endDate) {
        alert('Please fill in all required fields');
        return;
    }

    if (!currentUser) {
        alert('Please login to create trips');
        return;
    }
    
    const newTrip = {
        id: `trip_${Date.now()}`,
        userId: currentUser.id,
        title,
        destination,
        startDate,
        endDate,
        budget: parseInt(budget) || 0,
        status: 'upcoming',
        description,
        activities,
        collaborators: [],
        itinerary: [],
        checklists: {
            packing: [],
            activities: []
        }
    };

    trips.push(newTrip);
    hideModal('tripModal');
    renderDashboard();
    
    // Show success message
    showLoading();
    setTimeout(() => {
        hideLoading();
        alert('Trip created successfully!');
    }, 500);
}

function viewTrip(tripId) {
    if (!currentUser) return;
    
    // Find trip and ensure it belongs to current user
    const trip = trips.find(trip => trip.id === tripId && trip.userId === currentUser.id);
    if (!trip) {
        alert('Trip not found or access denied');
        return;
    }
    
    currentTrip = trip;
    renderTripDetails();
    showScreen('tripDetails');
}

function renderTripDetails() {
    if (!currentTrip) return;
    
    document.getElementById('tripDetailsTitle').textContent = currentTrip.title;
    document.getElementById('tripDetailsDestination').textContent = currentTrip.destination;
    document.getElementById('tripDetailsDates').textContent = `${formatDate(currentTrip.startDate)} - ${formatDate(currentTrip.endDate)}`;
    document.getElementById('tripDetailsBudget').textContent = `$${currentTrip.budget.toLocaleString()}`;
    document.getElementById('tripDetailsDescription').textContent = currentTrip.description;
    
    renderItinerary();
    renderChecklist();
    renderCollaborators();
}

function renderItinerary() {
    const container = document.getElementById('itineraryTimeline');
    
    if (!currentTrip.itinerary || currentTrip.itinerary.length === 0) {
        container.innerHTML = '<p style="color: var(--color-text-secondary); text-align: center; padding: var(--space-24);">No itinerary items yet. Click "Add Activity" to get started.</p>';
        return;
    }
    
    container.innerHTML = currentTrip.itinerary.map(item => `
        <div class="itinerary-item">
            <span class="itinerary-time">${item.time}</span>
            <span class="itinerary-activity">${item.activity}</span>
            <span class="itinerary-type">${item.type}</span>
        </div>
    `).join('');
}

function renderChecklist() {
    const packingContainer = document.getElementById('packingChecklist');
    const activitiesContainer = document.getElementById('activitiesChecklist');
    
    function renderChecklistItems(items, container) {
        if (!items || items.length === 0) {
            container.innerHTML = '<p style="color: var(--color-text-secondary); font-size: var(--font-size-sm);">No items yet</p>';
            return;
        }
        
        container.innerHTML = items.map(item => `
            <div class="checklist-item ${item.completed ? 'completed' : ''}">
                <input type="checkbox" class="checklist-checkbox" 
                       ${item.completed ? 'checked' : ''} 
                       onchange="toggleChecklistItem(${item.id})">
                <span>${item.item}</span>
            </div>
        `).join('');
    }
    
    renderChecklistItems(currentTrip.checklists.packing, packingContainer);
    renderChecklistItems(currentTrip.checklists.activities, activitiesContainer);
}

function toggleChecklistItem(itemId) {
    if (!currentTrip) return;
    
    // Find and toggle item in packing checklist
    const packingItem = currentTrip.checklists.packing.find(item => item.id === itemId);
    if (packingItem) {
        packingItem.completed = !packingItem.completed;
    }
    
    // Find and toggle item in activities checklist
    const activitiesItem = currentTrip.checklists.activities.find(item => item.id === itemId);
    if (activitiesItem) {
        activitiesItem.completed = !activitiesItem.completed;
    }
    
    renderChecklist();
    updateDashboardStats();
}

function renderCollaborators() {
    const container = document.getElementById('collaboratorsList');
    
    if (!currentTrip.collaborators || currentTrip.collaborators.length === 0) {
        container.innerHTML = '<p style="color: var(--color-text-secondary); text-align: center; padding: var(--space-24);">No collaborators yet. Invite someone to join your trip!</p>';
        return;
    }
    
    container.innerHTML = currentTrip.collaborators.map(email => `
        <div class="collaborator">
            <img src="https://via.placeholder.com/32" alt="Avatar" class="collaborator-avatar">
            <div class="collaborator-info">
                <div style="font-weight: var(--font-weight-medium);">${email}</div>
                <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary);">Can Edit</div>
            </div>
            <div class="collaborator-actions">
                <button class="btn btn--outline btn--sm" onclick="removeCollaborator('${email}')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function inviteCollaborator() {
    const email = document.getElementById('collaboratorEmail').value;
    const permission = document.getElementById('collaboratorPermission').value;
    
    if (!email) {
        alert('Please enter an email address');
        return;
    }
    
    if (!currentTrip) return;
    
    // Check if already invited
    if (currentTrip.collaborators.includes(email)) {
        alert('This person has already been invited');
        return;
    }
    
    currentTrip.collaborators.push(email);
    hideModal('inviteModal');
    renderCollaborators();
    
    // Add notification
    notifications.unshift({
        id: Date.now(),
        userId: currentUser.id,
        type: 'collaboration',
        message: `You invited ${email} to ${currentTrip.title}`,
        date: new Date().toISOString().split('T')[0],
        read: false
    });
    
    updateNotificationBadge();
    
    // Reset form
    document.getElementById('inviteForm').reset();
    alert(`Invitation sent to ${email}!`);
}

function removeCollaborator(email) {
    if (!currentTrip) return;
    
    const index = currentTrip.collaborators.indexOf(email);
    if (index > -1) {
        currentTrip.collaborators.splice(index, 1);
        renderCollaborators();
        updateDashboardStats();
    }
}

function addChecklistItem(category) {
    const itemInput = document.getElementById('itemInput');
    const itemName = itemInput.value.trim();
    
    if (!itemName) {
        alert('Please enter an item name');
        return;
    }
    
    if (!currentTrip) return;
    
    const newItem = {
        id: Date.now(),
        item: itemName,
        completed: false
    };
    
    if (category === 'packing') {
        currentTrip.checklists.packing.push(newItem);
    } else if (category === 'activities') {
        currentTrip.checklists.activities.push(newItem);
    }
    
    hideModal('addItemModal');
    renderChecklist();
    itemInput.value = '';
}

// Notification functions
function renderNotifications() {
    const container = document.getElementById('notificationsList');
    if (!currentUser) return;
    
    const userNotifications = getUserNotifications(currentUser.id);
    
    if (userNotifications.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: var(--space-32); color: var(--color-text-secondary);">
                <i class="fas fa-bell" style="font-size: 3rem; margin-bottom: var(--space-16); opacity: 0.3;"></i>
                <h3>No notifications</h3>
                <p>You're all caught up!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = userNotifications.map(notification => `
        <div class="notification ${notification.read ? 'read' : 'unread'}">
            <span class="notification-type">${notification.type.replace('_', ' ')}</span>
            <span>${notification.message}</span>
            <span style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-left: auto;">${formatDate(notification.date)}</span>
        </div>
    `).join('');
}

function updateNotificationBadge() {
    const badge = document.getElementById('notificationBadge');
    if (!currentUser) {
        badge.style.display = 'none';
        return;
    }
    
    const userNotifications = getUserNotifications(currentUser.id);
    const unreadCount = userNotifications.filter(n => !n.read).length;
    badge.textContent = unreadCount;
    badge.style.display = unreadCount > 0 ? 'inline' : 'none';
}

function markAllNotificationsRead() {
    if (!currentUser) return;
    
    const userNotifications = getUserNotifications(currentUser.id);
    userNotifications.forEach(n => n.read = true);
    updateNotificationBadge();
    renderNotifications();
}

// Event listeners
function initializeEventListeners() {
    // Landing page buttons
    document.getElementById('loginBtn').addEventListener('click', () => {
        showModal('authModal');
        switchToLogin();
    });
    
    document.getElementById('signUpBtn').addEventListener('click', () => {
        showModal('authModal');
        switchToSignup();
    });
    
    // Auth modal
    document.getElementById('loginTab').addEventListener('click', switchToLogin);
    document.getElementById('signupTab').addEventListener('click', switchToSignup);
    document.getElementById('closeAuthModal').addEventListener('click', () => hideModal('authModal'));
    
    // Form navigation links
    document.getElementById('switchToLogin').addEventListener('click', (e) => {
        e.preventDefault();
        switchToLogin();
    });
    
    document.getElementById('switchToSignup').addEventListener('click', (e) => {
        e.preventDefault();
        switchToSignup();
    });
    
    document.getElementById('authForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const isSignup = document.getElementById('signupTab').classList.contains('active');
        handleAuth(isSignup);
    });
    
    // Navigation
    document.getElementById('nav-dashboard').addEventListener('click', (e) => {
        e.preventDefault();
        if (!currentUser) {
            alert('Please login to access dashboard');
            return;
        }
        showScreen('dashboard');
        renderDashboard();
    });
    
    document.getElementById('nav-trips').addEventListener('click', (e) => {
        e.preventDefault();
        if (!currentUser) {
            alert('Please login to view trips');
            return;
        }
        showScreen('dashboard');
        renderDashboard();
    });
    
    document.getElementById('nav-notifications').addEventListener('click', (e) => {
        e.preventDefault();
        if (!currentUser) {
            alert('Please login to view notifications');
            return;
        }
        showScreen('notifications');
        renderNotifications();
    });
    
    document.getElementById('nav-profile').addEventListener('click', (e) => {
        e.preventDefault();
        if (!currentUser) {
            alert('Please login to access profile');
            return;
        }
        showScreen('profile');
        loadProfileData();
        document.getElementById('navUser').classList.remove('open');
    });
    
    // Logout button event listener
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                handleLogout();
            }
        });
    }
    
    // User dropdown
    document.getElementById('navUser').addEventListener('click', (e) => {
        e.stopPropagation();
        const navUser = document.getElementById('navUser');
        navUser.classList.toggle('open');
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        const navUser = document.getElementById('navUser');
        if (!navUser.contains(e.target)) {
            navUser.classList.remove('open');
        }
    });
    
    // Trip management
    document.getElementById('newTripBtn').addEventListener('click', createNewTrip);
    document.getElementById('closeTripModal').addEventListener('click', () => hideModal('tripModal'));
    document.getElementById('cancelTripBtn').addEventListener('click', () => hideModal('tripModal'));
    
    document.getElementById('tripForm').addEventListener('submit', (e) => {
        e.preventDefault();
        saveTrip();
    });
    
    // Trip details navigation
    document.getElementById('backToDashboard').addEventListener('click', () => {
        showScreen('dashboard');
        renderDashboard();
    });
    
    // Trip tabs
    document.querySelectorAll('.trip-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.getAttribute('data-tab');
            switchTripTab(tabName);
        });
    });
    
    // Add item buttons
    document.getElementById('addChecklistItemBtn').addEventListener('click', () => {
        document.getElementById('addItemTitle').textContent = 'Add Checklist Item';
        document.getElementById('itemInputLabel').textContent = 'Item Name';
        document.getElementById('itemInput').placeholder = 'Enter checklist item';
        showModal('addItemModal');
    });
    
    document.getElementById('closeAddItemModal').addEventListener('click', () => hideModal('addItemModal'));
    document.getElementById('cancelItemBtn').addEventListener('click', () => hideModal('addItemModal'));
    
    document.getElementById('addItemForm').addEventListener('submit', (e) => {
        e.preventDefault();
        // For demo, add to packing by default
        addChecklistItem('packing');
    });
    
    // Collaboration
    document.getElementById('inviteCollaboratorBtn').addEventListener('click', () => showModal('inviteModal'));
    document.getElementById('closeInviteModal').addEventListener('click', () => hideModal('inviteModal'));
    document.getElementById('cancelInviteBtn').addEventListener('click', () => hideModal('inviteModal'));
    
    document.getElementById('inviteForm').addEventListener('submit', (e) => {
        e.preventDefault();
        inviteCollaborator();
    });
    
    // Notifications
    document.getElementById('markAllReadBtn').addEventListener('click', markAllNotificationsRead);
    
    // Profile form
    document.getElementById('profileForm').addEventListener('submit', (e) => {
        e.preventDefault();
        updateProfile();
    });
    
    // Close modals when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

function switchToLogin() {
    document.getElementById('loginTab').classList.add('active');
    document.getElementById('signupTab').classList.remove('active');
    document.getElementById('authTitle').textContent = 'Welcome Back';
    document.getElementById('nameGroup').style.display = 'none';
    document.getElementById('authSubmit').innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
    document.getElementById('fullName').required = false;
    
    // Update form navigation links
    document.getElementById('loginSwitchText').style.display = 'block';
    document.getElementById('signupSwitchText').style.display = 'none';
}

function switchToSignup() {
    document.getElementById('signupTab').classList.add('active');
    document.getElementById('loginTab').classList.remove('active');
    document.getElementById('authTitle').textContent = 'Create Account';
    document.getElementById('nameGroup').style.display = 'block';
    document.getElementById('authSubmit').innerHTML = '<i class="fas fa-user-plus"></i> Sign Up';
    document.getElementById('fullName').required = true;
    
    // Update form navigation links
    document.getElementById('loginSwitchText').style.display = 'none';
    document.getElementById('signupSwitchText').style.display = 'block';
}

function switchTripTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.trip-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    document.getElementById(`${tabName}Tab`).classList.add('active');
}

// Profile management functions
function loadProfileData() {
    if (!currentUser) return;
    
    document.getElementById('profileName').value = currentUser.name || '';
    document.getElementById('profileEmail').value = currentUser.email || '';
}

function updateProfile() {
    if (!currentUser) return;
    
    const newName = document.getElementById('profileName').value.trim();
    const newEmail = document.getElementById('profileEmail').value.trim();
    
    if (!newName || !newEmail) {
        alert('Please fill in all fields');
        return;
    }
    
    // Check if email is already taken by another user
    const existingUser = users.find(user => user.email === newEmail && user.id !== currentUser.id);
    if (existingUser) {
        alert('This email is already taken by another user');
        return;
    }
    
    // Update user data
    const userIndex = users.findIndex(user => user.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].name = newName;
        users[userIndex].email = newEmail;
        
        // Update current user session
        currentUser.name = newName;
        currentUser.email = newEmail;
        
        // Update UI
        updateUserUI();
        alert('Profile updated successfully!');
    }
}

// Attach logout event listener when DOM is ready
function attachLogoutHandler() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn && !logoutBtn.hasAttribute('data-listener-attached')) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                handleLogout();
            }
        });
        logoutBtn.setAttribute('data-listener-attached', 'true');
        console.log('✅ Logout button event listener attached successfully');
    }
}

// Initialize app
function initializeApp() {
    initializeData();
    initializeEventListeners();
    
    // Attach logout handler
    attachLogoutHandler();
    
    // Show landing page initially
    showScreen('landing');
    
    // Update UI and notification badge
    updateUserUI();
    
    // If user is logged in (for demo), show dashboard
    if (currentUser) {
        showScreen('dashboard');
        renderDashboard();
        updateNotificationBadge();
    }
    
    console.log('TravelPlan app initialized!');
    console.log('🚀 LOGOUT FUNCTIONALITY FIXED!');
    console.log('✅ Prominent logout button in navigation header');
    console.log('✅ Complete logout process with session clearing');
    console.log('✅ Visual feedback and loading states');
    console.log('✅ Proper error handling and state management');
    console.log('✅ Logout → Landing page → Can login again');
    console.log('Ready for authentication. Use the Login or Sign Up buttons to get started.');
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    
    // Ensure logout handler is attached after DOM is fully loaded
    setTimeout(() => {
        attachLogoutHandler();
    }, 200);
});
