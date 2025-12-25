
      






      
      // ===== المتغيرات العامة =====
        let currentUser = null;
        let currentSession = null;
        let users = [];
        let sessions = [];
        let requests = [];
        let logs = [];
        let promotions = [];
        let userToDelete = null;
        let requestToProcess = null;
        let userToEditPermissions = null;
        let editingPermissions = {};
        let customRoles = {}; 
        let currentEditingRole = null;
        
        // ===== نظام الإشعارات الفوري =====
        let notificationSocket = null;
        let notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        let notificationHistory = JSON.parse(localStorage.getItem('notificationHistory') || '[]');

        // ===== تعريف الرتب الأساسية =====
        const rolePermissions = {
            employee: {
                name: "موظف عادي",
                badgeClass: "role-badge-employee",
                permissions: {
                    attendance: true,
                    leave: true,
                    resign: true,
                    viewHistory: true,
                    viewStats: true,
                    viewTeamAttendance: false,
                    viewTeamRequests: false,
                    addUsers: false,
                    editPermissions: false,
                    viewAllAttendance: false,
                    processRequests: false,
                    viewReports: false,
                    deleteUsers: false,
                    requestPromotion: true
                }
            },
            supervisor: {
                name: "مشرف",
                badgeClass: "role-badge-manager",
                permissions: {
                    attendance: true,
                    leave: true,
                    resign: true,
                    viewHistory: true,
                    viewStats: true,
                    viewTeamAttendance: true,
                    viewTeamRequests: true,
                    addUsers: false,
                    editPermissions: false,
                    viewAllAttendance: false,
                    processRequests: false,
                    viewReports: false,
                    deleteUsers: false,
                    requestPromotion: true
                }
            },
            manager: {
                name: "مدير قسم",
                badgeClass: "role-badge-manager",
                permissions: {
                    attendance: true,
                    leave: true,
                    resign: true,
                    viewHistory: true,
                    viewStats: true,
                    viewTeamAttendance: true,
                    viewTeamRequests: true,
                    addUsers: true,
                    editPermissions: true,
                    viewAllAttendance: true,
                    processRequests: true,
                    viewReports: true,
                    deleteUsers: false,
                    requestPromotion: true
                }
            },
            admin: {
                name: "مدير نظام",
                badgeClass: "role-badge-admin",
                permissions: {
                    attendance: true,
                    leave: true,
                    resign: true,
                    viewHistory: true,
                    viewStats: true,
                    viewTeamAttendance: true,
                    viewTeamRequests: true,
                    addUsers: true,
                    editPermissions: true,
                    viewAllAttendance: true,
                    processRequests: true,
                    viewReports: true,
                    deleteUsers: true,
                    requestPromotion: false
                }
            }
        };

        // ===== أسماء الصلاحيات =====
        const permissionNames = {
            attendance: "تسجيل الحضور والانصراف",
            leave: "تقديم طلبات إجازة",
            resign: "تقديم طلبات استقالة",
            viewHistory: "عرض سجل الحضور الشخصي",
            viewStats: "عرض الإحصائيات الشخصية",
            viewTeamAttendance: "عرض حضور فريق العمل",
            viewTeamRequests: "عرض طلبات فريق العمل",
            addUsers: "إضافة موظفين جدد",
            editPermissions: "تعديل صلاحيات الموظفين",
            viewAllAttendance: "عرض جميع سجلات الحضور",
            processRequests: "معالجة طلبات الموظفين",
            viewReports: "عرض التقارير والإحصائيات",
            deleteUsers: "حذف الموظفين من النظام",
        };

        // ===== دوال إدارة التخزين =====
function saveData() {
    localStorage.setItem('attendance_users', JSON.stringify(users));
    localStorage.setItem('attendance_sessions', JSON.stringify(sessions));
    localStorage.setItem('attendance_requests', JSON.stringify(requests));
    localStorage.setItem('attendance_logs', JSON.stringify(logs));
    localStorage.setItem('attendance_promotions', JSON.stringify(promotions));
    localStorage.setItem('attendance_custom_roles', JSON.stringify(customRoles));
    // الحقول الجديدة سيتم حفظها تلقائياً مع بيانات users
}



// دالة لتحديث اليوم والتاريخ الحقيقي
function updateRealDateTime() {
    const now = new Date();
    
    // أسماء الأيام بالعربية
    const days = [
        'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء',
        'الخميس', 'الجمعة', 'السبت'
    ];
    
    // أسماء الأشهر بالعربية
    const months = [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    
    // اليوم الحالي
    const dayName = days[now.getDay()];
    const dayNumber = now.getDate();
    const monthName = months[now.getMonth()];
    const year = now.getFullYear();
    const hijriYear = year - 622; // تقريبي للهجري
    
    // تحديث العناصر في صفحة المستخدم
    const userDayElement = document.getElementById('currentDay');
    const userDateElement = document.getElementById('currentDate');
    
    if (userDayElement) {
        userDayElement.textContent = `يوم ${dayName}`;
    }
    
    if (userDateElement) {
        userDateElement.textContent = `${dayNumber} ${monthName} ${year} - ${hijriYear}هـ`;
    }
    
    // تحديث العناصر في صفحة المدير (إذا كانت موجودة)
    const adminDayElement = document.getElementById('adminCurrentDay');
    const adminDateElement = document.getElementById('adminCurrentDate');
    
    if (adminDayElement) {
        adminDayElement.textContent = `يوم ${dayName}`;
    }
    
    if (adminDateElement) {
        adminDateElement.textContent = `${dayNumber} ${monthName} ${year} - ${hijriYear}هـ`;
    }
}




        
        function loadData() {
            try {
                users = JSON.parse(localStorage.getItem('attendance_users') || '[]');
                sessions = JSON.parse(localStorage.getItem('attendance_sessions') || '[]');
                requests = JSON.parse(localStorage.getItem('attendance_requests') || '[]');
                logs = JSON.parse(localStorage.getItem('attendance_logs') || '[]');
                promotions = JSON.parse(localStorage.getItem('attendance_promotions') || '[]');
                customRoles = JSON.parse(localStorage.getItem('attendance_custom_roles') || '{}');
                
                if (users.length === 0) {
                    createAdminOnly();
                }
            } catch (error) {
                console.error('خطأ في تحميل البيانات:', error);
                createAdminOnly();
            }
        }
        
        function createAdminOnly() {
            const adminUser = {
                id: 1,
                name: "المدير العام",
                phone: "0500000000",
                department: "الإدارة",
                password: "admin123",
                role: "admin",
                rank: "مدير نظام",
                rankHistory: [{
                    rank: "مدير نظام",
                    date: new Date().toISOString(),
                    reason: "تعيين أولي"
                }],
                permissions: rolePermissions.admin.permissions,
                createdAt: new Date().toISOString()
            };
            
            users = [adminUser];
            sessions = [];
            requests = [];
            logs = [];
            promotions = [];
            
            saveData();
        }


        // ===== دوال نظام الإشعارات =====
        function initNotifications() {
            // محاكاة نظام WebSocket (في حالة حقيقية، سيتم الاتصال بخادم Socket.io)
            updateNotificationsCount();
            updateNotificationsDropdown();
        }
        









        function showNotification(title, message, type = 'info', isBroadcast = false) {
            const notification = {
                id: Date.now(),
                title: title,
                message: message,
                type: type,
                timestamp: new Date().toISOString(),
                read: false
            };
            
            // إضافة للإشعارات الفورية
            notifications.unshift(notification);
            if (notifications.length > 50) notifications = notifications.slice(0, 50);
            
            // إضافة للسجل
            notificationHistory.unshift(notification);
            if (notificationHistory.length > 1000) notificationHistory = notificationHistory.slice(0, 1000);
            
            // حفظ في localStorage
            localStorage.setItem('notifications', JSON.stringify(notifications));
            localStorage.setItem('notificationHistory', JSON.stringify(notificationHistory));
            
            // عرض الإشعار
            displayNotification(notification);
            
            // تحديث العدادات والقوائم
            updateNotificationsCount();
            updateNotificationsDropdown();
            
            // إذا كان المدير متصل، تحديث قائمة الإشعارات لديه
            if (currentUser && currentUser.role === 'admin') {
                updateAdminNotifications();
            }
            
            // إذا كان إشعار بث عام، عرضه لجميع المستخدمين
            if (isBroadcast) {
                // في نظام حقيقي، هذا سيتم إرساله عبر WebSocket لجميع المستخدمين المتصلين
                console.log('إشعار بث عام:', notification);
            }
            
            // في نظام حقيقي، سيتم إرسال الإشعار عبر WebSocket
            // broadcastNotification(notification);
        }
        
        function displayNotification(notification) {
            const container = document.getElementById('notificationsContainer');
            if (!container) return;
            
            const notificationElement = document.createElement('div');
            notificationElement.className = `notification-item notification-${notification.type}`;
            notificationElement.innerHTML = `
                <div class="notification-header">
                    <div class="notification-title">
                        ${getNotificationIcon(notification.type)} ${notification.title}
                    </div>
                    <div class="notification-time">
                        ${formatTime(notification.timestamp)}
                    </div>
                </div>
                <div class="notification-message">
                    ${notification.message}
                </div>
            `;
            
            notificationElement.onclick = () => markNotificationAsRead(notification.id);
            
            container.appendChild(notificationElement);
            
            // إزالة الإشعار بعد 5 ثواني
            setTimeout(() => {
                if (notificationElement.parentNode) {
                    notificationElement.style.animation = 'fadeOut 0.4s ease forwards';
                    setTimeout(() => notificationElement.remove(), 400);
                }
            }, 5000);
        }
        
        function getNotificationIcon(type) {
            switch(type) {
                case 'login': return '<i class="fas fa-sign-in-alt"></i>';
                case 'logout': return '<i class="fas fa-sign-out-alt"></i>';
                case 'request': return '<i class="fas fa-file-alt"></i>';
                case 'user': return '<i class="fas fa-user"></i>';
                case 'admin': return '<i class="fas fa-crown"></i>';
                default: return '<i class="fas fa-bell"></i>';
            }
        }
        
        function formatTime(timestamp) {
            const date = new Date(timestamp);
            const now = new Date();
            const diff = now - date;
            
            if (diff < 60000) return 'الآن';
            if (diff < 3600000) return `${Math.floor(diff / 60000)} دقيقة`;
            if (diff < 86400000) return `${Math.floor(diff / 3600000)} ساعة`;
            return date.toLocaleDateString('ar-SA');
        }
        
        function updateNotificationsCount() {
            const unreadCount = notifications.filter(n => !n.read).length;
            
            const userBadge = document.getElementById('notificationCount');
            const adminBadge = document.getElementById('adminNotificationCount');
            
            if (userBadge) {
                if (unreadCount > 0) {
                    userBadge.textContent = unreadCount > 99 ? '99+' : unreadCount;
                    userBadge.classList.remove('hidden');
                } else {
                    userBadge.classList.add('hidden');
                }
            }
            
            if (adminBadge) {
                if (unreadCount > 0) {
                    adminBadge.textContent = unreadCount > 99 ? '99+' : unreadCount;
                    adminBadge.classList.remove('hidden');
                } else {
                    adminBadge.classList.add('hidden');
                }
            }
        }
        
        function updateNotificationsDropdown() {
            const dropdown = document.getElementById('notificationsDropdownList');
            if (!dropdown) return;
            
            const recentNotifications = notifications.slice(0, 10);
            let html = '';
            
            if (recentNotifications.length === 0) {
                html = '<p class="text-gray-500 dark:text-gray-400 text-center py-4">لا توجد إشعارات جديدة</p>';
            } else {
                recentNotifications.forEach(notification => {
                    const readClass = notification.read ? 'opacity-75' : '';
                    html += `
                        <div class="notification-dropdown-item ${readClass}" onclick="markNotificationAsRead(${notification.id})">
                            <div class="flex justify-between">
                                <div class="font-bold text-gray-800 dark:text-white text-sm">${notification.title}</div>
                                <div class="text-xs text-gray-500 dark:text-gray-400">${formatTime(notification.timestamp)}</div>
                            </div>
                            <div class="text-gray-600 dark:text-gray-300 text-xs mt-1">${notification.message}</div>
                        </div>
                    `;
                });
            }
            
            dropdown.innerHTML = html;
            
            // تحديث قائمة المدير أيضًا
            updateAdminNotifications();
        }
        
        function updateAdminNotifications() {
            const dropdown = document.getElementById('adminNotificationsDropdownList');
            if (!dropdown) return;
            
            const recentNotifications = notifications.slice(0, 10);
            let html = '';
            
            if (recentNotifications.length === 0) {
                html = '<p class="text-gray-500 dark:text-gray-400 text-center py-4">لا توجد إشعارات جديدة</p>';
            } else {
                recentNotifications.forEach(notification => {
                    const readClass = notification.read ? 'opacity-75' : '';
                    html += `
                        <div class="notification-dropdown-item ${readClass}" onclick="markNotificationAsRead(${notification.id})">
                            <div class="flex justify-between">
                                <div class="font-bold text-gray-800 dark:text-white text-sm">${notification.title}</div>
                                <div class="text-xs text-gray-500 dark:text-gray-400">${formatTime(notification.timestamp)}</div>
                            </div>
                            <div class="text-gray-600 dark:text-gray-300 text-xs mt-1">${notification.message}</div>
                        </div>
                    `;
                });
            }
            
            dropdown.innerHTML = html;
        }
        
        function markNotificationAsRead(id) {
            const notification = notifications.find(n => n.id === id);
            if (notification && !notification.read) {
                notification.read = true;
                localStorage.setItem('notifications', JSON.stringify(notifications));
                updateNotificationsCount();
                updateNotificationsDropdown();
            }
        }
        


function savePDF() {
    // نص بسيط
    var text = "سجلات الحضور\n\n";
    
    // نأخذ 10 سجلات فقط
    var sessions = JSON.parse(localStorage.getItem('attendance_sessions') || '[]');
    var users = JSON.parse(localStorage.getItem('attendance_users') || '[]');
    
    for (var i = 0; i < Math.min(sessions.length, 10); i++) {
        var session = sessions[i];
        var user = users.find(function(u) { return u.id === session.userId; });
        
        if (user) {
            var date = new Date(session.loginTime);
            text += (i+1) + ". " + user.name + " - " + 
                   date.toLocaleDateString('ar-SA') + "\n";
        }
    }
    
    text += "\n\nتم الإنشاء: " + new Date().toLocaleString('ar-SA');
    
    // نحفظ كنص
    var blob = new Blob([text], {type: 'text/plain;charset=utf-8'});
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'حضور.txt';
    link.click();
    
    alert("تم حفظ الملف!");
}




        
        function markAllNotificationsAsRead() {
            notifications.forEach(notification => notification.read = true);
            localStorage.setItem('notifications', JSON.stringify(notifications));
            updateNotificationsCount();
            updateNotificationsDropdown();
        }
        
        function clearAllNotifications() {
            if (confirm('هل تريد مسح جميع الإشعارات؟')) {
                notifications = [];
                localStorage.setItem('notifications', JSON.stringify(notifications));
                updateNotificationsCount();
                updateNotificationsDropdown();
            }
        }
        
        function clearAllAdminNotifications() {
            clearAllNotifications();
        }
        
        function toggleNotificationsDropdown() {
            const dropdown = document.getElementById('notificationsDropdown');
            if (dropdown) {
                dropdown.classList.toggle('active');
                if (dropdown.classList.contains('active')) {
                    markAllNotificationsAsRead();
                }
            }
        }
        
        function toggleAdminNotificationsDropdown() {
            const dropdown = document.getElementById('adminNotificationsDropdown');
            if (dropdown) {
                dropdown.classList.toggle('active');
                if (dropdown.classList.contains('active')) {
                    markAllNotificationsAsRead();
                }
            }
        }
        
        function loadNotificationsHistory() {
            const table = document.getElementById('notificationsHistoryTable');
            if (!table) return;
            
            let html = '';
            
            if (notificationHistory.length === 0) {
                html = `
                    <tr>
                        <td colspan="4" class="text-center py-4 text-gray-500 dark:text-gray-400">
                            <i class="fas fa-history text-xl mb-2"></i>
                            <p>لا توجد إشعارات مسجلة</p>
                        </td>
                    </tr>
                `;
            } else {
                notificationHistory.slice(0, 50).forEach(notification => {
                    const date = new Date(notification.timestamp);
                    const dateStr = date.toLocaleDateString('ar-SA');
                    const timeStr = date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
                    
                    html += `
                        <tr>
                            <td class="text-gray-800 dark:text-white">
                                ${dateStr}<br>
                                <span class="text-xs text-gray-500 dark:text-gray-400">${timeStr}</span>
                            </td>
                            <td class="text-gray-800 dark:text-white">
                                <span class="inline-flex items-center gap-1">
                                    ${getNotificationIcon(notification.type)}
                                    ${getNotificationTypeText(notification.type)}
                                </span>
                            </td>
                            <td class="text-gray-800 dark:text-white">${notification.title}</td>
                            <td class="text-gray-800 dark:text-white">${notification.message}</td>
                        </tr>
                    `;
                });
            }
            
            table.innerHTML = html;
        }
        
        function getNotificationTypeText(type) {
            switch(type) {
                case 'login': return 'تسجيل دخول';
                case 'logout': return 'تسجيل خروج';
                case 'request': return 'طلب';
                case 'user': return 'مستخدم';
                case 'admin': return 'مدير';
                default: return 'عام';
            }
        }
        
        function filterNotifications() {
            const typeFilter = document.getElementById('filterNotificationType').value;
            const dateFilter = document.getElementById('filterNotificationDate').value;
            
            const rows = document.querySelectorAll('#notificationsHistoryTable tr');
            
            rows.forEach(row => {
                if (row.cells.length < 4) return;
                
                const type = row.cells[1].textContent;
                const date = row.cells[0].textContent.split('\n')[0];
                
                const typeMatch = !typeFilter || type.includes(typeFilter);
                const dateMatch = !dateFilter || date === dateFilter;
                
                row.style.display = (typeMatch && dateMatch) ? '' : 'none';
            });
        }
        






        
        
        function clearAllNotificationsHistory() {
            if (confirm('هل تريد مسح سجل الإشعارات بالكامل؟ هذا الإجراء لا يمكن التراجع عنه.')) {
                notificationHistory = [];
                localStorage.setItem('notificationHistory', JSON.stringify(notificationHistory));
                loadNotificationsHistory();
            }
        }
        
        function exportNotifications() {
            const data = JSON.stringify(notificationHistory, null, 2);
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `سجل_الإشعارات_${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            showToast('تم تصدير سجل الإشعارات بنجاح', 'success');
        }

        // ===== دوال إدارة النوافذ =====
        function openModal(modalId) {
            document.getElementById(modalId).classList.add('active');
        }
        
        function closeModal(modalId) {
            document.getElementById(modalId).classList.remove('active');
        }
        
        function showToast(message, type = 'info') {
            const toast = document.createElement('div');
            toast.className = `toast toast-${type}`;
            toast.textContent = message;
            
            document.body.appendChild(toast);
            
            setTimeout(() => {
                toast.remove();
            }, 3000);
        }
        
        function showAlert(message, type = 'error') {
            const alertElement = document.getElementById('mainAlert');
            alertElement.textContent = message;
            alertElement.className = 'alert';
            
            if (type === 'success') {
                alertElement.classList.add('alert-success');
            } else if (type === 'info') {
                alertElement.classList.add('alert-info');
            } else {
                alertElement.classList.add('alert-error');
            }
            
            alertElement.classList.remove('hidden');
            
            setTimeout(() => {
                alertElement.classList.add('hidden');
            }, 5000);
        }
        
        function showLoading(show = true) {
            const loadingElement = document.getElementById('loading');
            if (show) {
                loadingElement.classList.add('active');
            } else {
                loadingElement.classList.remove('active');
            }
        }

        // ===== دوال إدارة الصفحات =====
        function showPage(pageId) {
            document.getElementById('userPanel').classList.add('hidden');
            document.getElementById('adminPanel').classList.add('hidden');
            
            if (pageId === 'userPage') {
                document.getElementById('userPanel').classList.remove('hidden');
                updateUserPanel();
            } else if (pageId === 'adminPage') {
                document.getElementById('adminPanel').classList.remove('hidden');
                updateAdminPanel();
            }
        }

        // ===== دوال تسجيل الدخول =====
        document.getElementById('loginForm').addEventListener('submit', function(e) {
            e.preventDefault();
            login();
        });
        
        document.getElementById('registerForm').addEventListener('submit', function(e) {
            e.preventDefault();
            register();
        });
        
        document.getElementById('forgotForm').addEventListener('submit', function(e) {
            e.preventDefault();
            forgotPassword();
        });
        
function login() {
    showLoading(true);
    
    const phone = document.getElementById('loginPhone').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    
    setTimeout(() => {
        try {
            const user = users.find(u => u.phone === phone && u.password === password);
            
            if (user) {
                console.log("✅ تم العثور على المستخدم:", user.name);
                currentUser = user;
                
                // حفظ جلسة قوية مع وقت الدخول
                const sessionData = {
                    userId: user.id,
                    phone: user.phone,
                    password: user.password,
                    loginTime: Date.now()
                };
                localStorage.setItem('userSession', JSON.stringify(sessionData));
                localStorage.setItem('isLoggedIn', 'true');
                
                console.log("💾 تم حفظ جلسة المستخدم");
                
                // تسجيل الدخول في السجلات
                logs.push({
                    id: logs.length + 1,
                    userId: user.id,
                    username: user.name,
                    action: 'login',
                    timestamp: new Date().toISOString()
                });
                saveData();
                
                // إشعار بتسجيل الدخول
                showNotification(
                    'تسجيل دخول',
                    `قام ${user.name} بتسجيل الدخول إلى النظام`,
                    'login',
                    true
                );
                
                currentSession = sessions.find(s => s.userId === user.id && !s.logoutTime);
                
                // إخفاء الصفحات غير المرغوبة
                document.getElementById('welcomePage').classList.add('hidden');
                document.getElementById('mainPage').classList.add('hidden');
                
                // إظهار الصفحة المناسبة
                if (user.role === 'admin') {
                    document.getElementById('adminPanel').classList.remove('hidden');
                    updateAdminPanel();
                } else {
                    document.getElementById('userPanel').classList.remove('hidden');
                    updateUserPanel();
                }
                
                // مسح حقلي الإدخال
                document.getElementById('loginPhone').value = '';
                document.getElementById('loginPassword').value = '';
                
                showToast('تم تسجيل الدخول بنجاح!', 'success');
            } else {
                showAlert('رقم الجوال أو كلمة المرور غير صحيحة', 'error');
            }
        } catch (error) {
            console.error('خطأ في تسجيل الدخول:', error);
            showAlert('حدث خطأ في تسجيل الدخول', 'error');
        } finally {
            showLoading(false);
        }
    }, 500);
}


function register() {
            showLoading(true);
            
            const name = document.getElementById('registerName').value.trim();
            const phone = document.getElementById('registerPhone').value.trim();
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('registerConfirmPassword').value;
            
            setTimeout(() => {
                try {
                    if (!name || !phone || !password || !confirmPassword) {
                        showAlert('جميع الحقول مطلوبة', 'error');
                        return;
                    }
                    
                    if (phone.length !== 10 || !phone.startsWith('05')) {
                        showAlert('رقم الجوال يجب أن يبدأ بـ 05 ويتكون من 10 أرقام', 'error');
                        return;
                    }
                    
                    if (password.length < 6) {
                        showAlert('كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'error');
                        return;
                    }
                    
                    if (password !== confirmPassword) {
                        showAlert('كلمة المرور غير متطابقة', 'error');
                        return;
                    }
                    
                    const existingUser = users.find(u => u.phone === phone);
                    if (existingUser) {
                        showAlert('رقم الجوال مسجل مسبقاً', 'error');
                        return;
                    }
                    
                    const newUser = {
                        id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 2,
                        name: name,
                        phone: phone,
                        department: "غير محدد",
                        password: password,
                        role: "employee",
                        rank: "موظف عادي",
                        rankHistory: [{
                            rank: "موظف عادي",
                            date: new Date().toISOString(),
                            reason: "تعيين أولي"
                        }],
                        permissions: rolePermissions.employee.permissions,
                        createdAt: new Date().toISOString()
                    };
                    
                    users.push(newUser);
                    saveData();
                    
                    // إشعار بإضافة مستخدم جديد
                    if (currentUser) {
                        showNotification(
                            'إضافة موظف جديد',
                            `قام ${currentUser.name} بإضافة الموظف الجديد ${name}`,
                            'user',
                            true
                        );
                    }
                    
                    document.getElementById('registerName').value = '';
                    document.getElementById('registerPhone').value = '';
                    document.getElementById('registerPassword').value = '';
                    document.getElementById('registerConfirmPassword').value = '';
                    
                    closeModal('registerModal');
                    showToast('تم إنشاء الحساب بنجاح!', 'success');
                    
                    if (currentUser && currentUser.role === 'admin') {
                        loadAdminUsersTable();
                        updateAdminStats();
                    }
                } catch (error) {
                    console.error('خطأ في إنشاء الحساب:', error);
                    showAlert('حدث خطأ في إنشاء الحساب', 'error');
                } finally {
                    showLoading(false);
                }
            }, 500);
        }
        
        function forgotPassword() {
            showLoading(true);
            
            const phone = document.getElementById('forgotPhone').value.trim();
            
            setTimeout(() => {
                try {
                    const user = users.find(u => u.phone === phone);
                    
                    if (user) {
                        closeModal('forgotModal');
                        document.getElementById('forgotPhone').value = '';
                        showAlert(`كلمة المرور لحساب ${user.name}: ${user.password}`, 'info');
                    } else {
                        showAlert('رقم الجوال غير مسجل في النظام', 'error');
                    }
                } catch (error) {
                    console.error('خطأ في استعادة كلمة المرور:', error);
                    showAlert('حدث خطأ في استعادة كلمة المرور', 'error');
                } finally {
                    showLoading(false);
                }
            }, 500);
        }
        
        function logout() {
            if (confirm('هل تريد تسجيل الخروج من النظام؟')) {
                // إشعار بتسجيل الخروج
                if (currentUser) {
                    showNotification(
                        'تسجيل خروج',
                        `قام ${currentUser.name} بتسجيل الخروج من النظام`,
                        'logout',
                        true
                    );
                }
                
                currentUser = null;
                currentSession = null;
                localStorage.removeItem('currentUser');
                document.getElementById('userPanel').classList.add('hidden');
                document.getElementById('adminPanel').classList.add('hidden');
                document.getElementById('mainPage').classList.remove('hidden');
                showToast('تم تسجيل الخروج بنجاح', 'success');
            }
        }

        // ===== دوال إدارة الصلاحيات =====
        function checkPermission(permissionKey) {
            if (!currentUser || !currentUser.permissions) return false;
            return currentUser.permissions[permissionKey] === true;
        }
        
        function updateUserInterface() {
            if (!currentUser) return;
            
            const roleInfo = getRoleInfo(currentUser.role);
            document.getElementById('userRoleBadge').textContent = roleInfo.name;
            document.getElementById('userRoleBadge').className = `role-badge ${roleInfo.badgeClass}`;
            document.getElementById('userRoleDisplay').textContent = roleInfo.name;
            document.getElementById('userRoleDisplay').className = `role-badge ${roleInfo.badgeClass}`;
            
            document.getElementById('userRankName').textContent = currentUser.rank || roleInfo.name;
            
            document.getElementById('attendanceSection').classList.toggle('hidden', !checkPermission('attendance'));
            document.getElementById('leaveRequestSection').classList.toggle('hidden', !checkPermission('leave'));
            document.getElementById('resignRequestSection').classList.toggle('hidden', !checkPermission('resign'));
            document.getElementById('attendanceHistorySection').classList.toggle('hidden', !checkPermission('viewHistory'));
            document.getElementById('userStatsSection').classList.toggle('hidden', !checkPermission('viewStats'));
        }
        
        function updateMyRequestsCount() {
            if (!currentUser) return;
            
            const myLeaves = requests.filter(r => r.userId === currentUser.id && r.type === 'إجازة').length;
            const myResigns = requests.filter(r => r.userId === currentUser.id && r.type === 'استقالة').length;
            
            document.getElementById('myLeaveCount').textContent = `${myLeaves} طلب`;
            document.getElementById('myResignCount').textContent = `${myResigns} طلب`;
        }
        
        function showMyRequests(type) {
            const content = document.getElementById('myRequestsContent');
            let html = '';
            
            if (type === 'الاجازات') {
                const myLeaves = requests.filter(r => r.userId === currentUser.id && r.type === 'إجازة')
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                
                html = `<h4 class="font-bold mb-3 text-gray-800 dark:text-white">طلبات الإجازة:</h4>`;
                if (myLeaves.length === 0) {
                    html += '<p class="text-gray-500 dark:text-gray-400 text-center py-4">لا توجد طلبات إجازة</p>';
                } else {
                    myLeaves.forEach(request => {
                        const date = new Date(request.timestamp);
                        const statusBadge = request.status === 'معلق' ? 
                            '<span class="badge badge-warning">معلق</span>' : 
                            request.status === 'مقبول' ? 
                            '<span class="badge badge-success">مقبول</span>' : 
                            '<span class="badge badge-danger">مرفوض</span>';
                        
                        html += `
                        <div class="border-b py-3 border-gray-200 dark:border-gray-700">
                            <div class="flex justify-between items-center">
                                <div class="text-gray-800 dark:text-white">
                                    <p><strong>التاريخ:</strong> ${date.toLocaleDateString('ar-SA')}</p>
                                    <p><strong>المدة:</strong> ${request.duration}</p>
                                    <p><strong>السبب:</strong> ${request.reason}</p>
                                </div>
                                <div>
                                    ${statusBadge}
                                </div>
                            </div>
                        </div>
                        `;
                    });
                }
            }
            else if (type === 'الاستقالات') {
                const myResigns = requests.filter(r => r.userId === currentUser.id && r.type === 'استقالة')
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                
                html = `<h4 class="font-bold mb-3 text-gray-800 dark:text-white">طلبات الاستقالة:</h4>`;
                if (myResigns.length === 0) {
                    html += '<p class="text-gray-500 dark:text-gray-400 text-center py-4">لا توجد طلبات استقالة</p>';
                } else {
                    myResigns.forEach(request => {
                        const date = new Date(request.timestamp);
                        const statusBadge = request.status === 'معلق' ? 
                            '<span class="badge badge-warning">معلق</span>' : 
                            request.status === 'مقبول' ? 
                            '<span class="badge badge-success">مقبول</span>' : 
                            '<span class="badge badge-danger">مرفوض</span>';
                        
                        html += `
                        <div class="border-b py-3 border-gray-200 dark:border-gray-700">
                            <div class="flex justify-between items-center">
                                <div class="text-gray-800 dark:text-white">
                                    <p><strong>التاريخ:</strong> ${date.toLocaleDateString('ar-SA')}</p>
                                    <p><strong>تاريخ إنهاء العمل:</strong> ${request.endDate}</p>
                                    <p><strong>السبب:</strong> ${request.reason}</p>
                                </div>
                                <div>
                                    ${statusBadge}
                                </div>
                            </div>
                        </div>
                        `;
                    });
                }
            }
            
            content.innerHTML = html;
        }

        // ===== دوال إدارة الحضور =====
        function attendanceLogin() {
            if (currentSession) {
                alert('أنت مسجل دخول بالفعل!');
                return;
            }
            
            if (!checkPermission('attendance')) {
                alert('ليس لديك صلاحية لتسجيل الحضور');
                return;
            }
            
            openModal('confirmLoginModal');
        }
        
        function confirmAttendanceLogin() {
            showLoading(true);
            
            setTimeout(() => {
                try {
                    const newSession = {
                        id: sessions.length > 0 ? Math.max(...sessions.map(s => s.id)) + 1 : 1,
                        userId: currentUser.id,
                        loginTime: new Date().toISOString(),
                        logoutTime: null,
                        totalMinutes: 0,
                        report: ''
                    };
                    
                    sessions.push(newSession);
                    currentSession = newSession;
                    saveData();
                    
                    // إشعار بتسجيل الحضور
                    showNotification(
                        'تسجيل دخول للحضور',
                        `قام ${currentUser.name} بتسجيل الدخول (الحضور)`,
                        'login',
                        true
                    );
                    
                    updateUserPanel();
                    
                    closeModal('confirmLoginModal');
                    showToast('تم تسجيل الدخول بنجاح!', 'success');
                } catch (error) {
                    console.error('خطأ في تسجيل الدخول للحضور:', error);
                    showAlert('حدث خطأ في تسجيل الدخول', 'error');
                } finally {
                    showLoading(false);
                }
            }, 500);
        }
        
        document.getElementById('logoutForm').addEventListener('submit', function(e) {
            e.preventDefault();
            attendanceLogout();
        });
        
        function attendanceLogout() {
            showLoading(true);
            
            const report = document.getElementById('logoutReport').value.trim();
            
            setTimeout(() => {
                try {
                    if (!report) {
                        alert('يرجى كتابة تقرير العمل اليومي');
                        return;
                    }
                    
                    const loginTime = new Date(currentSession.loginTime);
                    const logoutTime = new Date();
                    const duration = Math.floor((logoutTime - loginTime) / 60000);
                    
                    const sessionIndex = sessions.findIndex(s => s.id === currentSession.id);
                    if (sessionIndex !== -1) {
                        sessions[sessionIndex].logoutTime = logoutTime.toISOString();
                        sessions[sessionIndex].totalMinutes = duration;
                        sessions[sessionIndex].report = report;
                    }
                    
                    logs.push({
                        id: logs.length + 1,
                        userId: currentUser.id,
                        username: currentUser.name,
                        action: 'logout',
                        timestamp: new Date().toISOString(),
                        report: report,
                        duration: duration
                    });
                    
                    saveData();
                    
                    // إشعار بتسجيل الخروج
                    showNotification(
                        'تسجيل خروج من الحضور',
                        `قام ${currentUser.name} بتسجيل الخروج (الحضور) - المدة: ${Math.floor(duration/60)}:${(duration%60).toString().padStart(2,'0')}`,
                        'logout',
                        true
                    );
                    
                    currentSession = null;
                    updateUserPanel();
                    
                    closeModal('logoutModal');
                    document.getElementById('logoutReport').value = '';
                    showToast('تم تسجيل الخروج بنجاح!', 'success');
                } catch (error) {
                    console.error('خطأ في تسجيل الخروج:', error);
                    showAlert('حدث خطأ في تسجيل الخروج', 'error');
                } finally {
                    showLoading(false);
                }
            }, 500);
        }

        // ===== دوال إدارة الطلبات =====
        document.getElementById('leaveForm').addEventListener('submit', function(e) {
            e.preventDefault();
            submitLeaveRequest();
        });
        
        function submitLeaveRequest() {
            if (!checkPermission('leave')) {
                alert('ليس لديك صلاحية لتقديم طلبات إجازة');
                return;
            }
            
            showLoading(true);
            
            const reason = document.getElementById('leaveReason').value.trim();
            const duration = document.getElementById('leaveDuration').value.trim();
            const startDate = document.getElementById('leaveStartDate').value;
            
            setTimeout(() => {
                try {
                    if (!reason || !duration || !startDate) {
                        alert('يرجى ملء جميع الحقول');
                        return;
                    }
                    
                    const newRequest = {
                        id: requests.length > 0 ? Math.max(...requests.map(r => r.id)) + 1 : 1,
                        userId: currentUser.id,
                        username: currentUser.name,
                        department: currentUser.department,
                        type: 'إجازة',
                        reason: reason,
                        duration: duration,
                        startDate: startDate,
                        status: 'معلق',
                        timestamp: new Date().toISOString()
                    };
                    
                    requests.push(newRequest);
                    saveData();
                    
                    // إشعار بطلب إجازة
                    showNotification(
                        'طلب إجازة جديد',
                        `قدم ${currentUser.name} طلب إجازة: ${reason}`,
                        'request',
                        true
                    );
                    
                    closeModal('leaveModal');
                    
                    document.getElementById('leaveReason').value = '';
                    document.getElementById('leaveDuration').value = '';
                    
                    showToast('تم تقديم طلب الإجازة بنجاح!', 'success');
                    
                    updateMyRequestsCount();
                    
                    if (currentUser && currentUser.role === 'admin') {
                        updateAdminStats();
                        loadAdminRequestsTable();
                    }
                } catch (error) {
                    console.error('خطأ في تقديم طلب الإجازة:', error);
                    showAlert('حدث خطأ في تقديم طلب الإجازة', 'error');
                } finally {
                    showLoading(false);
                }
            }, 500);
        }
        
        document.getElementById('resignForm').addEventListener('submit', function(e) {
            e.preventDefault();
            submitResignRequest();
        });
        
        function submitResignRequest() {
            if (!checkPermission('resign')) {
                alert('ليس لديك صلاحية لتقديم طلبات استقالة');
                return;
            }
            
            showLoading(true);
            
            const reason = document.getElementById('resignReason').value.trim();
            const endDate = document.getElementById('resignEndDate').value;
            
            setTimeout(() => {
                try {
                    if (!reason || !endDate) {
                        alert('يرجى ملء جميع الحقول');
                        return;
                    }
                    
                    const newRequest = {
                        id: requests.length > 0 ? Math.max(...requests.map(r => r.id)) + 1 : 1,
                        userId: currentUser.id,
                        username: currentUser.name,
                        department: currentUser.department,
                        type: 'استقالة',
                        reason: reason,
                        endDate: endDate,
                        status: 'معلق',
                        timestamp: new Date().toISOString()
                    };
                    
                    requests.push(newRequest);
                    saveData();
                    
                    // إشعار بطلب استقالة
                    showNotification(
                        'طلب استقالة جديد',
                        `قدم ${currentUser.name} طلب استقالة`,
                        'request',
                        true
                    );
                    
                    closeModal('resignModal');
                    
                    document.getElementById('resignReason').value = '';
                    
                    showToast('تم تقديم طلب الاستقالة بنجاح!', 'success');
                    
                    updateMyRequestsCount();
                    
                    if (currentUser && currentUser.role === 'admin') {
                        updateAdminStats();
                        loadAdminRequestsTable();
                    }
                } catch (error) {
                    console.error('خطأ في تقديم طلب الاستقالة:', error);
                    showAlert('حدث خطأ في تقديم طلب الاستقالة', 'error');
                } finally {
                    showLoading(false);
                }
            }, 500);
        }

        // ===== دوال تحديث واجهة المستخدم =====
        function updateUserPanel() {
            if (!currentUser) return;
            
            document.getElementById('userGreeting').textContent = `مرحباً ${currentUser.name}`;
            document.getElementById('userDisplayName').textContent = currentUser.name;
            document.getElementById('userDisplayDepartment').textContent = currentUser.department;
            document.getElementById('userDisplayPhone').textContent = currentUser.phone;
            
            const statusIcon = document.getElementById('userStatusIcon');
            const statusText = document.getElementById('userStatusText');
            const loginBtn = document.getElementById('attendanceLoginBtn');
            const logoutBtn = document.getElementById('attendanceLogoutBtn');
            
            if (currentSession) {
                statusIcon.innerHTML = '<i class="fas fa-check-circle text-green-500"></i>';
                statusText.textContent = 'مسجل دخول';
                statusText.className = 'badge badge-success';
                loginBtn.disabled = true;
                logoutBtn.disabled = false;
            } else {
                statusIcon.innerHTML = '<i class="fas fa-times-circle text-red-500"></i>';
                statusText.textContent = 'غير مسجل';
                statusText.className = 'badge badge-danger';
                loginBtn.disabled = false;
                logoutBtn.disabled = true;
            }
            
            updateUserInterface();
            updateUserStats();
            updateUserAttendanceTable();
            updateCurrentTime();
            updateMyRequestsCount();
        }
        
        function updateUserStats() {
            try {
                const userSessions = sessions.filter(s => s.userId === currentUser.id && s.logoutTime);
                
                const uniqueDays = new Set(userSessions.map(s => s.loginTime.split('T')[0])).size;
                const totalMinutes = userSessions.reduce((sum, session) => sum + (session.totalMinutes || 0), 0);
                const totalHours = (totalMinutes / 60).toFixed(1);
                const avgHours = uniqueDays > 0 ? (totalMinutes / uniqueDays / 60).toFixed(1) : 0;
                
                document.getElementById('userDays').textContent = uniqueDays;
                document.getElementById('userHours').textContent = totalHours;
                document.getElementById('userAvg').textContent = avgHours;
            } catch (error) {
                console.error('خطأ في تحديث إحصائيات المستخدم:', error);
            }
        }
        
        function updateUserAttendanceTable() {
            try {
                const table = document.getElementById('userAttendanceTable');
                const userSessions = sessions
                    .filter(s => s.userId === currentUser.id && s.logoutTime)
                    .sort((a, b) => new Date(b.loginTime) - new Date(a.loginTime))
                    .slice(0, 10);
                
                let html = '';
                
                if (userSessions.length === 0) {
                    html = `
                    <tr>
                        <td colspan="4" class="empty-state">
                            <i class="fas fa-history"></i>
                            <p>لا توجد سجلات حضور سابقة</p>
                        </td>
                    </tr>
                    `;
                } else {
                    userSessions.forEach(session => {
                        const loginDate = new Date(session.loginTime);
                        const logoutDate = new Date(session.logoutTime);
                        
                        const dateStr = loginDate.toLocaleDateString('ar-SA');
                        const loginTimeStr = loginDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
                        const logoutTimeStr = logoutDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
                        const durationStr = session.totalMinutes ? `${Math.floor(session.totalMinutes / 60)}:${(session.totalMinutes % 60).toString().padStart(2, '0')}` : '-';
                        
                        html += `
                        <tr>
                            <td class="text-gray-800 dark:text-white">${dateStr}</td>
                            <td class="text-gray-800 dark:text-white">${loginTimeStr}</td>
                            <td class="text-gray-800 dark:text-white">${logoutTimeStr}</td>
                            <td class="text-gray-800 dark:text-white">${durationStr}</td>
                        </tr>
                        `;
                    });
                }
                
                table.innerHTML = html;
            } catch (error) {
                console.error('خطأ في تحديث جدول الحضور:', error);
                document.getElementById('userAttendanceTable').innerHTML = `
                    <tr>
                        <td colspan="4" class="text-center text-red-500 py-4">
                            خطأ في تحميل سجلات الحضور
                        </td>
                    </tr>
                `;
            }
        }
        
        function updateCurrentTime() {
            try {
                const now = new Date();
                const timeStr = now.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                const dateStr = now.toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
                
                if (document.getElementById('currentTime')) {
                    document.getElementById('currentTime').textContent = `${dateStr} - ${timeStr}`;
                }
                if (document.getElementById('adminCurrentTime')) {
                    document.getElementById('adminCurrentTime').textContent = `${dateStr} - ${timeStr}`;
                }
            } catch (error) {
                console.error('خطأ في تحديث الوقت:', error);
            }
        }

        // ===== دوال لوحة المدير =====
        function updateAdminPanel() {
            if (!currentUser || currentUser.role !== 'admin') return;
            
            document.getElementById('adminGreeting').textContent = `مرحباً ${currentUser.name}`;
            
            updateAdminStats();
            loadAdminUsersTable();
            loadAdminAttendanceTable();
            loadAdminRequestsTable();
            loadReports();
            loadRolesList();
            loadNotificationsHistory();
        }
        
        function updateAdminStats() {
            try {
                const totalUsers = users.filter(u => u.id !== currentUser?.id).length;
                const activeUsers = sessions.filter(s => !s.logoutTime).length;
                const pendingRequests = requests.filter(r => r.status === 'معلق').length;
                
                document.getElementById('adminTotalUsers').textContent = totalUsers;
                document.getElementById('adminActiveUsers').textContent = activeUsers;
                document.getElementById('adminPendingRequests').textContent = pendingRequests;
                document.getElementById('adminRankChanges').textContent = 0;
            } catch (error) {
                console.error('خطأ في تحديث إحصائيات المدير:', error);
            }
        }
        
        function showAdminTab(tabId) {
            try {
                document.querySelectorAll('.tab-content').forEach(tab => {
                    tab.classList.remove('active');
                });
                document.querySelectorAll('.tab-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                
                document.getElementById(tabId + 'Tab').classList.add('active');
                event.target.classList.add('active');
                
                if (tabId === 'users') {
                    loadAdminUsersTable();
                } else if (tabId === 'roles') {
                    loadRolesList();
                } else if (tabId === 'attendance') {
                    loadAdminAttendanceTable();
                } else if (tabId === 'requests') {
                    loadAdminRequestsTable();
                } else if (tabId === 'reports') {
                    loadReports();
                } else if (tabId === 'notifications') {
                    loadNotificationsHistory();
                }
            } catch (error) {
                console.error('خطأ في تبديل تبويبات المدير:', error);
            }
        }
        
        function loadAdminUsersTable() {
            try {
                const table = document.getElementById('adminUsersTable');
                const searchTerm = document.getElementById('searchUsers')?.value.toLowerCase() || '';
                
                let filteredUsers = users;
                
                if (searchTerm) {
                    filteredUsers = filteredUsers.filter(user => 
                        user.name.toLowerCase().includes(searchTerm) ||
                        user.phone.includes(searchTerm) ||
                        (user.department && user.department.toLowerCase().includes(searchTerm)) ||
                        (user.role && user.role.toLowerCase().includes(searchTerm))
                    );
                }
                
                let html = '';
                
                if (filteredUsers.length === 0) {
                    html = `
                    <tr>
                        <td colspan="7" class="empty-state">
                            <i class="fas fa-users"></i>
                            <p>لا يوجد موظفين مسجلين</p>
                            <p class="text-sm text-gray-500">${searchTerm ? 'لم يتم العثور على نتائج للبحث' : 'قم بإضافة أول موظف'}</p>
                            ${!searchTerm ? `
                            <button onclick="openModal('registerModal')" class="btn btn-success mt-2">
                                <i class="fas fa-user-plus ml-2"></i> إضافة أول موظف
                            </button>
                            ` : ''}
                        </td>
                    </tr>
                    `;
                } else {
                    filteredUsers.forEach(user => {
                        const roleInfo = getRoleInfo(user.role);
                        const isActive = sessions.some(s => s.userId === user.id && !s.logoutTime);
                        const statusBadge = isActive ? 
                            '<span class="badge badge-success">نشط</span>' : 
                            '<span class="badge badge-secondary">غير نشط</span>';
                        
                        const userPermissions = user.permissions || roleInfo.permissions;
                        const grantedPermissions = Object.values(userPermissions).filter(p => p === true).length;
                        const totalPermissions = Object.keys(userPermissions).length;
                        
                        html += `
                        <tr>
                            <td class="text-gray-800 dark:text-white">${user.name}</td>
                            <td><span class="role-badge ${roleInfo.badgeClass}">${roleInfo.name}</span></td>
                            <td class="text-gray-800 dark:text-white">${user.rank || roleInfo.name}</td>
                            <td class="text-gray-800 dark:text-white">${user.phone}</td>
                            <td>${statusBadge}</td>
                            <td class="text-gray-800 dark:text-white">
                                <span class="text-sm">${grantedPermissions}/${totalPermissions}</span>
                                <button onclick="viewUserPermissions(${user.id})" class="btn btn-info btn-sm mr-2">
                                    <i class="fas fa-eye"></i>
                                </button>
                            </td>
                            <td>
                                <button onclick="openEditPermissions(${user.id})" class="btn btn-primary btn-sm mr-2">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button onclick="deleteUser(${user.id}, '${user.name.replace(/'/g, "\\'")}')" class="btn btn-danger btn-sm" ${!checkPermission('deleteUsers') || (currentUser && currentUser.id === user.id) ? 'disabled style="opacity:0.5;"' : ''}>
                                    <i class="fas fa-trash"></i>
                                </button>
                            </td>
                        </tr>
                        `;
                    });
                }
                
                table.innerHTML = html;
            } catch (error) {
                console.error('خطأ في تحميل جدول المستخدمين:', error);
                document.getElementById('adminUsersTable').innerHTML = `
                    <tr>
                        <td colspan="7" class="text-center text-red-500 py-4">
                            خطأ في تحميل بيانات المستخدمين
                        </td>
                    </tr>
                `;
            }
        }
        
function viewUserPermissions(userId) {
    try {
        const user = users.find(u => u.id === userId);
        if (!user) return;
        
        const roleInfo = getRoleInfo(user.role);
        const permissions = user.permissions || roleInfo.permissions;
        
        let html = `
            <h4 class="font-bold mb-2">${user.name}</h4>
            <p><strong>الدور:</strong> ${roleInfo.name}</p>
            <p><strong>الرتبة:</strong> ${user.rank || roleInfo.name}</p>
            <p><strong>القسم:</strong> ${user.department || 'غير محدد'}</p>
            <p><strong>رقم الجوال:</strong> ${user.phone}</p>
            <p><strong>رقم IBAN:</strong> ${user.iban || 'غير محدد'}</p>
            <p><strong>رقم الهوية:</strong> ${user.nationalId || 'غير محدد'}</p>
            <p><strong>اسم البنك:</strong> ${user.bankName || 'غير محدد'}</p>
            <hr class="my-3">
            <p><strong>الصلاحيات الممنوحة:</strong></p>
            <ul class="list-disc pr-5 mt-2">
        `;
        
        for (const key in permissionNames) {
            if (permissions[key]) {
                html += `<li class="text-green-600">✓ ${permissionNames[key]}</li>`;
            } else {
                html += `<li class="text-gray-400">✗ ${permissionNames[key]}</li>`;
            }
        }
        
        html += `</ul>`;
        
        document.getElementById('requestDetailsTitle').textContent = `صلاحيات الموظف: ${user.name}`;
        document.getElementById('requestDetailsContent').innerHTML = html;
        openModal('requestDetailsModal');
    } catch (error) {
        console.error('خطأ في عرض صلاحيات المستخدم:', error);
        alert('حدث خطأ في عرض الصلاحيات');
    }
}        
        function openEditPermissions(userId) {
            try {
                userId = parseInt(userId);
                
                const user = users.find(u => u.id === userId);
                
                if (!user) {
                    alert('المستخدم غير موجود');
                    return;
                }
                
                userToEditPermissions = userId;
                document.getElementById('editUserName').textContent = user.name;
                
                const roleInfo = getRoleInfo(user.role);
                document.getElementById('editUserRole').textContent = roleInfo.name;
                document.getElementById('editUserRole').className = `badge badge-info`;
                
                editingPermissions = {...user.permissions};
                
                let html = '';
                
                for (const key in permissionNames) {
                    const hasPermission = editingPermissions[key] === true;
                    const permissionName = permissionNames[key];
                    
                    html += `
                    <div class="permission-item">
                        <div class="permission-label text-gray-800 dark:text-white">
                            ${permissionName}
                        </div>
                        <div class="permission-buttons">
                            <button onclick="togglePermission('${key}')" 
                                    class="btn btn-success btn-sm ${hasPermission ? 'hidden' : ''}" id="addBtn_${key}">
                                <i class="fas fa-plus"></i> إضافة
                            </button>
                            <button onclick="togglePermission('${key}')" 
                                    class="btn btn-danger btn-sm ${!hasPermission ? 'hidden' : ''}" id="removeBtn_${key}">
                                <i class="fas fa-minus"></i> إزالة
                            </button>
                        </div>
                    </div>
                    `;
                }
                
                document.getElementById('permissionsList').innerHTML = html;
                openModal('editPermissionsModal');
            } catch (error) {
                console.error('خطأ في فتح تعديل الصلاحيات:', error);
                alert('حدث خطأ في فتح صفحة تعديل الصلاحيات');
            }
        }
        
        function togglePermission(permissionKey) {
            try {
                editingPermissions[permissionKey] = !editingPermissions[permissionKey];
                
                const addBtn = document.getElementById(`addBtn_${permissionKey}`);
                const removeBtn = document.getElementById(`removeBtn_${permissionKey}`);
                
                if (editingPermissions[permissionKey]) {
                    addBtn.classList.add('hidden');
                    removeBtn.classList.remove('hidden');
                } else {
                    removeBtn.classList.add('hidden');
                    addBtn.classList.remove('hidden');
                }
            } catch (error) {
                console.error('خطأ في تبديل الصلاحية:', error);
            }
        }
        
        function savePermissions() {
            if (!userToEditPermissions) return;
            
            showLoading(true);
            
            setTimeout(() => {
                try {
                    const userIndex = users.findIndex(u => u.id === userToEditPermissions);
                    if (userIndex !== -1) {
                        users[userIndex].permissions = editingPermissions;
                        
                        let newRole = 'employee';
                        
                        if (editingPermissions.addUsers && editingPermissions.editPermissions && 
                            editingPermissions.processRequests && editingPermissions.viewReports) {
                            newRole = 'admin';
                        } else if (editingPermissions.processRequests && editingPermissions.viewReports) {
                            newRole = 'manager';
                        } else if (editingPermissions.viewTeamAttendance && editingPermissions.viewTeamRequests) {
                            newRole = 'supervisor';
                        }
                        
                        users[userIndex].role = newRole;
                        
                        saveData();
                        
                        // إشعار بتعديل الصلاحيات
                        if (currentUser) {
                            showNotification(
                                'تعديل صلاحيات',
                                `قام ${currentUser.name} بتعديل صلاحيات الموظف ${users[userIndex].name}`,
                                'admin',
                                true
                            );
                        }
                        
                        if (currentUser && currentUser.id === userToEditPermissions) {
                            currentUser = users[userIndex];
                            localStorage.setItem('currentUser', JSON.stringify(currentUser));
                            updateUserInterface();
                        }
                        
                        loadAdminUsersTable();
                        
                        closeModal('editPermissionsModal');
                        showToast('تم تحديث صلاحيات الموظف بنجاح!', 'success');
                    }
                } catch (error) {
                    console.error('خطأ في حفظ الصلاحيات:', error);
                    showAlert('حدث خطأ في حفظ الصلاحيات', 'error');
                } finally {
                    showLoading(false);
                }
            }, 500);
        }
        
        function loadAdminAttendanceTable() {
            try {
                const table = document.getElementById('adminAttendanceTable');
                const allSessions = sessions
                    .sort((a, b) => new Date(b.loginTime) - new Date(a.loginTime));
                
                let html = '';
                
                if (allSessions.length === 0) {
                    html = `
                    <tr>
                        <td colspan="8" class="empty-state">
                            <i class="fas fa-history"></i>
                            <p>لا توجد سجلات حضور</p>
                            <p class="text-sm text-gray-500">سيظهر هنا سجلات الدخول والخروج للموظفين</p>
                        </td>
                    </tr>
                    `;
                } else {
                    allSessions.forEach(session => {
                        const user = users.find(u => u.id === session.userId);
                        if (!user) return;
                        
                        const roleInfo = getRoleInfo(user.role);
                        const loginDate = new Date(session.loginTime);
                        const logoutDate = session.logoutTime ? new Date(session.logoutTime) : null;
                        
                        const dateStr = loginDate.toLocaleDateString('ar-SA');
                        const loginTimeStr = loginDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
                        const logoutTimeStr = logoutDate ? logoutDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) : '-';
                        const durationStr = session.totalMinutes ? `${Math.floor(session.totalMinutes / 60)}:${(session.totalMinutes % 60).toString().padStart(2, '0')}` : '-';
                        const reportShort = session.report ? (session.report.length > 30 ? session.report.substring(0, 30) + '...' : session.report) : '-';
                        
                        let statusBadge = session.logoutTime ? 
                            '<span class="badge badge-success">مكتمل</span>' : 
                            '<span class="badge badge-warning">قيد العمل</span>';
                        
                        html += `
                        <tr>
                            <td class="text-gray-800 dark:text-white">${user.name}</td>
                            <td class="text-gray-800 dark:text-white">${user.rank || roleInfo.name}</td>
                            <td class="text-gray-800 dark:text-white">${dateStr}</td>
                            <td class="text-gray-800 dark:text-white">${loginTimeStr}</td>
                            <td class="text-gray-800 dark:text-white">${logoutTimeStr}</td>
                            <td class="text-gray-800 dark:text-white">${durationStr}</td>
                            <td class="text-gray-800 dark:text-white">
                                ${reportShort && reportShort !== '-' ? `
                                <button onclick="viewReportDetails(${session.id})" class="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                                    ${reportShort}
                                </button>
                                ` : '-'}
                            </td>
                            <td>${statusBadge}</td>
                        </tr>
                        `;
                    });
                }
                
                table.innerHTML = html;
            } catch (error) {
                console.error('خطأ في تحميل جدول الحضور:', error);
                document.getElementById('adminAttendanceTable').innerHTML = `
                    <tr>
                        <td colspan="8" class="text-center text-red-500 py-4">
                            خطأ في تحميل سجلات الحضور
                        </td>
                    </tr>
                `;
            }
        }
        
        function viewReportDetails(sessionId) {
            try {
                const session = sessions.find(s => s.id === sessionId);
                if (!session) return;
                
                const user = users.find(u => u.id === session.userId);
                const loginDate = new Date(session.loginTime);
                const logoutDate = session.logoutTime ? new Date(session.logoutTime) : null;
                
                let html = `
                    <p><strong>الموظف:</strong> ${user?.name || 'غير معروف'}</p>
                    <p><strong>الرتبة:</strong> ${user?.rank || 'غير محدد'}</p>
                    <p><strong>تاريخ:</strong> ${loginDate.toLocaleDateString('ar-SA')}</p>
                    <p><strong>وقت الدخول:</strong> ${loginDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</p>
                    <p><strong>وقت الخروج:</strong> ${logoutDate ? logoutDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) : 'لم يسجل خروج'}</p>
                    <p><strong>المدة:</strong> ${session.totalMinutes ? `${Math.floor(session.totalMinutes / 60)} ساعة و ${session.totalMinutes % 60} دقيقة` : '-'}</p>
                    <hr class="my-3">
                    <p><strong>تقرير العمل:</strong></p>
                    <p class="mt-2">${session.report || 'لا يوجد تقرير'}</p>
                `;
                
                document.getElementById('reportDetailsContent').innerHTML = html;
                openModal('reportDetailsModal');
            } catch (error) {
                console.error('خطأ في عرض تفاصيل التقرير:', error);
                alert('حدث خطأ في عرض التقرير');
            }
        }
        
        function loadAdminRequestsTable() {
            try {
                const table = document.getElementById('adminRequestsTable');
                const allRequests = requests
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                
                let html = '';
                
                if (allRequests.length === 0) {
                    html = `
                    <tr>
                        <td colspan="7" class="empty-state">
                            <i class="fas fa-file-alt"></i>
                            <p>لا توجد طلبات</p>
                            <p class="text-sm text-gray-500">ستظهر هنا طلبات الإجازة والاستقالة من الموظفين</p>
                        </td>
                    </tr>
                    `;
                } else {
                    allRequests.forEach(request => {
                        const user = users.find(u => u.id === request.userId);
                        const roleInfo = user ? getRoleInfo(user.role) : getRoleInfo('employee');
                        
                        const date = new Date(request.timestamp);
                        const dateStr = date.toLocaleDateString('ar-SA');
                        
                        let statusBadge = '';
                        if (request.status === 'معلق') {
                            statusBadge = '<span class="badge badge-warning">معلق</span>';
                        } else if (request.status === 'مقبول') {
                            statusBadge = '<span class="badge badge-success">مقبول</span>';
                        } else {
                            statusBadge = '<span class="badge badge-danger">مرفوض</span>';
                        }
                        
                        const reasonShort = request.reason.length > 30 ? request.reason.substring(0, 30) + '...' : request.reason;
                        
                        let actionBtn = '';
                        if (request.status === 'معلق') {
                            actionBtn = `
                                <button onclick="viewRequestDetails(${request.id})" class="btn btn-primary btn-sm mr-2">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button onclick="processUserRequest(${request.id})" class="btn btn-warning btn-sm">
                                    معالجة
                                </button>
                            `;
                        } else {
                            actionBtn = `
                                <button onclick="viewRequestDetails(${request.id})" class="btn btn-primary btn-sm">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <span class="text-gray-500 dark:text-gray-400 text-sm">تمت المعالجة</span>
                            `;
                        }
                        
                        html += `
                        <tr>
                            <td class="text-gray-800 dark:text-white">${request.username}</td>
                            <td class="text-gray-800 dark:text-white">${user?.rank || roleInfo.name}</td>
                            <td class="text-gray-800 dark:text-white">${request.type}</td>
                            <td class="text-gray-800 dark:text-white" title="${request.reason}">${reasonShort}</td>
                            <td class="text-gray-800 dark:text-white">${dateStr}</td>
                            <td>${statusBadge}</td>
                            <td>${actionBtn}</td>
                        </tr>
                        `;
                    });
                }
                









                table.innerHTML = html;
            } catch (error) {
                console.error('خطأ في تحميل جدول الطلبات:', error);
                document.getElementById('adminRequestsTable').innerHTML = `
                    <tr>
                        <td colspan="7" class="text-center text-red-500 py-4">
                            خطأ في تحميل طلبات الموظفين
                        </td>
                    </tr>
                `;
            }
        }








        
        
        function viewRequestDetails(requestId) {
            try {
                const request = requests.find(r => r.id === requestId);
                if (!request) return;
                
                const date = new Date(request.timestamp);
                const dateStr = date.toLocaleDateString('ar-SA') + ' ' + 
                               date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
                
                let details = '';
                if (request.type === 'إجازة') {
                    details = `
                        <p><strong>نوع الطلب:</strong> ${request.type}</p>
                        <p><strong>الموظف:</strong> ${request.username}</p>
                        <p><strong>القسم:</strong> ${request.department}</p>
                        <p><strong>سبب الإجازة:</strong> ${request.reason}</p>
                        <p><strong>المدة:</strong> ${request.duration}</p>
                        <p><strong>تاريخ البدء:</strong> ${request.startDate}</p>
                        <p><strong>تاريخ الطلب:</strong> ${dateStr}</p>
                        <p><strong>الحالة:</strong> ${request.status}</p>
                    `;
                } else if (request.type === 'استقالة') {
                    details = `
                        <p><strong>نوع الطلب:</strong> ${request.type}</p>
                        <p><strong>الموظف:</strong> ${request.username}</p>
                        <p><strong>القسم:</strong> ${request.department}</p>
                        <p><strong>سبب الاستقالة:</strong> ${request.reason}</p>
                        <p><strong>تاريخ إنهاء العمل:</strong> ${request.endDate}</p>
                        <p><strong>تاريخ الطلب:</strong> ${dateStr}</p>
                        <p><strong>الحالة:</strong> ${request.status}</p>
                    `;
                }
                
                document.getElementById('requestDetailsTitle').textContent = `تفاصيل الطلب`;
                document.getElementById('requestDetailsContent').innerHTML = details;
                openModal('requestDetailsModal');
            } catch (error) {
                console.error('خطأ في عرض تفاصيل الطلب:', error);
                alert('حدث خطأ في عرض تفاصيل الطلب');
            }
        }
        
        function filterRequests() {
            try {
                const typeFilter = document.getElementById('filterRequestType').value;
                const statusFilter = document.getElementById('filterRequestStatus').value;
                const rows = document.querySelectorAll('#adminRequestsTable tr');
                
                rows.forEach(row => {
                    if (row.cells.length < 7) return;
                    
                    const type = row.cells[2].textContent;
                    const status = row.cells[5].querySelector('span')?.textContent || '';
                    
                    const typeMatch = !typeFilter || type === typeFilter;
                    const statusMatch = !statusFilter || status === statusFilter;
                    
                    row.style.display = (typeMatch && statusMatch) ? '' : 'none';
                });
            } catch (error) {
                console.error('خطأ في تصفية الطلبات:', error);
            }
        }
        
        function processUserRequest(requestId) {
            try {
                requestToProcess = requestId;
                const request = requests.find(r => r.id === requestId);
                if (!request) return;
                
                document.getElementById('processMessage').textContent = `معالجة طلب ${request.type} للموظف "${request.username}"`;
                openModal('processModal');
            } catch (error) {
                console.error('خطأ في معالجة الطلب:', error);
                alert('حدث خطأ في معالجة الطلب');
            }
        }
        
        function showRejectReason() {
            try {
                document.getElementById('processReasonField').style.display = 'block';
            } catch (error) {
                console.error('خطأ في عرض سبب الرفض:', error);
            }
        }
        
        function processRequest(status) {
            if (!requestToProcess) return;
            
            showLoading(true);
            
            setTimeout(() => {
                try {
                    const requestIndex = requests.findIndex(r => r.id === requestToProcess);
                    if (requestIndex !== -1) {
                        requests[requestIndex].status = status;
                        
                        if (status === 'مرفوض') {
                            const rejectReason = document.getElementById('rejectReason').value.trim();
                            if (rejectReason) {
                                requests[requestIndex].rejectReason = rejectReason;
                            }
                        }
                        
                        saveData();
                        
                        // إشعار بمعالجة الطلب
                        const request = requests[requestIndex];
                        showNotification(
                            'معالجة طلب',
                            `تم ${status === 'مقبول' ? 'قبول' : 'رفض'} طلب ${request.type} للموظف ${request.username}`,
                            'admin',
                            true
                        );
                        
                        loadAdminRequestsTable();
                        updateAdminStats();
                        
                        closeModal('processModal');
                        showToast(`تم ${status === 'مقبول' ? 'قبول' : 'رفض'} الطلب بنجاح!`, 'success');
                    }
                } catch (error) {
                    console.error('خطأ في معالجة الطلب:', error);
                    showAlert('حدث خطأ في معالجة الطلب', 'error');
                } finally {
                    showLoading(false);
                }
            }, 500);
        }

        // ===== دوال إدارة الرتب =====
        function getAllRoles() {
            return { ...rolePermissions, ...customRoles };
        }
        
        function getRoleInfo(roleKey) {
            const allRoles = getAllRoles();
            return allRoles[roleKey] || rolePermissions.employee;
        }
        
        function loadRolesList() {
            try {
                const rolesList = document.getElementById('rolesList');
                if (!rolesList) return;
                
                let html = '';
                
                const allRoles = getAllRoles();
                
                Object.entries(allRoles).forEach(([roleKey, role]) => {
                    const isSelected = currentEditingRole === roleKey;
                    const isCustom = customRoles[roleKey];
                    
                    html += `
                        <div class="role-item ${isSelected ? 'selected' : ''}" 
                             onclick="editRole('${roleKey}')">
                            <div class="flex justify-between items-center">
                                <div>
                                    <h4 class="font-bold text-lg">${role.name}</h4>
                                    <div class="flex gap-2 items-center">
                                        <p class="text-sm text-gray-500">${roleKey}</p>
                                        ${isCustom ? 
                                            '<span class="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">مخصصة</span>' : 
                                            '<span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">أساسية</span>'}
                                    </div>
                                </div>
                                <span class="${isSelected ? 'text-white' : 'text-blue-500'}">
                                    <i class="fas fa-chevron-left"></i>
                                </span>
                            </div>
                        </div>
                    `;
                });
                
                rolesList.innerHTML = html;
                
                if (!currentEditingRole && Object.keys(allRoles).length > 0) {
                    const firstRole = Object.keys(allRoles)[0];
                    editRole(firstRole);
                }
            } catch (error) {
                console.error('خطأ في تحميل قائمة الرتب:', error);
            }
        }
        
        function editRole(roleKey) {
            try {
                roleKey = roleKey.replace(/['"]/g, '');
                currentEditingRole = roleKey;
                const allRoles = getAllRoles();
                const role = allRoles[roleKey];
                
                if (!role) {
                    alert(`الرتبة ${roleKey} غير موجودة`);
                    return;
                }
                
                document.getElementById('editRoleName').value = role.name;
                document.getElementById('editingRoleTitle').textContent = `تعديل صلاحيات: ${role.name}`;
                
                let permissionsHtml = '';
                for (const key in permissionNames) {
                    const hasPermission = role.permissions ? (role.permissions[key] === true) : false;
                    permissionsHtml += `
                        <div class="flex items-center justify-between p-2 border-b border-gray-200 dark:border-gray-700">
                            <span class="text-gray-800 dark:text-white">${permissionNames[key]}</span>
                            <input type="checkbox" 
                                   id="perm_${key}" 
                                   ${hasPermission ? 'checked' : ''}
                                   class="w-5 h-5 rounded text-blue-600 dark:text-blue-400">
                        </div>
                    `;
                }
                
                document.getElementById('rolePermissionsList').innerHTML = permissionsHtml;
                
                const deleteBtn = document.getElementById('deleteRoleBtn');
                if (deleteBtn) {
                    const isCustomRole = customRoles[roleKey];
                    deleteBtn.disabled = !isCustomRole;
                    deleteBtn.title = isCustomRole ? "حذف الرتبة المخصصة" : "لا يمكن حذف الرتبة الأساسية";
                }
                
                document.querySelectorAll('#rolesList .role-item').forEach(item => {
                    item.classList.remove('selected');
                });
                
                const selectedItem = document.querySelector(`[onclick*="${roleKey}"]`);
                if (selectedItem) {
                    selectedItem.classList.add('selected');
                }
            } catch (error) {
                console.error('خطأ في editRole:', error);
                alert('حدث خطأ في تحميل الرتبة');
            }
        }
        
        function saveRolePermissions() {
            if (!currentEditingRole) return;
            
            const roleKey = currentEditingRole;
            const allRoles = getAllRoles();
            const role = allRoles[roleKey];
            
            if (!role) {
                alert('الرتبة غير موجودة');
                return;
            }
            
            for (const key in permissionNames) {
                const checkbox = document.getElementById(`perm_${key}`);
                role.permissions[key] = checkbox.checked;
            }
            
            if (rolePermissions[roleKey]) {
                rolePermissions[roleKey].permissions = { ...role.permissions };
            } else if (customRoles[roleKey]) {
                customRoles[roleKey].permissions = { ...role.permissions };
            }
            
            users.forEach(user => {
                if (user.role === roleKey) {
                    user.permissions = { ...role.permissions };
                }
            });
            
            saveData();
            
            // إشعار بتعديل الرتبة
            if (currentUser) {
                showNotification(
                    'تعديل رتبة',
                    `قام ${currentUser.name} بتعديل صلاحيات رتبة ${role.name}`,
                    'admin',
                    true
                );
            }
            
            if (currentUser && currentUser.role === roleKey) {
                currentUser.permissions = { ...role.permissions };
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                updateUserInterface();
            }
            
            showToast('تم تحديث صلاحيات الرتبة بنجاح!', 'success');
        }
        
        function deleteRole() {
            if (!currentEditingRole) return;
            
            const roleKey = currentEditingRole;
            
            if (rolePermissions[roleKey]) {
                alert('لا يمكن حذف الرتب الأساسية. يمكنك فقط تعديل صلاحياتها.');
                return;
            }
            
            if (customRoles[roleKey]) {
                if (confirm(`هل أنت متأكد من حذف الرتبة "${customRoles[roleKey].name}"؟`)) {
                    const usersWithThisRole = users.filter(u => u.role === roleKey);
                    
                    if (usersWithThisRole.length > 0) {
                        alert(`لا يمكن حذف الرتبة لأن ${usersWithThisRole.length} موظف يستخدمونها. قم بتغيير رتبتهم أولاً.`);
                        return;
                    }
                    
                    delete customRoles[roleKey];
                    currentEditingRole = null;
                    saveData();
                    
                    // إشعار بحذف الرتبة
                    if (currentUser) {
                        showNotification(
                            'حذف رتبة',
                            `قام ${currentUser.name} بحذف رتبة ${customRoles[roleKey]?.name || roleKey}`,
                            'admin',
                            true
                        );
                    }
                    
                    document.getElementById('editRoleName').value = '';
                    document.getElementById('editingRoleTitle').textContent = 'تعديل صلاحيات الرتبة';
                    document.getElementById('rolePermissionsList').innerHTML = '';
                    document.getElementById('deleteRoleBtn').disabled = true;
                    
                    loadRolesList();
                    
                    showToast('تم حذف الرتبة بنجاح!', 'success');
                }
            }
        }
        
        document.getElementById('addRoleForm').addEventListener('submit', function(e) {
            e.preventDefault();
            addNewRole();
        });
        
        function addNewRole() {
            try {
                const name = document.getElementById('newRoleName').value.trim();
                const key = document.getElementById('newRoleKey').value.trim();
                
                if (!name || !key) {
                    showAlert('يرجى ملء جميع الحقول', 'error');
                    return;
                }
                
                const allRoles = getAllRoles();
                if (allRoles[key]) {
                    showAlert('مفتاح الرتبة موجود مسبقاً', 'error');
                    return;
                }
                
                const newRole = {
                    name: name,
                    badgeClass: "role-badge-custom",
                    permissions: {
                        attendance: true,
                        leave: true,
                        resign: true,
                        viewHistory: true,
                        viewStats: true,
                        viewTeamAttendance: false,
                        viewTeamRequests: false,
                        addUsers: false,
                        editPermissions: false,
                        viewAllAttendance: false,
                        processRequests: false,
                        viewReports: false,
                        deleteUsers: false,
                        requestPromotion: false
                    }
                };
                
                customRoles[key] = newRole;
                saveData();
                
                // إشعار بإضافة رتبة جديدة
                if (currentUser) {
                    showNotification(
                        'إضافة رتبة جديدة',
                        `قام ${currentUser.name} بإضافة رتبة جديدة: ${name}`,
                        'admin',
                        true
                    );
                }
                
                document.getElementById('newRoleName').value = '';
                document.getElementById('newRoleKey').value = '';
                closeModal('addRoleModal');
                
                loadRolesList();
                
                showToast('تم إضافة الرتبة الجديدة بنجاح!', 'success');
            } catch (error) {
                console.error('خطأ في إضافة رتبة جديدة:', error);
                showAlert('حدث خطأ في إضافة الرتبة الجديدة', 'error');
            }
        }

        // ===== دوال التقارير =====
        function loadReports() {
            try {
                const userStats = users
                    .filter(u => u.role !== 'admin')
                    .map(user => {
                        const userSessions = sessions.filter(s => s.userId === user.id && s.logoutTime);
                        const totalMinutes = userSessions.reduce((sum, session) => sum + (session.totalMinutes || 0), 0);
                        return { user, totalMinutes };
                    })
                    .sort((a, b) => b.totalMinutes - a.totalMinutes)
                    .slice(0, 5);
                
                let topUsersHtml = '';
                if (userStats.length === 0) {
                    topUsersHtml = '<p class="text-gray-500 dark:text-gray-400 text-center">لا توجد بيانات عن الموظفين</p>';
                } else {
                    userStats.forEach((stat, index) => {
                        const hours = (stat.totalMinutes / 60).toFixed(1);
                        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '👤';
                        topUsersHtml += `
                        <div class="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-700">
                            <div class="text-gray-800 dark:text-white">
                                <span class="ml-2">${medal}</span>
                                <span>${stat.user.name}</span>
                                <span class="text-gray-500 dark:text-gray-400 text-sm">(${stat.user.rank})</span>
                            </div>
                            <span class="font-bold text-gray-800 dark:text-white">${hours} ساعة</span>
                        </div>
                        `;
                    });
                }
                
                document.getElementById('topEmployeesList').innerHTML = topUsersHtml;
                
                const ranks = {};
                users.forEach(user => {
                    if (user.role !== 'admin') {
                        const rank = user.rank || 'موظف عادي';
                        if (!ranks[rank]) ranks[rank] = { count: 0, hours: 0 };
                        ranks[rank].count++;
                        
                        const userSessions = sessions.filter(s => s.userId === user.id && s.logoutTime);
                        const totalMinutes = userSessions.reduce((sum, session) => sum + (session.totalMinutes || 0), 0);
                        ranks[rank].hours += totalMinutes / 60;
                    }
                });
                
                let rankStatsHtml = '';
                for (const [rank, data] of Object.entries(ranks)) {
                    rankStatsHtml += `
                    <div class="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-700">
                        <span class="text-gray-800 dark:text-white">${rank}</span>
                        <div class="flex items-center gap-2">
                            <span class="text-sm text-gray-500 dark:text-gray-400">${data.count} موظف</span>
                            <span class="font-bold text-gray-800 dark:text-white">${data.hours.toFixed(1)} ساعة</span>
                        </div>
                    </div>
                    `;
                }
                
                if (Object.keys(ranks).length === 0) {
                    rankStatsHtml = '<p class="text-gray-500 dark:text-gray-400 text-center">لا توجد بيانات عن الرتب</p>';
                }
                
                document.getElementById('rankStats').innerHTML = rankStatsHtml;
                
                const today = new Date();
                const lastWeek = new Date();
                lastWeek.setDate(lastWeek.getDate() - 7);
                
                document.getElementById('reportFromDate').value = lastWeek.toISOString().split('T')[0];
                document.getElementById('reportToDate').value = today.toISOString().split('T')[0];
                
                document.getElementById('attendanceReportResult').innerHTML = '';
            } catch (error) {
                console.error('خطأ في تحميل التقارير:', error);
            }
        }
        
        function generateAttendanceReport() {
            try {
                const fromDate = document.getElementById('reportFromDate').value;
                const toDate = document.getElementById('reportToDate').value;
                
                if (!fromDate || !toDate) {
                    alert('يرجى تحديد تاريخ البداية والنهاية');
                    return;
                }
                
                const filteredSessions = sessions.filter(s => {
                    const sessionDate = s.loginTime.split('T')[0];
                    return sessionDate >= fromDate && sessionDate <= toDate && s.logoutTime;
                });
                
                if (filteredSessions.length === 0) {
                    document.getElementById('attendanceReportResult').innerHTML = `
                        <div class="alert alert-info">
                            <i class="fas fa-info-circle ml-1"></i>
                            لا توجد سجلات حضور في الفترة المحددة
                        </div>
                    `;
                    return;
                }
                
                let html = `
                    <div class="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <h4 class="font-bold mb-3 text-gray-800 dark:text-white">تقرير الحضور من ${fromDate} إلى ${toDate}</h4>
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div class="text-center">
                                <div class="text-2xl font-bold text-gray-800 dark:text-white">${filteredSessions.length}</div>
                                <div class="text-gray-600 dark:text-gray-400">سجلات حضور</div>
                            </div>
                            <div class="text-center">
                                <div class="text-2xl font-bold text-gray-800 dark:text-white">${new Set(filteredSessions.map(s => s.userId)).size}</div>
                                <div class="text-gray-600 dark:text-gray-400">موظف</div>
                            </div>
                            <div class="text-center">
                                <div class="text-2xl font-bold text-gray-800 dark:text-white">${(filteredSessions.reduce((sum, s) => sum + s.totalMinutes, 0) / 60).toFixed(1)}</div>
                                <div class="text-gray-600 dark:text-gray-400">إجمالي الساعات</div>
                            </div>
                            <div class="text-center">
                                <div class="text-2xl font-bold text-gray-800 dark:text-white">${(filteredSessions.reduce((sum, s) => sum + s.totalMinutes, 0) / filteredSessions.length / 60).toFixed(1)}</div>
                                <div class="text-gray-600 dark:text-gray-400">متوسط اليوم</div>
                            </div>
                        </div>
<!-- تأكد أن الزر كالتالي: -->
<button onclick="generateAttendanceReportPDF()" class="btn btn-primary w-full">
    <i class="fas fa-download ml-2"></i>
    تحميل PDF عربي
</button>                `;
                
                document.getElementById('attendanceReportResult').innerHTML = html;
            } catch (error) {
                console.error('خطأ في إنشاء التقرير:', error);
                document.getElementById('attendanceReportResult').innerHTML = `
                    <div class="alert alert-error">
                        <i class="fas fa-exclamation-circle ml-1"></i>
                        حدث خطأ في إنشاء التقرير
                    </div>
                `;
            }
        }
        

 
// ===== دالة PDF الرئيسية - بديلة لـ downloadReport() =====
function generateAttendanceReportPDF() {
    showLoading(true);
    
    try {
        const fromDate = document.getElementById('reportFromDate').value;
        const toDate = document.getElementById('reportToDate').value;
        
        if (!fromDate || !toDate) {
            alert('⚠️ يرجى تحديد تاريخ البداية والنهاية');
            showLoading(false);
            return;
        }
        
        // جلب البيانات
        const sessions = JSON.parse(localStorage.getItem('attendance_sessions') || '[]');
        const users = JSON.parse(localStorage.getItem('attendance_users') || '[]');
        
        // فلترة السجلات
        const filteredSessions = sessions.filter(s => {
            if (!s.loginTime) return false;
            const sessionDate = s.loginTime.split('T')[0];
            return sessionDate >= fromDate && sessionDate <= toDate && s.logoutTime;
        });
        
        if (filteredSessions.length === 0) {
            alert('📭 لا توجد سجلات حضور في الفترة المحددة');
            showLoading(false);
            return;
        }
        
        // إنشاء وعرض التقرير فقط دون طباعة تلقائية
        createReportWindow(fromDate, toDate, filteredSessions, users);
        
        showLoading(false);
        showSuccessMessage(fromDate, toDate);
        
    } catch (error) {
        console.error('خطأ في إنشاء التقرير:', error);
        showLoading(false);
        alert('⚠️ حدث خطأ في إنشاء التقرير');
    }
}

// ===== إنشاء نافذة التقرير فقط =====
function createReportWindow(fromDate, toDate, sessions, users) {
    // 1. إنشاء صفحة HTML بتصميم عصري
    const html = createModernReportHTML(fromDate, toDate, sessions, users);
    
    // 2. فتح في نافذة جديدة
    const win = window.open('', '_blank');
    
    // 3. كتابة المحتوى
    win.document.write(html);
    win.document.close();
}

// ===== إنشاء تقرير HTML (بدون طباعة تلقائية) =====
function createModernReportHTML(fromDate, toDate, sessions, users) {
    const today = new Date();
    const arabicDate = today.toLocaleDateString('ar-SA', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // حساب الإحصائيات
    const totalHours = Math.round(sessions.reduce((sum, s) => sum + (s.totalMinutes || 0), 0) / 60);
    const uniqueUsers = new Set(sessions.map(s => s.userId)).size;
    
    return `
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>تقرير الحضور</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700&display=swap" rel="stylesheet">
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
        <style>
            @page { 
                size: A4; 
                margin: 15mm; 
            }
            
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Tajawal', sans-serif;
            }
            
            body {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                padding: 30px;
                min-height: 100vh;
            }
            
            .report-card {
                background: white;
                border-radius: 25px;
                box-shadow: 0 25px 75px rgba(0,0,0,0.3);
                max-width: 1000px;
                margin: 0 auto;
                overflow: hidden;
                animation: fadeIn 0.5s ease-out;
            }
            
            /* الهيدر */
            .report-header {
                background: linear-gradient(135deg, #1a237e 0%, #311b92 100%);
                color: white;
                padding: 50px 40px;
                text-align: center;
                position: relative;
                overflow: hidden;
            }
            
            .report-header::before {
                content: '';
                position: absolute;
                top: -50%;
                left: -50%;
                width: 200%;
                height: 200%;
                background: radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px);
                background-size: 30px 30px;
                animation: float 20s linear infinite;
            }
            
            .report-title {
                font-size: 42px;
                font-weight: 800;
                margin-bottom: 15px;
                position: relative;
                z-index: 1;
            }
            
            .report-subtitle {
                font-size: 22px;
                opacity: 0.9;
                margin-bottom: 25px;
                position: relative;
                z-index: 1;
            }
            
            .date-info {
                background: rgba(255,255,255,0.15);
                padding: 20px 40px;
                border-radius: 60px;
                display: inline-block;
                margin: 15px 0;
                position: relative;
                z-index: 1;
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255,255,255,0.2);
            }
            
            /* بطاقات الإحصائيات */
            .stats-section {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 25px;
                padding: 40px;
                background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            }
            
            .stat-card {
                background: white;
                padding: 30px 25px;
                border-radius: 20px;
                text-align: center;
                box-shadow: 0 10px 30px rgba(0,0,0,0.08);
                border-top: 6px solid;
                transition: all 0.3s ease;
                position: relative;
                overflow: hidden;
            }
            
            .stat-card:hover {
                transform: translateY(-10px) scale(1.02);
                box-shadow: 0 20px 40px rgba(0,0,0,0.15);
            }
            
            .stat-card:nth-child(1) { border-color: #3498db; }
            .stat-card:nth-child(2) { border-color: #2ecc71; }
            .stat-card:nth-child(3) { border-color: #e74c3c; }
            
            .stat-icon {
                font-size: 48px;
                margin-bottom: 20px;
                display: block;
            }
            
            .stat-number {
                font-size: 42px;
                font-weight: 800;
                color: #2c3e50;
                margin: 15px 0;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
            }
            
            .stat-label {
                color: #7f8c8d;
                font-size: 18px;
                font-weight: 500;
            }
            
            /* الجدول */
            .table-section {
                padding: 40px;
            }
            
            .section-title {
                font-size: 32px;
                font-weight: 800;
                color: #1a237e;
                margin-bottom: 35px;
                padding-bottom: 20px;
                border-bottom: 3px solid;
                border-image: linear-gradient(90deg, #3498db, #2ecc71) 1;
                display: flex;
                align-items: center;
                gap: 15px;
            }
            
            .attendance-table {
                width: 100%;
                border-collapse: separate;
                border-spacing: 0;
                border-radius: 15px;
                overflow: hidden;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            }
            
            .attendance-table thead {
                background: linear-gradient(135deg, #2c3e50 0%, #1a252f 100%);
                color: white;
            }
            
            .attendance-table th {
                padding: 25px 20px;
                text-align: center;
                font-weight: 700;
                font-size: 18px;
                letter-spacing: 0.5px;
            }
            
            .attendance-table tbody tr {
                transition: all 0.3s ease;
                border-bottom: 1px solid #f0f0f0;
            }
            
            .attendance-table tbody tr:hover {
                background: linear-gradient(90deg, rgba(52, 152, 219, 0.1), rgba(46, 204, 113, 0.1));
                transform: scale(1.01);
                box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            }
            
            .attendance-table td {
                padding: 22px 20px;
                text-align: center;
                color: #333;
                font-size: 16px;
                font-weight: 500;
            }
            
            .employee-cell {
                font-weight: 700;
                color: #2c3e50;
                position: relative;
            }
            
            .employee-cell::before {
                content: '👤';
                margin-left: 8px;
                font-size: 14px;
            }
            
            .time-cell {
                font-family: 'Courier New', monospace;
                background: rgba(52, 152, 219, 0.1);
                padding: 10px 15px;
                border-radius: 10px;
                font-weight: 700;
                color: #2c3e50;
                border: 1px solid rgba(52, 152, 219, 0.2);
            }
            
            .status-badge {
                display: inline-block;
                padding: 12px 25px;
                border-radius: 50px;
                font-size: 14px;
                font-weight: 700;
                letter-spacing: 0.5px;
                box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            }
            
            .status-complete {
                background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
                color: white;
            }
            
            /* التذييل */
            .report-footer {
                background: linear-gradient(135deg, #1a237e 0%, #311b92 100%);
                color: white;
                padding: 50px 40px;
                text-align: center;
                position: relative;
                overflow: hidden;
            }
            
            .footer-logo {
                font-size: 32px;
                font-weight: 800;
                margin-bottom: 20px;
                background: linear-gradient(90deg, #3498db, #2ecc71);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                position: relative;
                z-index: 1;
            }
            
            .footer-info {
                font-size: 18px;
                opacity: 0.9;
                line-height: 1.8;
                position: relative;
                z-index: 1;
                margin-bottom: 30px;
            }
            
            .action-buttons {
                display: flex;
                justify-content: center;
                gap: 20px;
                margin: 30px 0;
            }
            
            .print-btn {
                background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
                color: white;
                border: none;
                padding: 20px 40px;
                border-radius: 60px;
                font-size: 20px;
                font-weight: 700;
                cursor: pointer;
                box-shadow: 0 10px 30px rgba(76, 175, 80, 0.3);
                transition: all 0.3s ease;
                position: relative;
                z-index: 1;
                min-width: 200px;
            }
            
            .close-btn {
                background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%);
                color: white;
                border: none;
                padding: 20px 40px;
                border-radius: 60px;
                font-size: 20px;
                font-weight: 700;
                cursor: pointer;
                box-shadow: 0 10px 30px rgba(244, 67, 54, 0.3);
                transition: all 0.3s ease;
                position: relative;
                z-index: 1;
                min-width: 200px;
            }
            
            .print-btn:hover {
                transform: translateY(-5px) scale(1.05);
                box-shadow: 0 15px 40px rgba(76, 175, 80, 0.4);
            }
            
            .close-btn:hover {
                transform: translateY(-5px) scale(1.05);
                box-shadow: 0 15px 40px rgba(244, 67, 54, 0.4);
            }
            
            .instructions {
                color: rgba(255,255,255,0.8);
                font-size: 16px;
                margin-top: 20px;
                position: relative;
                z-index: 1;
                padding: 15px;
                background: rgba(255,255,255,0.1);
                border-radius: 10px;
                max-width: 600px;
                margin: 20px auto 0;
            }
            
            /* الأنيميشن */
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(30px); }
                to { opacity: 1; transform: translateY(0); }
            }
            
            @keyframes float {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            
            @media print {
                body {
                    background: white !important;
                    padding: 0;
                }
                
                .report-card {
                    box-shadow: none;
                    border: 2px solid #ddd;
                }
                
                .action-buttons {
                    display: none;
                }
                
                .instructions {
                    display: none;
                }
            }
        </style>
    </head>
    <body>
        <div class="report-card">
            <!-- الهيدر -->
            <div class="report-header">
                <h1 class="report-title">📊 تقرير الحضور والانصراف</h1>
                <p class="report-subtitle">نظام إدارة الموظفين الذكي</p>
                <div class="date-info">
                    <i class="fas fa-calendar-alt"></i> ${arabicDate} |
                    <i class="fas fa-clock"></i> ${today.getHours()}:${today.getMinutes().toString().padStart(2, '0')}
                </div>
                <div class="date-info">
                    <i class="fas fa-calendar-check"></i> الفترة: ${fromDate} إلى ${toDate}
                </div>
            </div>
            
            <!-- الإحصائيات -->
            <div class="stats-section">
                <div class="stat-card">
                    <div class="stat-icon">📋</div>
                    <div class="stat-number">${sessions.length}</div>
                    <div class="stat-label">سجلات الحضور</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">👥</div>
                    <div class="stat-number">${uniqueUsers}</div>
                    <div class="stat-label">عدد الموظفين</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">⏱️</div>
                    <div class="stat-number">${totalHours}</div>
                    <div class="stat-label">إجمالي الساعات</div>
                </div>
            </div>
            
            <!-- الجدول -->
            <div class="table-section">
                <h2 class="section-title">
                    <i class="fas fa-list-alt"></i>
                    السجلات التفصيلية
                </h2>
                
                <table class="attendance-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>الموظف</th>
                            <th>التاريخ</th>
                            <th>وقت الدخول</th>
                            <th>وقت الخروج</th>
                            <th>المدة</th>
                            <th>الحالة</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sessions.slice(0, 25).map((session, index) => {
                            const user = users.find(u => u.id === session.userId);
                            const loginDate = new Date(session.loginTime);
                            const logoutDate = new Date(session.logoutTime);
                            const hours = Math.floor(session.totalMinutes / 60);
                            const minutes = session.totalMinutes % 60;
                            const duration = `${hours}:${minutes.toString().padStart(2, '0')}`;
                            
                            return `
                                <tr>
                                    <td><strong>${index + 1}</strong></td>
                                    <td class="employee-cell">${user?.name || 'غير معروف'}</td>
                                    <td>${loginDate.toLocaleDateString('ar-SA', { 
                                        weekday: 'short',
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric'
                                    })}</td>
                                    <td><span class="time-cell">${loginDate.getHours()}:${loginDate.getMinutes().toString().padStart(2, '0')}</span></td>
                                    <td><span class="time-cell">${logoutDate.getHours()}:${logoutDate.getMinutes().toString().padStart(2, '0')}</span></td>
                                    <td><strong>${duration}</strong></td>
                                    <td><span class="status-badge status-complete">✅ مكتمل</span></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
                
                ${sessions.length > 25 ? `
                    <div style="text-align: center; margin-top: 30px; padding: 20px; background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); border-radius: 15px; color: #666;">
                        <i class="fas fa-info-circle" style="color: #3498db; font-size: 24px; margin-bottom: 10px;"></i>
                        <p style="font-size: 18px; font-weight: 600;">تم عرض 25 سجل من أصل ${sessions.length} سجل</p>
                        <p style="font-size: 16px; margin-top: 10px;">📅 أول سجل: ${new Date(sessions[0].loginTime).toLocaleDateString('ar-SA')}</p>
                        <p style="font-size: 16px;">📅 آخر سجل: ${new Date(sessions[sessions.length-1].loginTime).toLocaleDateString('ar-SA')}</p>
                    </div>
                ` : ''}
            </div>
            
            <!-- التذييل -->
            <div class="report-footer">
                <div class="footer-logo">نظام إدارة الموظفين الذكي</div>
                <div class="footer-info">
                    <p>📞 للاستفسار: 0500000000 | ✉️ البريد: info@system.com</p>
                    <p>📍 تم إنشاء هذا التقرير تلقائياً من قبل النظام</p>
                    <p>📅 تاريخ الإنشاء: ${today.toLocaleString('ar-SA')}</p>
                </div>
                
                <div class="action-buttons">
                    <button class="print-btn" onclick="window.print()">
                        <i class="fas fa-print"></i> طباعة / حفظ كـ PDF
                    </button>
                    <button class="close-btn" onclick="window.close()">
                        <i class="fas fa-times"></i> إغلاق النافذة
                    </button>
                </div>
                
                <div class="instructions">
                    <i class="fas fa-info-circle"></i> التعليمات:
                    <ul style="text-align: right; margin-top: 10px; padding-right: 20px;">
                        <li>اضغط على زر "طباعة / حفظ كـ PDF" لطباعة التقرير أو حفظه كملف PDF</li>
                        <li>في نافذة الطباعة، اختر "Save as PDF" لحفظه كملف</li>
                        <li>اضغط على زر "إغلاق النافذة" للعودة للنظام</li>
                    </ul>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
}

// ===== رسالة نجاح =====
function showSuccessMessage(fromDate, toDate) {
    alert(`✅ تم إنشاء تقرير الحضور للفترة من ${fromDate} إلى ${toDate}\nتم فتح التقرير في نافذة جديدة.`);
}






// ===== دالة PDF بسيطة وسريعة =====



























// ===== عرض رسالة النجاح =====
function showSuccessMessage(fromDate, toDate) {
    document.getElementById('attendanceReportResult').innerHTML = `
        <div class="alert alert-success" style="animation: fadeIn 0.5s;">
            <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                    <i class="fas fa-check text-green-600 dark:text-green-400 text-xl"></i>
                </div>
                <div>
                    <h4 class="font-bold text-lg">✅ تم إنشاء التقرير بنجاح!</h4>
                    <p class="text-gray-600 dark:text-gray-300">
                        تم فتح نافذة الطباعة تلقائياً
                        <br>
                        <small>اختر "حفظ كـ PDF" لحفظ الملف في جهازك</small>
                    </p>
                </div>
            </div>
            <div class="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p class="text-sm text-gray-600 dark:text-gray-300">
                    <strong>ملاحظة:</strong> إذا لم تفتح نافذة الطباعة تلقائياً:
                    <br>1. اضغط Ctrl+P
                    <br>2. اختر "Microsoft Print to PDF" أو "Save as PDF"
                    <br>3. اختر مكان الحفظ
                </p>
            </div>
        </div>
    `;
    
    showToast('📄 جاري فتح نافذة الطباعة...', 'success');
}

// ===== طريقة بديلة سريعة =====
function downloadQuickPDFAlternative() {
    const fromDate = document.getElementById('reportFromDate').value;
    const toDate = document.getElementById('reportToDate').value;
    
    if (!fromDate || !toDate) return;
    
    // إنشاء نص بسيط
    let text = '📊 تقرير الحضور والانصراف\n';
    text += '=======================\n\n';
    text += `الفترة: ${fromDate} إلى ${toDate}\n`;
    text += `التاريخ: ${new Date().toLocaleDateString('ar-SA')}\n`;
    text += '========================\n\n';
    
    // حفظ كملف
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `تقرير_حضور_${fromDate}_${toDate}.txt`;
    link.click();
    
    // تنظيف
    URL.revokeObjectURL(url);
    
    showLoading(false);
    showToast('تم حفظ نسخة نصية بديلة', 'info');
}










        // ===== تهيئة النظام =====
        document.addEventListener('DOMContentLoaded', function() {
            try {
                loadData();
                initNotifications();
                
                const savedUser = localStorage.getItem('currentUser');
                if (savedUser) {
                    currentUser = JSON.parse(savedUser);
                    currentSession = sessions.find(s => s.userId === currentUser.id && !s.logoutTime);
                    
                    document.getElementById('mainPage').classList.add('hidden');
                    
                    if (currentUser.role === 'admin') {
                        document.getElementById('adminPanel').classList.remove('hidden');
                        updateAdminPanel();
                    } else {
                        document.getElementById('userPanel').classList.remove('hidden');
                        updateUserPanel();
                    }
                }
                
                // إعداد تواريخ الإجازة والاستقالة
                const today = new Date();
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                
                if (document.getElementById('leaveStartDate')) {
                    document.getElementById('leaveStartDate').valueAsDate = tomorrow;
                    document.getElementById('leaveStartDate').min = tomorrow.toISOString().split('T')[0];
                }
                
                if (document.getElementById('resignEndDate')) {
                    document.getElementById('resignEndDate').valueAsDate = tomorrow;
                    document.getElementById('resignEndDate').min = tomorrow.toISOString().split('T')[0];
                }
                
                // تحديث الوقت الحالي كل ثانية
                setInterval(updateCurrentTime, 1000);
                updateCurrentTime();
                
                // الوضع الليلي

            } catch (error) {
                console.error('خطأ في تهيئة النظام:', error);
            }
        });




        // ===== دوال صفحة البيانات الشخصية =====

function openProfilePage() {
    if (!currentUser) return;
    
    // إخفاء جميع الصفحات
    document.getElementById('userPanel').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('profilePage').classList.remove('hidden');
    
    // تحميل بيانات المستخدم
    loadProfileData();
}

function goBack() {
    if (currentUser.role === 'admin') {
        showPage('adminPage');
    } else {
        showPage('userPage');
    }
}

function loadProfileData() {
    if (!currentUser) return;
    
    // تعبئة بيانات المستخدم
    document.getElementById('profileName').value = currentUser.name;
    document.getElementById('profilePhone').value = currentUser.phone;
    document.getElementById('profileRank').value = currentUser.rank || 'غير محدد';
    document.getElementById('profileDepartment').value = currentUser.department || 'غير محدد';
    
    // تحميل الصورة إذا كانت موجودة
    const userPhoto = localStorage.getItem(`user_photo_${currentUser.id}`);
    const currentPhoto = document.getElementById('currentPhoto');
    if (userPhoto) {
        currentPhoto.src = userPhoto;
    } else {
        currentPhoto.style.display = 'none';
        document.getElementById('currentPhotoContainer').innerHTML = 
            '<div class="w-32 h-32 rounded-full mx-auto mb-2 bg-gray-200 flex items-center justify-center">' +
            '<i class="fas fa-user text-gray-400 text-4xl"></i>' +
            '</div>' +
            '<p class="text-sm text-gray-500">لا توجد صورة حالية</p>';
    }
    
    // تحميل إحصائيات الحضور
    loadAttendanceStats();
}

function previewImage(input) {
    const previewContainer = document.getElementById('photoPreview');
    const previewImage = document.getElementById('previewImage');
    
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            previewImage.src = e.target.result;
            previewContainer.classList.remove('hidden');
        }
        
        reader.readAsDataURL(input.files[0]);
    }
}

function saveProfileChanges() {
    if (!currentUser) return;
    
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex === -1) return;
    
    // تحديث البيانات
    users[userIndex].name = document.getElementById('profileName').value.trim();
    users[userIndex].phone = document.getElementById('profilePhone').value.trim();
    users[userIndex].rank = document.getElementById('profileRank').value.trim();
    users[userIndex].department = document.getElementById('profileDepartment').value.trim();
    
    // حفظ الصورة إذا تم رفعها
    const photoInput = document.getElementById('profilePhoto');
    if (photoInput.files && photoInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            localStorage.setItem(`user_photo_${currentUser.id}`, e.target.result);
            showToast('تم تحديث الصورة الشخصية', 'success');
        };
        reader.readAsDataURL(photoInput.files[0]);
    }
    
    // تحديث بيانات المستخدم الحالي
    currentUser = users[userIndex];
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    saveData();
    
    showToast('تم حفظ التغييرات بنجاح', 'success');
    
    // إشعار بتحديث البيانات
    showNotification(
        'تحديث البيانات الشخصية',
        `قام ${currentUser.name} بتحديث بياناته الشخصية`,
        'user'
    );
}

function loadAttendanceStats() {
    if (!currentUser) return;
    
    // حساب إحصائيات الحضور
    const userSessions = sessions.filter(s => s.userId === currentUser.id);
    
    // أيام الحضور
    const daysPresent = new Set(userSessions.map(s => s.loginTime.split('T')[0])).size;
    document.getElementById('statDaysPresent').textContent = daysPresent;
    
    // أيام الغياب (افتراضياً: نقول أن إجمالي أيام العمل 30 يوم)
    const totalDays = 30; // يمكن تعديل هذا الرقم
    const daysAbsent = Math.max(0, totalDays - daysPresent);
    document.getElementById('statDaysAbsent').textContent = daysAbsent;
    
    // الدوام المبكر (تسجيل قبل 8 صباحاً)
    const earlyLogin = userSessions.filter(s => {
        const loginHour = new Date(s.loginTime).getHours();
        return loginHour < 8;
    }).length;
    document.getElementById('statEarlyLogin').textContent = earlyLogin;
    
    // الخروج المبكر (خروج قبل 4 عصراً)
    const earlyLogout = userSessions.filter(s => {
        if (!s.logoutTime) return false;
        const logoutHour = new Date(s.logoutTime).getHours();
        return logoutHour < 16;
    }).length;
    document.getElementById('statEarlyLogout').textContent = earlyLogout;
    
    // نسبة الحضور
    const attendanceRate = Math.round((daysPresent / totalDays) * 100);
    document.getElementById('attendancePercentageBar').style.width = `${attendanceRate}%`;
    document.getElementById('attendancePercentageText').textContent = `${attendanceRate}%`;
    
    // مقارنة مع المتوسط العام
    const myAttendanceRate = attendanceRate;
    document.getElementById('myAttendanceRate').textContent = `${myAttendanceRate}%`;
    document.getElementById('myAttendanceBar').style.width = `${myAttendanceRate}%`;
    
    // حساب المتوسط العام (جميع المستخدمين)
    let totalAllDays = 0;
    let totalAllPresent = 0;
    
    users.forEach(user => {
        if (user.id === currentUser.id) return;
        const userSessions = sessions.filter(s => s.userId === user.id);
        const userDaysPresent = new Set(userSessions.map(s => s.loginTime.split('T')[0])).size;
        totalAllDays += totalDays;
        totalAllPresent += Math.min(userDaysPresent, totalDays);
    });
    
    const avgAttendanceRate = totalAllDays > 0 ? Math.round((totalAllPresent / totalAllDays) * 100) : 0;
    document.getElementById('avgAttendanceRate').textContent = `${avgAttendanceRate}%`;
    document.getElementById('avgAttendanceBar').style.width = `${avgAttendanceRate}%`;
}

// ===== تعديل دالة showPage لدعم الصفحة الجديدة =====
function showPage(pageId) {
    document.getElementById('userPanel').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('profilePage').classList.add('hidden');
    
    if (pageId === 'userPage') {
        document.getElementById('userPanel').classList.remove('hidden');
        updateUserPanel();
    } else if (pageId === 'adminPage') {
        document.getElementById('adminPanel').classList.remove('hidden');
        updateAdminPanel();
    } else if (pageId === 'profilePage') {
        document.getElementById('profilePage').classList.remove('hidden');
        loadProfileData();
    }
}

function openProfilePage() {
    if (!currentUser) {
        alert('يجب تسجيل الدخول أولاً');
        return;
    }
    
    console.log('فتح صفحة البيانات الشخصية للمستخدم:', currentUser.name); // للتتبع
    
    // إخفاء جميع الصفحات الأخرى
    document.getElementById('userPanel').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('mainPage').classList.add('hidden');
    document.getElementById('profilePage').classList.remove('hidden');
    
    // تحميل بيانات المستخدم
    loadProfileData();
}




// ===== نظام الاجتماعات السهل =====
let meetings = [];

// تحميل الاجتماعات من الذاكرة
function loadMeetings() {
    const saved = localStorage.getItem('attendance_meetings');
    if (saved) {
        meetings = JSON.parse(saved);
    }
}

// حفظ الاجتماعات في الذاكرة
function saveMeetings() {
    localStorage.setItem('attendance_meetings', JSON.stringify(meetings));
}

// إنشاء اجتماع جديد
function createMeeting(event) {
    if (event) event.preventDefault();
    
    // الحصول على البيانات
    const urlInput = document.getElementById('meetingUrl');
    const dateInput = document.getElementById('meetingDate');
    
    if (!urlInput || !dateInput) {
        alert('خطأ: لم يتم العثور على حقول الإدخال');
        return false;
    }
    
    const meetingUrl = urlInput.value.trim();
    const meetingDate = dateInput.value;
    
    // التحقق من البيانات
    if (!meetingUrl) {
        alert('الرجاء إدخال رابط الاجتماع');
        return false;
    }
    
    if (!meetingDate) {
        alert('الرجاء اختيار تاريخ الاجتماع');
        return false;
    }
    
    // إنشاء اجتماع جديد
    const newMeeting = {
        id: new Date().getTime(), // معرف فريد
        url: meetingUrl,
        date: meetingDate,
        createdBy: currentUser ? currentUser.name : 'المدير',
        createdAt: new Date().toLocaleString('ar-SA')
    };
    
    // إضافة للقائمة
    meetings.push(newMeeting);
    
    // حفظ في الذاكرة
    saveMeetings();
    
    // إغلاق النافذة
    closeModal('Meeting');
    
    // إعادة تعيين الحقول
    urlInput.value = '';
    dateInput.value = '';
    
    // رسالة نجاح
    alert('✅ تم إرسال الاجتماع للموظفين بنجاح!');
    
    // تحديث العرض
    showUserMeetings();
    
    return false;
}

// عرض الاجتماعات للمستخدم
function showUserMeetings() {
    const container = document.getElementById('userMeetingsList');
    if (!container) return;
    
    // تحميل الاجتماعات
    loadMeetings();
    
    // إذا لا توجد اجتماعات
    if (meetings.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <i class="fas fa-calendar-times text-3xl mb-3"></i>
                <p>لا توجد اجتماعات حالياً</p>
            </div>
        `;
        return;
    }
    
    // ترتيب الاجتماعات (الأقرب أولاً)
    const sortedMeetings = [...meetings].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // بناء HTML
    let html = '';
    
    sortedMeetings.forEach(meeting => {
        const date = new Date(meeting.date);
        const dateStr = date.toLocaleDateString('ar-SA', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        const timeStr = date.toLocaleTimeString('ar-SA', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        html += `
            <div class="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-3 border border-blue-200 dark:border-blue-700">
                <div class="flex justify-between items-start">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <i class="fas fa-video text-blue-600"></i>
                            <span class="font-bold text-gray-800 dark:text-white">اجتماع</span>
                        </div>
                        <div class="text-sm text-gray-600 dark:text-gray-400">
                            <i class="fas fa-clock ml-1"></i>
                            ${dateStr} - ${timeStr}
                        </div>
                        <div class="text-xs text-gray-500 mt-1">
                            <i class="fas fa-user ml-1"></i>
                            ${meeting.createdBy}
                        </div>
                    </div>
                    <button onclick="joinMeeting('${meeting.url}')" class="btn btn-success btn-sm">
                        <i class="fas fa-external-link-alt"></i>
                    </button>
                </div>
                <div class="mt-2">
                    <a href="${meeting.url}" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm break-all">
                        <i class="fas fa-link ml-1"></i>
                        ${meeting.url}
                    </a>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// الانضمام للاجتماع
function joinMeeting(url) {
    if (!url.startsWith('http')) {
        url = 'https://' + url;
    }
    window.open(url, '_blank');
}

// حذف اجتماع (للمدير)
function deleteMeeting(id) {
    if (confirm('هل تريد حذف هذا الاجتماع؟')) {
        meetings = meetings.filter(m => m.id !== id);
        saveMeetings();
        showUserMeetings();
        alert('تم حذف الاجتماع');
    }
}

// تهيئة النظام عند التحميل
function initMeetingsSystem() {
    console.log('بدء نظام الاجتماعات...');
    
    // تحميل الاجتماعات
    loadMeetings();
    
    // تحديث العرض إذا كانت صفحة المستخدم مفتوحة
    setTimeout(() => {
        if (!document.getElementById('userPanel').classList.contains('hidden')) {
            showUserMeetings();
        }
    }, 1000);
    
    // تحديث التاريخ الحقيقي
    updateRealDate();
}

// تحديث التاريخ الحقيقي
function updateRealDate() {
    const now = new Date();
    const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    
    const dayName = days[now.getDay()];
    const dayNum = now.getDate();
    const monthName = months[now.getMonth()];
    const year = now.getFullYear();
    
    // تحديث العناصر
    const dayElements = document.querySelectorAll('#currentDay');
    const dateElements = document.querySelectorAll('#currentDate');
    
    dayElements.forEach(el => {
        if (el) el.textContent = `يوم ${dayName}`;
    });
    
    dateElements.forEach(el => {
        if (el) el.textContent = `${dayNum} ${monthName} ${year}`;
    });
}





function goBack() {
    console.log('العودة للصفحة السابقة');
    
    if (currentUser) {
        if (currentUser.role === 'admin') {
            // إظهار لوحة المدير
            document.getElementById('profilePage').classList.add('hidden');
            document.getElementById('adminPanel').classList.remove('hidden');
            updateAdminPanel();
        } else {
            // إظهار لوحة المستخدم العادي
            document.getElementById('profilePage').classList.add('hidden');
            document.getElementById('userPanel').classList.remove('hidden');
            updateUserPanel();
        }
    } else {
        // العودة للصفحة الرئيسية
        document.getElementById('profilePage').classList.add('hidden');
        document.getElementById('mainPage').classList.remove('hidden');
    }
}

// ===== دوال صفحة اختيار الملف =====

function openProfilePage() {
    if (!currentUser) {
        showToast('يجب تسجيل الدخول أولاً', 'error');
        return;
    }
    
    // إخفاء جميع الصفحات
    document.getElementById('userPanel').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('mainPage').classList.add('hidden');
    document.getElementById('profilePage').classList.remove('hidden');
    
    // تحميل بيانات المستخدم
    loadProfileData();
    
    // إشعار
    showNotification('فتح صفحة الشخصية', `مرحباً ${currentUser.name}، يمكنك تعديل بياناتك هنا`, 'user');
}

function goBack() {
    if (currentUser.role === 'admin') {
        document.getElementById('profilePage').classList.add('hidden');
        document.getElementById('adminPanel').classList.remove('hidden');
        updateAdminPanel();
    } else {
        document.getElementById('profilePage').classList.add('hidden');
        document.getElementById('userPanel').classList.remove('hidden');
        updateUserPanel();
    }
}

function loadProfileData() {
    if (!currentUser) return;
    
    // تعبئة بيانات المستخدم
    document.getElementById('profileName').value = currentUser.name || '';
    document.getElementById('profilePhone').value = currentUser.phone || '';
    document.getElementById('profileRank').value = currentUser.rank || 'موظف';
    document.getElementById('profileDepartment').value = currentUser.department || 'غير محدد';
    
    // تحميل الصورة الشخصية
    loadProfilePhoto();
    
    // تحميل إحصائيات الحضور
    loadAttendanceStats();
    
    // تحميل الملخص السريع
    loadQuickSummary();
}

function loadProfilePhoto() {
    if (!currentUser) return;
    
    const userPhoto = localStorage.getItem(`user_photo_${currentUser.id}`);
    const currentPhoto = document.getElementById('currentPhoto');
    const defaultIcon = document.getElementById('defaultPhotoIcon');
    
    if (userPhoto) {
        currentPhoto.src = userPhoto;
        currentPhoto.classList.remove('hidden');
        if (defaultIcon) defaultIcon.classList.add('hidden');
    } else {
        currentPhoto.classList.add('hidden');
        if (defaultIcon) defaultIcon.classList.remove('hidden');
    }
}

function previewImage(input) {
    const previewContainer = document.getElementById('photoPreview');
    const previewImage = document.getElementById('previewImage');
    
    if (input.files && input.files[0]) {
        if (input.files[0].size > 5 * 1024 * 1024) { // 5MB
            showToast('حجم الصورة كبير جداً (الحد الأقصى 5MB)', 'error');
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = function(e) {
            previewImage.src = e.target.result;
            previewContainer.classList.remove('hidden');
            
            // إظهار تأثير
            previewContainer.style.animation = 'fadeIn 0.5s ease';
            showToast('تم معاينة الصورة بنجاح', 'success');
        }
        
        reader.readAsDataURL(input.files[0]);
    }
}

function saveProfileChanges() {
    if (!currentUser) {
        showToast('يجب تسجيل الدخول أولاً', 'error');
        return;
    }
    
    showLoading(true);
    
    setTimeout(() => {
        try {
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex === -1) {
                showToast('المستخدم غير موجود', 'error');
                return;
            }
            
            // التحقق من البيانات
            const name = document.getElementById('profileName').value.trim();
            const phone = document.getElementById('profilePhone').value.trim();
            const rank = document.getElementById('profileRank').value.trim();
            const department = document.getElementById('profileDepartment').value.trim();
            // الحقول الجديدة:
            const iban = document.getElementById('profileIban').value.trim();
            const nationalId = document.getElementById('profileNationalId').value.trim();
            const bankName = document.getElementById('profileBankName').value.trim();
            
            if (!name) {
                showToast('الاسم الكامل مطلوب', 'error');
                return;
            }
            
            if (!phone || phone.length !== 10 || !phone.startsWith('05')) {
                showToast('رقم الجوال غير صحيح (يجب أن يبدأ بـ 05 ويتكون من 10 أرقام)', 'error');
                return;
            }
            
            // تحديث البيانات القديمة
            users[userIndex].name = name;
            users[userIndex].phone = phone;
            users[userIndex].rank = rank || 'موظف';
            users[userIndex].department = department || 'غير محدد';
            
            // تحديث البيانات الجديدة
            users[userIndex].iban = iban;
            users[userIndex].nationalId = nationalId;
            users[userIndex].bankName = bankName;
            
            // باقي الكود كما هو...
        } catch (error) {
            console.error('خطأ في حفظ التغييرات:', error);
            showToast('حدث خطأ في حفظ التغييرات', 'error');
        } finally {
            showLoading(false);
        }
    }, 800);
}

function loadAttendanceStats() {
    if (!currentUser) return;
    
    try {
        const userSessions = sessions.filter(s => s.userId === currentUser.id && s.logoutTime);
        
        // أيام الحضور
        const daysPresent = new Set(userSessions.map(s => s.loginTime.split('T')[0])).size;
        document.getElementById('statDaysPresent').textContent = daysPresent;
        
        // إجمالي أيام العمل (افتراضي 30 يوم)
        const totalDays = 30;
        const daysAbsent = Math.max(0, totalDays - daysPresent);
        document.getElementById('statDaysAbsent').textContent = daysAbsent;
        
        // الدوام المبكر (تسجيل قبل 8 صباحاً)
        const earlyLogin = userSessions.filter(s => {
            const loginHour = new Date(s.loginTime).getHours();
            return loginHour < 8;
        }).length;
        document.getElementById('statEarlyLogin').textContent = earlyLogin;
        
        // الخروج المبكر (خروج قبل 4 عصراً)
        const earlyLogout = userSessions.filter(s => {
            const logoutHour = new Date(s.logoutTime).getHours();
            return logoutHour < 16;
        }).length;
        document.getElementById('statEarlyLogout').textContent = earlyLogout;
        
        // نسبة الحضور
        const attendanceRate = Math.round((daysPresent / totalDays) * 100);
        document.getElementById('attendancePercentageBar').style.width = `${attendanceRate}%`;
        document.getElementById('attendancePercentageText').textContent = `${attendanceRate}%`;
        
        // مقارنة مع المتوسط العام
        document.getElementById('myAttendanceRate').textContent = `${attendanceRate}%`;
        document.getElementById('myAttendanceBar').style.width = `${attendanceRate}%`;
        
        // حساب المتوسط العام
        let totalUsers = users.filter(u => u.id !== currentUser.id).length;
        if (totalUsers > 0) {
            let totalAttendance = 0;
            users.forEach(user => {
                if (user.id !== currentUser.id) {
                    const userSessions = sessions.filter(s => s.userId === user.id && s.logoutTime);
                    const userDaysPresent = new Set(userSessions.map(s => s.loginTime.split('T')[0])).size;
                    totalAttendance += Math.min(userDaysPresent, totalDays);
                }
            });
            
            const avgAttendanceRate = Math.round((totalAttendance / (totalUsers * totalDays)) * 100);
            document.getElementById('avgAttendanceRate').textContent = `${avgAttendanceRate}%`;
            document.getElementById('avgAttendanceBar').style.width = `${avgAttendanceRate}%`;
        }
        
    } catch (error) {
        console.error('خطأ في تحميل إحصائيات الحضور:', error);
    }
}

function loadQuickSummary() {
    if (!currentUser) return;
    
    try {
        const userSessions = sessions.filter(s => s.userId === currentUser.id && s.logoutTime);
        
        // إجمالي الساعات
        const totalMinutes = userSessions.reduce((sum, session) => sum + (session.totalMinutes || 0), 0);
        const totalHours = (totalMinutes / 60).toFixed(1);
        document.getElementById('totalHours').textContent = `${totalHours} ساعة`;
        
        // متوسط يومي
        const uniqueDays = new Set(userSessions.map(s => s.loginTime.split('T')[0])).size;
        const avgDaily = uniqueDays > 0 ? (totalMinutes / uniqueDays / 60).toFixed(1) : 0;
        document.getElementById('avgDaily').textContent = `${avgDaily} ساعة`;
        
        // آخر دخول
        if (userSessions.length > 0) {
            const lastSession = userSessions[0]; // تم ترتيبها مسبقاً
            const lastLoginDate = new Date(lastSession.loginTime);
            const today = new Date();
            const diffTime = Math.abs(today - lastLoginDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 0) {
                document.getElementById('lastLogin').textContent = 'اليوم';
            } else if (diffDays === 1) {
                document.getElementById('lastLogin').textContent = 'أمس';
            } else if (diffDays <= 7) {
                document.getElementById('lastLogin').textContent = `قبل ${diffDays} أيام`;
            } else {
                document.getElementById('lastLogin').textContent = lastLoginDate.toLocaleDateString('ar-SA');
            }
        } else {
            document.getElementById('lastLogin').textContent = 'لا يوجد';
        }
        
    } catch (error) {
        console.error('خطأ في تحميل الملخص السريع:', error);
    }
}

// ===== تعديل دالة showPage =====
function showPage(pageId) {
    document.getElementById('userPanel').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('mainPage').classList.add('hidden');
    document.getElementById('profilePage').classList.add('hidden');
    
    if (pageId === 'userPage') {
        document.getElementById('userPanel').classList.remove('hidden');
        updateUserPanel();
    } else if (pageId === 'adminPage') {
        document.getElementById('adminPanel').classList.remove('hidden');
        updateAdminPanel();
    } else if (pageId === 'profilePage') {
        document.getElementById('profilePage').classList.remove('hidden');
        loadProfileData();
    }
}// ===== دوال نظام الشات =====

// متغيرات الشات
let chatMessages = [];
let chatUsers = [];
let currentChatImage = null;

// فتح صفحة الشات
function openChatPage() {
    if (!currentUser) {
        showToast('يجب تسجيل الدخول أولاً', 'error');
        return;
    }
    
    // إخفاء جميع الصفحات
    document.getElementById('userPanel').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('mainPage').classList.add('hidden');
    document.getElementById('profilePage').classList.add('hidden');
    document.getElementById('chatPage').classList.remove('hidden');
    
    // تحميل بيانات الشات
    loadChatData();
    
    // تحديث قائمة المستخدمين
    updateOnlineUsers();
    
    // إشعار
    showNotification('فتح الدردشة', `مرحباً ${currentUser.name} في غرفة الدردشة`, 'comments');
    
    // التركيز على حقل الرسالة
    setTimeout(() => {
        document.getElementById('messageInput').focus();
    }, 300);
}

// العودة من الشات للبروفايل
function backToProfile() {
    document.getElementById('chatPage').classList.add('hidden');
    document.getElementById('profilePage').classList.remove('hidden');
    loadProfileData();
}

// تحميل بيانات الشات
function loadChatData() {
    if (!currentUser) return;
    
    // تحميل المستخدم الحالي
    document.getElementById('chatUserName').textContent = currentUser.name;
    
    // تحميل صورة المستخدم
    const userPhoto = localStorage.getItem(`user_photo_${currentUser.id}`);
    const chatPhoto = document.getElementById('chatUserPhoto');
    const chatDefaultIcon = document.getElementById('chatUserDefaultIcon');
    
    if (userPhoto) {
        chatPhoto.src = userPhoto;
        chatPhoto.classList.remove('hidden');
        chatDefaultIcon.classList.add('hidden');
    } else {
        chatPhoto.classList.add('hidden');
        chatDefaultIcon.classList.remove('hidden');
    }
    
    // تحميل الرسائل من localStorage
    const savedMessages = localStorage.getItem('chat_messages');
    if (savedMessages) {
        chatMessages = JSON.parse(savedMessages);
    }
    
    // عرض الرسائل
    renderChatMessages();
    
    // إضافة المستخدم الحالي للمستخدمين المتصلين
    markUserAsOnline();
    
    // تحديث عداد الأحرف
    document.getElementById('messageInput').addEventListener('input', updateMessageCounter);
}

// تحديث قائمة المستخدمين المتصلين
function updateOnlineUsers() {
    // الحصول على المستخدمين المتصلين من localStorage
    const onlineUsers = JSON.parse(localStorage.getItem('online_users') || '{}');
    
    // تحديث العدد
    const onlineCount = Object.keys(onlineUsers).length;
    document.getElementById('onlineCount').textContent = onlineCount;
    
    // تحديث القائمة
    const onlineUsersList = document.getElementById('onlineUsersList');
    onlineUsersList.innerHTML = '';
    
    Object.values(onlineUsers).forEach(user => {
        const userElement = document.createElement('div');
        userElement.className = 'flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors';
        userElement.innerHTML = `
            <div class="relative">
                <div class="w-10 h-10 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-900 flex items-center justify-center overflow-hidden">
                    <span class="text-green-600 dark:text-green-400 font-medium">${user.name.charAt(0)}</span>
                </div>
                <span class="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></span>
            </div>
            <div class="flex-1">
                <p class="font-medium text-gray-800 dark:text-white text-sm">${user.name}</p>
                <p class="text-xs text-gray-500 dark:text-gray-400">${user.department || 'غير محدد'}</p>
            </div>
        `;
        onlineUsersList.appendChild(userElement);
    });
}

// تعليم المستخدم كمستخدم متصل
function markUserAsOnline() {
    if (!currentUser) return;
    
    const onlineUsers = JSON.parse(localStorage.getItem('online_users') || '{}');
    onlineUsers[currentUser.id] = {
        id: currentUser.id,
        name: currentUser.name,
        department: currentUser.department
    };
    
    localStorage.setItem('online_users', JSON.stringify(onlineUsers));
    
    // تحديث القائمة لكل المستخدمين
    if (typeof updateOnlineUsers === 'function') {
        updateOnlineUsers();
    }
}

// إزالة المستخدم من المتصلين عند الخروج
function markUserAsOffline() {
    if (!currentUser) return;
    
    const onlineUsers = JSON.parse(localStorage.getItem('online_users') || '{}');
    delete onlineUsers[currentUser.id];
    localStorage.setItem('online_users', JSON.stringify(onlineUsers));
}

// عرض الرسائل
function renderChatMessages() {
    const messagesContainer = document.getElementById('chatMessages');
    const noMessages = document.getElementById('noMessages');
    
    if (chatMessages.length === 0) {
        noMessages.classList.remove('hidden');
        return;
    }
    
    noMessages.classList.add('hidden');
    messagesContainer.innerHTML = '';
    
    chatMessages.forEach(message => {
        const messageElement = createMessageElement(message);
        messagesContainer.appendChild(messageElement);
    });
    
    // التمرير للأسفل
    setTimeout(() => {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 100);
}

// إنشاء عنصر رسالة
function createMessageElement(message) {
    const isCurrentUser = message.userId === currentUser.id;
    const messageTime = new Date(message.timestamp).toLocaleTimeString('ar-SA', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const messageDate = new Date(message.timestamp).toLocaleDateString('ar-SA', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `mb-4 ${isCurrentUser ? 'text-right' : 'text-left'}`;
    
    let contentHTML = '';
    
    if (message.image) {
        contentHTML = `
            <div class="mb-2">
                <img src="${message.image}" 
                     alt="صورة مرفقة" 
                     class="max-w-xs rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer hover:opacity-90 transition-opacity"
                     onclick="openImageModal('${message.image}')">
                ${message.text ? `<p class="mt-2">${message.text}</p>` : ''}
            </div>
        `;
    } else if (message.text) {
        contentHTML = `<p>${message.text}</p>`;
    }
    
    messageDiv.innerHTML = `
        <div class="inline-block max-w-xs lg:max-w-md ${isCurrentUser ? 'text-left' : 'text-right'}">
            <div class="mb-1 flex items-center gap-2 ${isCurrentUser ? 'justify-end' : 'justify-start'}">
                <span class="text-xs text-gray-500 dark:text-gray-400">${messageDate}</span>
                <span class="text-xs text-gray-500 dark:text-gray-400">${messageTime}</span>
            </div>
            
            <div class="${isCurrentUser ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white'} p-3 rounded-2xl ${isCurrentUser ? 'rounded-tr-none' : 'rounded-tl-none'} shadow-sm">
                ${!isCurrentUser ? `
                    <div class="flex items-center gap-2 mb-2">
                        <div class="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs">
                            ${message.userName.charAt(0)}
                        </div>
                        <span class="font-bold text-sm">${message.userName}</span>
                    </div>
                ` : ''}
                
                ${contentHTML}
                
                ${message.isEdited ? `
                    <div class="mt-2 text-xs opacity-75 flex items-center gap-1">
                        <i class="fas fa-edit"></i>
                        معدل
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    return messageDiv;
}

// معاينة صورة الشات
function previewChatImage(input) {
    if (input.files && input.files[0]) {
        if (input.files[0].size > 10 * 1024 * 1024) { // 10MB
            showToast('حجم الصورة كبير جداً (الحد الأقصى 10MB)', 'error');
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = function(e) {
            currentChatImage = {
                data: e.target.result,
                name: input.files[0].name,
                size: formatFileSize(input.files[0].size)
            };
            
            // عرض المعاينة
            document.getElementById('chatImagePreview').src = e.target.result;
            document.getElementById('imageSize').textContent = currentChatImage.size;
            document.getElementById('imagePreviewContainer').classList.remove('hidden');
            
            showToast('تم إضافة صورة للإرسال', 'success');
        }
        
        reader.readAsDataURL(input.files[0]);
    }
}

// إزالة معاينة الصورة
function removeImagePreview() {
    currentChatImage = null;
    document.getElementById('chatImagePreview').src = '';
    document.getElementById('imagePreviewContainer').classList.add('hidden');
    document.getElementById('chatImage').value = '';
}

// تنسيق حجم الملف
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// تحديث عداد الأحرف
function updateMessageCounter() {
    const input = document.getElementById('messageInput');
    const counter = document.getElementById('messageCounter');
    const maxLength = 500;
    
    const currentLength = input.value.length;
    counter.textContent = `${currentLength}/${maxLength}`;
    
    if (currentLength > maxLength * 0.8) {
        counter.classList.add('text-yellow-600');
    } else {
        counter.classList.remove('text-yellow-600');
    }
    
    if (currentLength > maxLength) {
        counter.classList.add('text-red-600');
        input.value = input.value.substring(0, maxLength);
    } else {
        counter.classList.remove('text-red-600');
    }
}

// إرسال رسالة جديدة
document.getElementById('chatForm').addEventListener('submit', function(e) {
    e.preventDefault();
    sendChatMessage();
});

function sendChatMessage() {
    if (!currentUser) return;
    
    const messageInput = document.getElementById('messageInput');
    const messageText = messageInput.value.trim();
    
    if (!messageText && !currentChatImage) {
        showToast('الرجاء كتابة رسالة أو إضافة صورة', 'warning');
        return;
    }
    
    // إنشاء الرسالة
    const newMessage = {
        id: Date.now().toString(),
        userId: currentUser.id,
        userName: currentUser.name,
        text: messageText,
        image: currentChatImage ? currentChatImage.data : null,
        timestamp: new Date().toISOString(),
        isEdited: false
    };
    
    // إضافة الرسالة
    chatMessages.push(newMessage);
    
    // حفظ في localStorage
    localStorage.setItem('chat_messages', JSON.stringify(chatMessages));
    
    // عرض الرسالة
    renderChatMessages();
    
    // إعادة تعيين الحقول
    messageInput.value = '';
    removeImagePreview();
    updateMessageCounter();
    
    // إشعار للمستخدمين الآخرين (محاكاة)
    if (messageText || currentChatImage) {
        const action = currentChatImage ? 'صورة' : 'رسالة';
        showNotification('رسالة جديدة', `أرسل ${currentUser.name} ${action} في الدردشة`, 'comment', false);
    }
    
    // تأثير صوتي بسيط
    playMessageSound();
}

// تشغيل صوت الرسالة
function playMessageSound() {
    try {
        const audio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==');
        audio.volume = 0.3;
        audio.play().catch(() => {});
    } catch (e) {}
}

// فتح صورة في نافذة كبيرة
function openImageModal(imageSrc) {
    // يمكنك إضافة نافذة مودال للصور هنا
    // لأغراض العرض البسيطة، سأفتحها في نافذة جديدة
    window.open(imageSrc, '_blank');
}

// مسح المحادثة
function clearChat() {
    showConfirmModal(
        'مسح جميع الرسائل',
        'هل أنت متأكد من مسح جميع الرسائل؟ لا يمكن التراجع عن هذا الإجراء.',
        'warning',
        function() {
            chatMessages = [];
            localStorage.removeItem('chat_messages');
            renderChatMessages();
            showToast('تم مسح المحادثة بنجاح', 'success');
        }
    );
}

// تحديث صفحة showPage لدعم الشات
function showPage(pageId) {
    document.getElementById('userPanel').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('mainPage').classList.add('hidden');
    document.getElementById('profilePage').classList.add('hidden');
    document.getElementById('chatPage').classList.add('hidden');
    
    if (pageId === 'userPage') {
        document.getElementById('userPanel').classList.remove('hidden');
        updateUserPanel();
    } else if (pageId === 'adminPage') {
        document.getElementById('adminPanel').classList.remove('hidden');
        updateAdminPanel();
    } else if (pageId === 'profilePage') {
        document.getElementById('profilePage').classList.remove('hidden');
        loadProfileData();
    } else if (pageId === 'chatPage') {
        document.getElementById('chatPage').classList.remove('hidden');
        loadChatData();
    }
}

// إضافة دالة تأكيد عامة
function showConfirmModal(title, message, type, onConfirm) {
    // إنشاء مودال التأكيد
    const modalHtml = `
        <div id="confirmModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full transform transition-all duration-300 scale-100">
                <div class="p-6">
                    <div class="flex items-center gap-3 mb-4">
                        <div class="w-12 h-12 rounded-full ${type === 'warning' ? 'bg-yellow-100 dark:bg-yellow-900' : 'bg-red-100 dark:bg-red-900'} flex items-center justify-center">
                            <i class="fas fa-exclamation-triangle ${type === 'warning' ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'} text-xl"></i>
                        </div>
                        <div>
                            <h3 class="font-bold text-lg text-gray-900 dark:text-white">${title}</h3>
                        </div>
                    </div>
                    
                    <p class="text-gray-700 dark:text-gray-300 mb-6">${message}</p>
                    
                    <div class="flex gap-3 justify-end">
                        <button onclick="closeConfirmModal()" 
                                class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                            إلغاء
                        </button>
                        <button onclick="confirmAction()" 
                                class="px-4 py-2 rounded-lg ${type === 'warning' ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-red-500 hover:bg-red-600'} text-white transition-colors">
                            تأكيد
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // إضافة المودال للصفحة
    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHtml;
    document.body.appendChild(modalContainer);
    
    // دالة الإغلاق
    window.closeConfirmModal = function() {
        document.getElementById('confirmModal').remove();
    };
    
    // دالة التأكيد
    window.confirmAction = function() {
        onConfirm();
        closeConfirmModal();
    };
}

// إرسال رسالة جديدة
function sendChatMessage() {
    if (!currentUser) return;
    
    const messageInput = document.getElementById('messageInput');
    const messageText = messageInput.value.trim();
    const sendBtn = document.getElementById('sendMessageBtn');
    
    if (!messageText && !currentChatImage) {
        showToast('الرجاء كتابة رسالة أو إضافة صورة', 'warning');
        return;
    }
    
    // تعطيل زر الإرسال مؤقتاً لمنع الإرسال المتعدد
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    
    // محاكاة وقت الإرسال (200ms فقط)
    setTimeout(() => {
        try {
            // إنشاء الرسالة
            const newMessage = {
                id: Date.now().toString(),
                userId: currentUser.id,
                userName: currentUser.name,
                userRank: currentUser.rank || 'موظف',
                userDepartment: currentUser.department || 'غير محدد',
                text: messageText,
                image: currentChatImage ? currentChatImage.data : null,
                timestamp: new Date().toISOString(),
                isEdited: false
            };
            
            // إضافة الرسالة للمصفوفة
            chatMessages.push(newMessage);
            
            // حفظ في localStorage
            localStorage.setItem('chat_messages', JSON.stringify(chatMessages));
            
            // عرض الرسالة مباشرة بدون انتظار
            const messagesContainer = document.getElementById('chatMessages');
            const noMessages = document.getElementById('noMessages');
            
            if (noMessages) noMessages.classList.add('hidden');
            
            const messageElement = createMessageElement(newMessage);
            messageElement.classList.add('chat-message');
            messagesContainer.appendChild(messageElement);
            
            // التمرير للأسفل
            setTimeout(() => {
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
                
                // تأثير بسيط للرسالة الجديدة
                messageElement.style.animation = 'fadeInUp 0.3s ease-out';
                
                // إعادة تعيين الحقول
                messageInput.value = '';
                removeImagePreview();
                updateMessageCounter();
                
                // إعادة تمكين زر الإرسال
                sendBtn.disabled = false;
                sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
                
                // إشعار
                showToast('تم إرسال الرسالة بنجاح', 'success');
                
                // تأثير صوتي
                playMessageSound();
                
                // محاكاة وصول رد (اختياري)
                simulateReplyIfNeeded();
                
            }, 50);
            
        } catch (error) {
            console.error('خطأ في إرسال الرسالة:', error);
            showToast('حدث خطأ في إرسال الرسالة', 'error');
            
            // إعادة تمكين زر الإرسال في حالة الخطأ
            sendBtn.disabled = false;
            sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
        }
    }, 200); // وقت محاكاة الإرسال
}// إنشاء عنصر رسالة (نسخة محسنة)
function createMessageElement(message) {
    const isCurrentUser = message.userId === currentUser.id;
    const messageTime = new Date(message.timestamp).toLocaleTimeString('ar-SA', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const messageDate = new Date(message.timestamp).toLocaleDateString('ar-SA', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `mb-3 ${isCurrentUser ? 'text-right' : 'text-left'}`;
    
    // تحديد لون المستخدم بناءً على الهاش
    const userColor = getUserColor(message.userId);
    
    let contentHTML = '';
    
    if (message.image) {
        contentHTML = `
            <div class="mb-2">
                <img src="${message.image}" 
                     alt="صورة مرفقة" 
                     class="max-w-xs rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer hover:opacity-90 transition-opacity"
                     onclick="openImageModal('${message.image}')">
                ${message.text ? `<p class="mt-2 text-sm">${message.text}</p>` : ''}
            </div>
        `;
    } else if (message.text) {
        contentHTML = `<p class="text-sm leading-relaxed">${message.text}</p>`;
    }
    
    messageDiv.innerHTML = `
        <div class="inline-block max-w-xs lg:max-w-md ${isCurrentUser ? 'ml-auto' : ''} animate__animated animate__fadeInUp" style="animation-duration: 0.3s">
            <div class="mb-1 flex items-center gap-2 ${isCurrentUser ? 'justify-end' : 'justify-start'}">
                <span class="text-xs text-gray-500 dark:text-gray-400">${messageDate}</span>
                <span class="text-xs text-gray-500 dark:text-gray-400">${messageTime}</span>
            </div>
            
            <div class="${isCurrentUser ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white'} p-3 rounded-2xl ${isCurrentUser ? 'rounded-tr-none' : 'rounded-tl-none'} shadow-sm">
                ${!isCurrentUser ? `
                    <div class="flex items-center gap-2 mb-2">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs" style="background: ${userColor}">
                            ${message.userName.charAt(0)}
                        </div>
                        <div>
                            <span class="font-bold text-sm">${message.userName}</span>
                            ${message.userRank ? `<span class="text-xs text-gray-500 dark:text-gray-400 block">${message.userRank}</span>` : ''}
                        </div>
                    </div>
                ` : ''}
                
                ${contentHTML}
                
                ${message.isEdited ? `
                    <div class="mt-1 text-xs opacity-75 flex items-center gap-1 ${isCurrentUser ? 'justify-end' : 'justify-start'}">
                        <i class="fas fa-edit text-xs"></i>
                        <span>معدل</span>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    return messageDiv;
}

// تحديد لون للمستخدم بناءً على الهاش
function getUserColor(userId) {
    const colors = [
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    ];
    
    // توليد رقم عشوائي ثابت بناءً على userId
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
        hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const index = Math.abs(hash) % colors.length;
    return colors[index];
}// متغير لتتبع آخر تحديث
let lastChatUpdate = Date.now();
let chatAutoUpdateInterval = null;

// بدء التحديث التلقائي للشات
function startChatAutoUpdate() {
    if (chatAutoUpdateInterval) {
        clearInterval(chatAutoUpdateInterval);
    }
    
    chatAutoUpdateInterval = setInterval(() => {
        checkForNewMessages();
        updateOnlineUsers();
    }, 2000); // تحديث كل 2 ثانية
}

// إيقاف التحديث التلقائي
function stopChatAutoUpdate() {
    if (chatAutoUpdateInterval) {
        clearInterval(chatAutoUpdateInterval);
        chatAutoUpdateInterval = null;
    }
}

// التحقق من وجود رسائل جديدة
function checkForNewMessages() {
    try {
        const savedMessages = localStorage.getItem('chat_messages');
        if (!savedMessages) return;
        
        const parsedMessages = JSON.parse(savedMessages);
        
        // التحقق إذا كان هناك رسائل جديدة
        if (parsedMessages.length > chatMessages.length) {
            const newMessages = parsedMessages.slice(chatMessages.length);
            
            // إضافة الرسائل الجديدة
            newMessages.forEach(message => {
                // تأكد من عدم إضافة رسائل مكررة
                if (!chatMessages.some(m => m.id === message.id)) {
                    chatMessages.push(message);
                    
                    // عرض الرسالة الجديدة إذا كنا في صفحة الشات
                    if (!document.getElementById('chatPage').classList.contains('hidden')) {
                        const messagesContainer = document.getElementById('chatMessages');
                        const noMessages = document.getElementById('noMessages');
                        
                        if (noMessages) noMessages.classList.add('hidden');
                        
                        const messageElement = createMessageElement(message);
                        messageElement.classList.add('chat-message');
                        messagesContainer.appendChild(messageElement);
                        
                        // التمرير للأسفل فقط إذا كانت الرسالة ليست من المستخدم الحالي
                        if (message.userId !== currentUser.id) {
                            setTimeout(() => {
                                messagesContainer.scrollTop = messagesContainer.scrollHeight;
                                playMessageSound(); // صوت للرسائل الجديدة
                            }, 100);
                        }
                    }
                }
            });
        }
        
        // تحديث الوقت الأخير
        lastChatUpdate = Date.now();
        
    } catch (error) {
        console.error('خطأ في التحقق من الرسائل الجديدة:', error);
    }
}// فتح صفحة الشات (محدثة)
function openChatPage() {
    if (!currentUser) {
        showToast('يجب تسجيل الدخول أولاً', 'error');
        return;
    }
    
    // إخفاء جميع الصفحات
    document.getElementById('userPanel').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('mainPage').classList.add('hidden');
    document.getElementById('profilePage').classList.add('hidden');
    document.getElementById('chatPage').classList.remove('hidden');
    
    // تحميل بيانات الشات
    loadChatData();
    
    // تحديث قائمة المستخدمين
    updateOnlineUsers();
    
    // بدء التحديث التلقائي
    startChatAutoUpdate();
    
    // إشعار
    showNotification('فتح الدردشة', `مرحباً ${currentUser.name} في غرفة الدردشة`, 'comments');
    
    // التركيز على حقل الرسالة
    setTimeout(() => {
        document.getElementById('messageInput').focus();
        
        // التمرير لآخر رسالة
        const messagesContainer = document.getElementById('chatMessages');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 300);
    
    // إضافة حدث لإدخال الرسالة بالإدخال
    document.getElementById('messageInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendChatMessage();
        }
    });
}



// دالة تحميل وطباعة PDF بتصميم طويل
function downloadAndPrintPDF() {
    // تأثير تحميل
    showLoadingEffect();
    
    // تأخير بسيط للتأثير
    setTimeout(() => {
        try {
            // 1. إنشاء التقرير الطويل
            const reportHTML = createLongReport();
            
            // 2. فتح النافذة
            const printWindow = window.open('', '_blank', 'width=800,height=900');
            
            // 3. كتابة المحتوى
            printWindow.document.write(reportHTML);
            printWindow.document.close();
            
            // 4. بعد التحميل، نعطي خيارين
            setTimeout(() => {
                showPrintOptions(printWindow);
            }, 1000);
            
        } catch (error) {
            console.error('خطأ:', error);
            alert('حدث خطأ، جاري استخدام النسخة البسيطة...');
            simplePDFDownload();
        }
    }, 500);
}

// تأثير التحميل
function showLoadingEffect() {
    const loadingHTML = `
        <div id="pdfLoading" style="
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            z-index: 99999;
            color: white;
            font-family: Arial;
        ">
            <div style="
                width: 80px;
                height: 80px;
                border: 5px solid #f3f3f3;
                border-top: 5px solid #3498db;
                border-radius: 50%;
                animation: spin 1s linear infinite;
                margin-bottom: 20px;
            "></div>
            <h2 style="font-size: 24px; margin-bottom: 10px;">🚀 جاري إنشاء التقرير</h2>
            <p style="opacity: 0.8;">تصميم طويل ومفصل لجميع الطلبات...</p>
            <style>
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            </style>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', loadingHTML);
    
    // إزالة التأثير بعد 3 ثواني
    setTimeout(() => {
        const loadingEl = document.getElementById('pdfLoading');
        if (loadingEl) loadingEl.remove();
    }, 3000);
}

// إنشاء تقرير طويل بتصميم عصري
function createLongReport() {
    const requestsData = JSON.parse(localStorage.getItem('attendance_requests') || '[]');
    const usersData = JSON.parse(localStorage.getItem('attendance_users') || '[]');
    const now = new Date();
    
    // إحصائيات
    const stats = {
        total: requestsData.length,
        leaves: requestsData.filter(r => r.type === 'إجازة').length,
        resigns: requestsData.filter(r => r.type === 'استقالة').length,
        pending: requestsData.filter(r => r.status === 'معلق').length,
        approved: requestsData.filter(r => r.status === 'مقبول').length,
        rejected: requestsData.filter(r => r.status === 'مرفوض').length
    };
    
    return `
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>تقرير طلبات الموظفين - تصميم طويل</title>
        <style>
            @page {
                size: A4;
                margin: 15mm;
            }
            
            @media print {
                body {
                    zoom: 0.9;
                }
                
                .no-print {
                    display: none !important;
                }
            }
            
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Segoe UI', 'Tahoma', Geneva, Verdana, sans-serif;
            }
            
            body {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                padding: 20px;
            }
            
            .report-container {
                max-width: 1000px;
                margin: 0 auto;
                background: white;
                border-radius: 20px;
                overflow: hidden;
                box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            }
            
            /* الهيدر */
            .report-header {
                background: linear-gradient(135deg, #1a237e 0%, #311b92 100%);
                color: white;
                padding: 40px;
                text-align: center;
                position: relative;
                overflow: hidden;
            }
            
            .report-header::before {
                content: '';
                position: absolute;
                top: -50%;
                left: -50%;
                width: 200%;
                height: 200%;
                background: radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px);
                background-size: 20px 20px;
                animation: float 20s linear infinite;
            }
            
            .report-title {
                font-size: 36px;
                font-weight: 800;
                margin-bottom: 10px;
                position: relative;
                z-index: 1;
            }
            
            .report-subtitle {
                font-size: 18px;
                opacity: 0.9;
                margin-bottom: 20px;
                position: relative;
                z-index: 1;
            }
            
            .date-time {
                background: rgba(255,255,255,0.1);
                padding: 15px 30px;
                border-radius: 50px;
                display: inline-block;
                position: relative;
                z-index: 1;
            }
            
            /* البطاقات */
            .stats-cards {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 20px;
                padding: 30px;
                background: #f8f9fa;
            }
            
            .stat-card {
                background: white;
                padding: 25px;
                border-radius: 15px;
                text-align: center;
                box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                transition: transform 0.3s ease;
                border-top: 5px solid;
            }
            
            .stat-card:hover {
                transform: translateY(-5px);
            }
            
            .stat-card.total { border-color: #3498db; }
            .stat-card.leaves { border-color: #2ecc71; }
            .stat-card.resigns { border-color: #e74c3c; }
            .stat-card.pending { border-color: #f39c12; }
            .stat-card.approved { border-color: #27ae60; }
            .stat-card.rejected { border-color: #c0392b; }
            
            .stat-number {
                font-size: 36px;
                font-weight: bold;
                margin-bottom: 10px;
            }
            
            .stat-label {
                color: #666;
                font-size: 14px;
            }
            
            /* الجدول */
            .table-section {
                padding: 30px;
            }
            
            .section-title {
                font-size: 24px;
                font-weight: 700;
                color: #2c3e50;
                margin-bottom: 25px;
                padding-bottom: 15px;
                border-bottom: 2px solid #3498db;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .requests-table {
                width: 100%;
                border-collapse: separate;
                border-spacing: 0;
            }
            
            .requests-table thead {
                background: linear-gradient(135deg, #3498db 0%, #2c3e50 100%);
                color: white;
            }
            
            .requests-table th {
                padding: 18px;
                text-align: center;
                font-weight: 600;
                position: sticky;
                top: 0;
            }
            
            .requests-table th:first-child {
                border-top-right-radius: 10px;
            }
            
            .requests-table th:last-child {
                border-top-left-radius: 10px;
            }
            
            .requests-table tbody tr {
                transition: background 0.3s ease;
                border-bottom: 1px solid #eee;
            }
            
            .requests-table tbody tr:hover {
                background: #f8f9fa;
            }
            
            .requests-table td {
                padding: 16px;
                text-align: center;
                border-bottom: 1px solid #eee;
            }
            
            .user-cell {
                font-weight: 600;
                color: #2c3e50;
            }
            
            .type-badge {
                display: inline-block;
                padding: 6px 16px;
                border-radius: 20px;
                font-size: 12px;
                font-weight: 600;
            }
            
            .type-leave {
                background: #d5f4e6;
                color: #27ae60;
            }
            
            .type-resign {
                background: #fadbd8;
                color: #c0392b;
            }
            
            .status-badge {
                display: inline-block;
                padding: 8px 20px;
                border-radius: 20px;
                font-size: 13px;
                font-weight: 700;
            }
            
            .status-pending {
                background: #fef9e7;
                color: #f39c12;
                border: 2px solid #f39c12;
            }
            
            .status-approved {
                background: #e8f6f3;
                color: #27ae60;
                border: 2px solid #27ae60;
            }
            
            .status-rejected {
                background: #fbeeee;
                color: #c0392b;
                border: 2px solid #c0392b;
            }
            
            /* التفاصيل */
            .details-row {
                background: #f8f9fa !important;
            }
            
            .details-cell {
                padding: 20px !important;
                border-left: 4px solid #3498db;
                background: white;
            }
            
            .reason-text {
                color: #666;
                line-height: 1.6;
            }
            
            /* الفوتر */
            .report-footer {
                background: linear-gradient(135deg, #2c3e50 0%, #1a252f 100%);
                color: white;
                padding: 40px;
                text-align: center;
            }
            
            .footer-logo {
                font-size: 28px;
                font-weight: 800;
                margin-bottom: 20px;
                background: linear-gradient(135deg, #3498db, #2ecc71);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
            }
            
            .footer-info {
                opacity: 0.8;
                line-height: 1.8;
            }
            
            /* الأنيميشن */
            @keyframes float {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            
            .stripe-row:nth-child(even) {
                background: #f8fafc;
            }
            
            /* أزرار التحكم */
            .control-buttons {
                position: fixed;
                bottom: 30px;
                right: 30px;
                display: flex;
                gap: 15px;
                z-index: 1000;
            }
            
            .print-btn, .download-btn {
                padding: 15px 30px;
                border-radius: 50px;
                border: none;
                font-weight: bold;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 16px;
                transition: all 0.3s ease;
                box-shadow: 0 10px 20px rgba(0,0,0,0.2);
            }
            
            .print-btn {
                background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
                color: white;
            }
            
            .download-btn {
                background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
                color: white;
            }
            
            .print-btn:hover, .download-btn:hover {
                transform: translateY(-5px);
                box-shadow: 0 15px 30px rgba(0,0,0,0.3);
            }
        </style>
    </head>
    <body>
        <div class="report-container">
            
            <!-- الهيدر -->
            <div class="report-header">
                <h1 class="report-title">📊 تقرير طلبات الموظفين الشامل</h1>
                <p class="report-subtitle">نظام إدارة الموظفين المتطور - تصميم طويل وعصري</p>
                <div class="date-time">
                    <i class="fas fa-calendar ml-2"></i>
                    ${now.toLocaleDateString('ar-SA', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                    })}
                    <i class="fas fa-clock mr-2 ml-4"></i>
                    ${now.toLocaleTimeString('ar-SA', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                    })}
                </div>
            </div>
            
            <!-- الإحصائيات -->
            <div class="stats-cards">
                <div class="stat-card total">
                    <div class="stat-number">${stats.total}</div>
                    <div class="stat-label">إجمالي الطلبات</div>
                </div>
                <div class="stat-card leaves">
                    <div class="stat-number">${stats.leaves}</div>
                    <div class="stat-label">طلبات إجازة</div>
                </div>
                <div class="stat-card resigns">
                    <div class="stat-number">${stats.resigns}</div>
                    <div class="stat-label">طلبات استقالة</div>
                </div>
                <div class="stat-card pending">
                    <div class="stat-number">${stats.pending}</div>
                    <div class="stat-label">طلبات معلقة</div>
                </div>
                <div class="stat-card approved">
                    <div class="stat-number">${stats.approved}</div>
                    <div class="stat-label">طلبات مقبولة</div>
                </div>
                <div class="stat-card rejected">
                    <div class="stat-number">${stats.rejected}</div>
                    <div class="stat-label">طلبات مرفوضة</div>
                </div>
            </div>
            
            <!-- الجدول -->
            <div class="table-section">
                <h2 class="section-title">
                    <i class="fas fa-list-alt"></i>
                    تفاصيل جميع الطلبات
                </h2>
                
                <table class="requests-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>الموظف</th>
                            <th>القسم</th>
                            <th>نوع الطلب</th>
                            <th>الحالة</th>
                            <th>التاريخ</th>
                            <th>التفاصيل</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${requestsData.map((req, index) => {
                            const user = usersData.find(u => u.id === req.userId);
                            const date = new Date(req.timestamp);
                            
                            return `
                                <tr class="stripe-row">
                                    <td><strong>${index + 1}</strong></td>
                                    <td class="user-cell">${user?.name || req.username}</td>
                                    <td>${user?.department || 'غير محدد'}</td>
                                    <td>
                                        <span class="type-badge ${req.type === 'إجازة' ? 'type-leave' : 'type-resign'}">
                                            ${req.type}
                                        </span>
                                    </td>
                                    <td>
                                        <span class="status-badge status-${req.status}">
                                            ${req.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div style="font-weight: bold;">${date.toLocaleDateString('ar-SA')}</div>
                                        <div style="font-size: 12px; color: #666;">${date.toLocaleTimeString('ar-SA')}</div>
                                    </td>
                                    <td>
                                        ${req.type === 'إجازة' ? 
                                            `<div style="color: #27ae60; font-weight: bold;">المدة: ${req.duration}</div>
                                             <div style="font-size: 12px;">البدء: ${req.startDate}</div>` : 
                                            `<div style="color: #c0392b; font-weight: bold;">النهاية: ${req.endDate}</div>`
                                        }
                                    </td>
                                </tr>
                                ${req.reason ? `
                                <tr class="details-row">
                                    <td colspan="7" class="details-cell">
                                        <div style="display: flex; align-items: center; gap: 10px;">
                                            <i class="fas fa-comment-dots" style="color: #3498db;"></i>
                                            <div>
                                                <div style="font-weight: bold; color: #2c3e50; margin-bottom: 5px;">سبب الطلب:</div>
                                                <div class="reason-text">${req.reason}</div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                ` : ''}
                            `;
                        }).join('')}
                    </tbody>
                </table>
                
                <!-- ملخص -->
                ${requestsData.length > 50 ? `
                <div style="margin-top: 30px; padding: 20px; background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); border-radius: 10px; border-left: 5px solid #3498db;">
                    <h3 style="color: #2c3e50; margin-bottom: 10px;">
                        <i class="fas fa-chart-bar ml-2"></i>
                        ملخص التقرير
                    </h3>
                    <p style="color: #666;">
                        • تم عرض ${Math.min(50, requestsData.length)} طلب من أصل ${requestsData.length} طلب<br>
                        • آخر تحديث: ${now.toLocaleString('ar-SA')}<br>
                        • التقرير يشمل جميع أنواع الطلبات بجميع حالاتها
                    </p>
                </div>
                ` : ''}
            </div>
            
            <!-- الفوتر -->
            <div class="report-footer">
                <div class="footer-logo">نظام إدارة الموظفين الذكي</div>
                <div class="footer-info">
                    <p>تم إنشاء هذا التقرير تلقائياً بواسطة النظام</p>
                    <p>يمكنك حفظ هذا التقرير كملف PDF عن طريق الضغط على Ctrl+P</p>
                    <p style="margin-top: 20px; font-size: 12px; opacity: 0.6;">
                        رقم التقرير: REP-${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}-${requestsData.length}
                    </p>
                </div>
            </div>
        </div>
        
        <!-- أزرار التحكم -->
        <div class="control-buttons no-print">
            <button onclick="window.print()" class="print-btn">
                <i class="fas fa-print"></i>
                طباعة / حفظ PDF
            </button>
            <button onclick="downloadAsPDF()" class="download-btn">
                <i class="fas fa-download"></i>
                تحميل مباشر
            </button>
        </div>
        
        <script>
            // دالة التحميل المباشر
            function downloadAsPDF() {
                window.print();
            }
            
            // طباعة تلقائية بعد التحميل
            setTimeout(() => {
                // يمكن تفعيل هذا إذا تريد الطباعة التلقائية
                // window.print();
            }, 2000);
            
            // إضافة تأثيرات
            document.addEventListener('DOMContentLoaded', function() {
                // تأثير عند التمرير على الصفوف
                const rows = document.querySelectorAll('.requests-table tbody tr:not(.details-row)');
                rows.forEach(row => {
                    row.addEventListener('mouseenter', function() {
                        this.style.transform = 'scale(1.01)';
                        this.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
                    });
                    
                    row.addEventListener('mouseleave', function() {
                        this.style.transform = 'scale(1)';
                        this.style.boxShadow = 'none';
                    });
                });
            });
        </script>
    </body>
    </html>
    `;
}



// ===== إدارة الاجتماعات للمدير =====

// تحميل قائمة الاجتماعات
function loadMeetingsManagement() {
    try {
        const meetingsData = JSON.parse(localStorage.getItem('attendance_meetings') || '[]');
        const table = document.getElementById('meetingsManagementTable');
        
        if (meetingsData.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center py-8 text-gray-500 dark:text-gray-400">
                        <i class="fas fa-calendar-times text-3xl mb-3"></i>
                        <p>لا توجد اجتماعات</p>
                        <p class="text-sm mt-2">يمكنك إنشاء اجتماع جديد</p>
                    </td>
                </tr>
            `;
            updateMeetingsStats(meetingsData);
            return;
        }
        
        // ترتيب الاجتماعات حسب التاريخ (الأحدث أولاً)
        const sortedMeetings = meetingsData.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        let html = '';
        
        sortedMeetings.forEach((meeting, index) => {
            const meetingDate = new Date(meeting.date);
            const now = new Date();
            const isPast = meetingDate < now;
            const status = isPast ? 'منتهي' : 'قادم';
            const statusClass = isPast ? 'badge badge-secondary' : 'badge badge-success';
            
            const dateStr = meetingDate.toLocaleDateString('ar-SA', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            
            const timeStr = meetingDate.toLocaleTimeString('ar-SA', {
                hour: '2-digit',
                minute: '2-digit'
            });
            
            const createdDate = new Date(meeting.createdAt || meeting.timestamp || Date.now());
            const createdStr = createdDate.toLocaleDateString('ar-SA');
            
            // تقصير الرابط للعرض
            const shortUrl = meeting.url.length > 30 
                ? meeting.url.substring(0, 30) + '...' 
                : meeting.url;
            
            html += `
                <tr>
                    <td class="text-gray-800 dark:text-white">${index + 1}</td>
                    <td class="text-gray-800 dark:text-white">
                        <a href="${meeting.url}" target="_blank" class="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300" 
                           title="${meeting.url}">
                            <i class="fas fa-external-link-alt ml-1"></i>
                            ${shortUrl}
                        </a>
                    </td>
                    <td class="text-gray-800 dark:text-white">
                        <div class="font-bold">${dateStr}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">${timeStr}</div>
                    </td>
                    <td class="text-gray-800 dark:text-white">${meeting.createdBy || 'المدير'}</td>
                    <td class="text-gray-800 dark:text-white">${createdStr}</td>
                    <td><span class="${statusClass}">${status}</span></td>
                    <td class="text-gray-800 dark:text-white">
                        <span class="text-sm">${meeting.participants ? meeting.participants.length : 0}</span>
                        <button onclick="viewMeetingParticipants(${index})" class="btn btn-info btn-sm mr-2">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                    <td>
                        <div class="flex gap-1">
                            <button onclick="joinMeetingAdmin('${meeting.url}')" class="btn btn-success btn-sm" title="انضم للاجتماع">
                                <i class="fas fa-video"></i>
                            </button>
                            <button onclick="editMeeting(${index})" class="btn btn-primary btn-sm" title="تعديل">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button onclick="deleteMeetingAdmin(${index}, '${meeting.url.substring(0, 20)}...')" class="btn btn-danger btn-sm" title="حذف">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        table.innerHTML = html;
        updateMeetingsStats(sortedMeetings);
        
    } catch (error) {
        console.error('خطأ في تحميل جدول الاجتماعات:', error);
        document.getElementById('meetingsManagementTable').innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-red-500 py-4">
                    <i class="fas fa-exclamation-triangle"></i>
                    خطأ في تحميل الاجتماعات
                </td>
            </tr>
        `;
    }
}

// تحديث إحصائيات الاجتماعات
function updateMeetingsStats(meetings) {
    try {
        const now = new Date();
        
        // حساب الإحصائيات
        const total = meetings.length;
        const upcoming = meetings.filter(m => new Date(m.date) > now).length;
        const past = meetings.filter(m => new Date(m.date) <= now).length;
        const participants = meetings.reduce((sum, meeting) => 
            sum + (meeting.participants ? meeting.participants.length : 0), 0);
        
        // تحديث الأرقام
        document.getElementById('totalMeetings').textContent = total;
        document.getElementById('upcomingMeetings').textContent = upcoming;
        document.getElementById('pastMeetings').textContent = past;
        document.getElementById('totalParticipants').textContent = participants;
        
    } catch (error) {
        console.error('خطأ في تحديث إحصائيات الاجتماعات:', error);
    }
}

// فتح نافذة تعديل الاجتماع
function editMeeting(meetingIndex) {
    try {
        const meetingsData = JSON.parse(localStorage.getItem('attendance_meetings') || '[]');
        const meeting = meetingsData[meetingIndex];
        
        if (!meeting) {
            showToast('الاجتماع غير موجود', 'error');
            return;
        }
        
        // تعبئة النموذج
        document.getElementById('editMeetingId').value = meetingIndex;
        document.getElementById('editMeetingUrl').value = meeting.url;
        
        // تنسيق التاريخ والوقت
        const meetingDate = new Date(meeting.date);
        const formattedDate = meetingDate.toISOString().slice(0, 16);
        document.getElementById('editMeetingDate').value = formattedDate;
        
        document.getElementById('editMeetingNote').value = meeting.note || '';
        
        // تحديد الحالة
        const now = new Date();
        const status = meetingDate < now ? 'منتهي' : 'قادم';
        document.getElementById('editMeetingStatus').value = status;
        
        // فتح النافذة
        openModal('editMeetingModal');
        
    } catch (error) {
        console.error('خطأ في فتح تعديل الاجتماع:', error);
        showToast('حدث خطأ في تحميل بيانات الاجتماع', 'error');
    }
}

// تحديث الاجتماع
function updateMeeting(event) {
    event.preventDefault();
    
    try {
        const meetingIndex = parseInt(document.getElementById('editMeetingId').value);
        const meetingsData = JSON.parse(localStorage.getItem('attendance_meetings') || '[]');
        
        if (isNaN(meetingIndex) || meetingIndex < 0 || meetingIndex >= meetingsData.length) {
            showToast('الاجتماع غير موجود', 'error');
            return;
        }
        
        // تحديث البيانات
        meetingsData[meetingIndex].url = document.getElementById('editMeetingUrl').value;
        meetingsData[meetingIndex].date = document.getElementById('editMeetingDate').value;
        meetingsData[meetingIndex].note = document.getElementById('editMeetingNote').value;
        meetingsData[meetingIndex].status = document.getElementById('editMeetingStatus').value;
        meetingsData[meetingIndex].updatedAt = new Date().toISOString();
        meetingsData[meetingIndex].updatedBy = currentUser ? currentUser.name : 'المدير';
        
        // حفظ التغييرات
        localStorage.setItem('attendance_meetings', JSON.stringify(meetingsData));
        
        // إغلاق النافذة
        closeModal('editMeetingModal');
        
        // تحديث العرض
        loadMeetingsManagement();
        
        // إشعار للموظفين
        showNotification(
            'تحديث اجتماع',
            `تم تحديث اجتماع بواسطة ${currentUser ? currentUser.name : 'المدير'}`,
            'info',
            true
        );
        
        showToast('تم تحديث الاجتماع بنجاح', 'success');
        
    } catch (error) {
        console.error('خطأ في تحديث الاجتماع:', error);
        showToast('حدث خطأ في تحديث الاجتماع', 'error');
    }
}

// حذف الاجتماع (للمدير)
function deleteMeetingAdmin(meetingIndex, meetingTitle) {
    if (confirm(`هل أنت متأكد من حذف هذا الاجتماع؟\n${meetingTitle}`)) {
        try {
            const meetingsData = JSON.parse(localStorage.getItem('attendance_meetings') || '[]');
            
            if (meetingIndex >= 0 && meetingIndex < meetingsData.length) {
                // إزالة الاجتماع
                meetingsData.splice(meetingIndex, 1);
                
                // حفظ التغييرات
                localStorage.setItem('attendance_meetings', JSON.stringify(meetingsData));
                
                // تحديث العرض
                loadMeetingsManagement();
                
                // إشعار
                showNotification(
                    'حذف اجتماع',
                    `تم حذف اجتماع بواسطة ${currentUser ? currentUser.name : 'المدير'}`,
                    'warning',
                    true
                );
                
                showToast('تم حذف الاجتماع بنجاح', 'success');
            }
        } catch (error) {
            console.error('خطأ في حذف الاجتماع:', error);
            showToast('حدث خطأ في حذف الاجتماع', 'error');
        }
    }
}

// الانضمام للاجتماع (للمدير)
function joinMeetingAdmin(url) {
    if (!url.startsWith('http')) {
        url = 'https://' + url;
    }
    window.open(url, '_blank');
}

// تصفية الاجتماعات
function filterMeetings() {
    try {
        const searchTerm = document.getElementById('searchMeetings').value.toLowerCase();
        const statusFilter = document.getElementById('filterMeetingStatus').value;
        const dateFilter = document.getElementById('filterMeetingDate').value;
        
        const meetingsData = JSON.parse(localStorage.getItem('attendance_meetings') || '[]');
        const rows = document.querySelectorAll('#meetingsManagementTable tr');
        
        rows.forEach(row => {
            if (row.cells.length < 8) return;
            
            const url = row.cells[1].textContent.toLowerCase();
            const creator = row.cells[3].textContent.toLowerCase();
            const date = row.cells[2].textContent.toLowerCase();
            const status = row.cells[5].querySelector('span')?.textContent || '';
            const meetingDate = row.cells[4].textContent;
            
            // تطبيق الفلاتر
            const searchMatch = !searchTerm || 
                url.includes(searchTerm) || 
                creator.includes(searchTerm) || 
                date.includes(searchTerm);
            
            const statusMatch = !statusFilter || status === statusFilter;
            const dateMatch = !dateFilter || meetingDate === dateFilter;
            
            row.style.display = (searchMatch && statusMatch && dateMatch) ? '' : 'none';
        });
        
    } catch (error) {
        console.error('خطأ في تصفية الاجتماعات:', error);
    }
}

// تحديث القائمة
function refreshMeetingsList() {
    loadMeetingsManagement();
    showToast('تم تحديث قائمة الاجتماعات', 'success');
}

// عرض المشتركين في الاجتماع
function viewMeetingParticipants(meetingIndex) {
    try {
        const meetingsData = JSON.parse(localStorage.getItem('attendance_meetings') || '[]');
        const meeting = meetingsData[meetingIndex];
        
        if (!meeting) {
            showToast('الاجتماع غير موجود', 'error');
            return;
        }
        
        const participants = meeting.participants || [];
        
        let participantsHTML = '';
        if (participants.length === 0) {
            participantsHTML = '<p class="text-gray-500 dark:text-gray-400 text-center">لا يوجد مشتركين مسجلين</p>';
        } else {
            participantsHTML = '<ul class="space-y-2">';
            participants.forEach(participant => {
                participantsHTML += `
                    <li class="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                        <span class="text-gray-800 dark:text-white">${participant.name || 'مستخدم'}</span>
                        <span class="text-sm text-gray-500 dark:text-gray-400">${participant.time || ''}</span>
                    </li>
                `;
            });
            participantsHTML += '</ul>';
        }
        
        // عرض في نافذة منبثقة
        document.getElementById('requestDetailsTitle').textContent = `مشتركي الاجتماع`;
        document.getElementById('requestDetailsContent').innerHTML = `
            <div class="space-y-4">
                <p><strong>رابط الاجتماع:</strong> ${meeting.url}</p>
                <p><strong>تاريخ الاجتماع:</strong> ${new Date(meeting.date).toLocaleString('ar-SA')}</p>
                <hr>
                <h4 class="font-bold text-gray-800 dark:text-white">المشتركين (${participants.length}):</h4>
                ${participantsHTML}
            </div>
        `;
        
        openModal('requestDetailsModal');
        
    } catch (error) {
        console.error('خطأ في عرض المشتركين:', error);
        showToast('حدث خطأ في عرض المشتركين', 'error');
    }
}

// تحديث دالة showAdminTab لدعم التبويب الجديد
function showAdminTab(tabId) {
    try {
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.getElementById(tabId + 'Tab').classList.add('active');
        event.target.classList.add('active');
        
        if (tabId === 'meetingManagement') {
            loadMeetingsManagement();
        }
    } catch (error) {
        console.error('خطأ في تبديل تبويبات المدير:', error);
    }
}












// فتح القائمة المنبثقة
function openSettingsPanel() {
    document.getElementById("settingsPanel").style.display = "block";
    document.getElementById("overlay").style.display = "block";
}

// إغلاق القائمة المنبثقة
function closeSettingsPanel() {
    document.getElementById("settingsPanel").style.display = "none";
    document.getElementById("overlay").style.display = "none";
}


































// دالة فتح قائمة الإعدادات المنبثقة
function openSettingsDashboard() {
    console.log('✅ زر الإعدادات تم النقر عليه');
    
    // أنشئ نافذة الإعدادات المنبثقة
    const settingsDiv = document.createElement('div');
    settingsDiv.id = 'settingsPopupWindow';
    settingsDiv.innerHTML = `
        <style>
            #settingsPopupWindow {
                position: fixed;
                top: 0;
                right: 0;
                width: 100%;
                height: 100%;
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
                background: rgba(0,0,0,0.7);
            }
            .settings-content {
                background: #000;
                color: #fff;
                padding: 30px;
                border-radius: 15px;
                width: 90%;
                max-width: 400px;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 20px 60px rgba(0,0,0,0.8);
                animation: popupShow 0.3s ease;
                border: 1px solid #333;
            }
            @keyframes popupShow {
                from { opacity: 0; transform: scale(0.9); }
                to { opacity: 1; transform: scale(1); }
            }
            .settings-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 20px;
                border-bottom: 2px solid #000;
                padding-bottom: 10px;
            }
            .settings-header h3 {
                margin: 0;
                color: #fff;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .close-btn {
                background: #222;
                color: #fff;
                border: 1px solid #333;
                width: 35px;
                height: 35px;
                border-radius: 50%;
                cursor: pointer;
                font-size: 18px;
                transition: 0.3s;
            }
            .close-btn:hover {
                background: #333;
                transform: rotate(90deg);
            }
            .setting-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 12px 0;
                border-bottom: 1px solid #333;
                color: #fff;
            }
            .setting-item:last-child {
                border-bottom: none;
            }
            .setting-group {
                margin: 20px 0;
                padding: 15px;
                background: #111;
                border-radius: 10px;
                border: 1px solid #222;
            }
            .group-header {
                display: flex;
                align-items: center;
                gap: 10px;
                margin-bottom: 15px;
                color: #fff;
                font-weight: bold;
            }
            .toggle-switch {
                position: relative;
                display: inline-block;
                width: 50px;
                height: 24px;
            }
            .toggle-switch input {
                opacity: 0;
                width: 0;
                height: 0;
            }
            .toggle-slider {
                position: absolute;
                cursor: pointer;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background-color: #333;
                transition: .4s;
                border-radius: 34px;
                border: 1px solid #444;
            }
            .toggle-slider:before {
                position: absolute;
                content: "";
                height: 16px;
                width: 16px;
                left: 4px;
                bottom: 4px;
                background-color: #000;
                transition: .4s;
                border-radius: 50%;
                border: 1px solid #666;
            }
            input:checked + .toggle-slider {
                background-color: #000;
                border-color: #fff;
            }
            input:checked + .toggle-slider:before {
                transform: translateX(26px);
                background-color: #fff;
            }
            .save-btn {
                background: #000;
                color: #fff;
                border: 1px solid #333;
                padding: 12px 30px;
                border-radius: 8px;
                cursor: pointer;
                width: 100%;
                margin-top: 20px;
                font-size: 16px;
                transition: 0.3s;
                font-weight: bold;
            }
            .save-btn:hover {
                background: #111;
                transform: translateY(-2px);
                border-color: #666;
            }
            .select-style {
                background: #000;
                color: #fff;
                border: 1px solid #333;
                padding: 8px 12px;
                border-radius: 6px;
                width: 120px;
            }
            .select-style option {
                background: #000;
                color: #fff;
            }
            .color-picker {
                width: 30px;
                height: 30px;
                border: 1px solid #333;
                border-radius: 50%;
                cursor: pointer;
                background: #000;
            }
        </style>
        
        <div class="settings-content">
            <div class="settings-header">
                <h3><span>⚙️</span> الإعدادات</h3>
                <button class="close-btn" onclick="closeSettingsPopup()">×</button>
            </div>
            
            <!-- قسم الإشعارات -->
            <div class="setting-group">
                <div class="group-header">
                    <span>🔔</span>
                    <span>الإشعارات</span>
                </div>
                
                <div class="setting-item">
                    <span>تفعيل الإشعارات</span>
                    <label class="toggle-switch">
                        <input type="checkbox" id="popupNotif" checked>
                        <span class="toggle-slider"></span>
                    </label>
                </div>
                
                <div class="setting-item">
                    <span>صوت الإشعارات</span>
                    <label class="toggle-switch">
                        <input type="checkbox" id="popupSound" checked>
                        <span class="toggle-slider"></span>
                    </label>
                </div>
                
                <div class="setting-item">
                    <span>إشعارات البريد</span>
                    <label class="toggle-switch">
                        <input type="checkbox" id="emailNotif">
                        <span class="toggle-slider"></span>
                    </label>
                </div>
            </div>
            
            <!-- قسم المظهر -->
            <div class="setting-group">
                <div class="group-header">
                    <span>🎨</span>
                    <span>المظهر</span>
                </div>
                
                <div class="setting-item">
                    <span>الوضع الداكن</span>
                    <label class="toggle-switch">
                        <input type="checkbox" id="popupDarkMode">
                        <span class="toggle-slider"></span>
                    </label>
                </div>
                
                <div class="setting-item">
                    <span>لغة العرض</span>
                    <select class="select-style" id="languageSelect">
                        <option value="ar">العربية</option>
                        <option value="en">English</option>
                    </select>
                </div>
                
                <div class="setting-item">
                    <span>لون السمة</span>
                    <input type="color" class="color-picker" id="themeColor" value="#000000">
                </div>
            </div>
            
            <!-- قسم الخصوصية -->
            <div class="setting-group">
                <div class="group-header">
                    <span>🔒</span>
                    <span>الخصوصية</span>
                </div>
                
                <div class="setting-item">
                    <span>حفظ السجل</span>
                    <label class="toggle-switch">
                        <input type="checkbox" id="saveHistory" checked>
                        <span class="toggle-slider"></span>
                    </label>
                </div>
                
                <div class="setting-item">
                    <span>الملف الشخصي العام</span>
                    <label class="toggle-switch">
                        <input type="checkbox" id="publicProfile">
                        <span class="toggle-slider"></span>
                    </label>
                </div>
            </div>
            
            <button class="save-btn" onclick="savePopupSettings()">
                حفظ الإعدادات
            </button>
        </div>
    `;
    
    document.body.appendChild(settingsDiv);
}

// دالة إغلاق النافذة
function closeSettingsPopup() {
    const popup = document.getElementById('settingsPopupWindow');
    if (popup) {
        popup.remove();
    }
}

// دالة حفظ الإعدادات
function savePopupSettings() {
    const settings = {
        notifications: document.getElementById('popupNotif').checked,
        sound: document.getElementById('popupSound').checked,
        darkMode: document.getElementById('popupDarkMode').checked,
        emailNotifications: document.getElementById('emailNotif').checked,
        language: document.getElementById('languageSelect').value,
        themeColor: document.getElementById('themeColor').value,
        saveHistory: document.getElementById('saveHistory').checked,
        publicProfile: document.getElementById('publicProfile').checked
    };
    
    // حفظ في localStorage
    localStorage.setItem('userSettings', JSON.stringify(settings));
    
    // تطبيق الوضع الداكن
    if (settings.darkMode) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
    
    // تطبيق لون السمة
    document.documentElement.style.setProperty('--theme-color', settings.themeColor);
    
    // تطبيق اللغة
    document.documentElement.lang = settings.language;
    
    // إغلاق النافذة
    closeSettingsPopup();
    
    // إشعار النجاح
    alert('تم حفظ الإعدادات بنجاح!');
}

// تحميل الإعدادات المحفوظة عند بدء التشغيل
window.addEventListener('load', function() {
    const saved = localStorage.getItem('userSettings');
    if (saved) {
        const settings = JSON.parse(saved);
        
        // تطبيق الوضع الداكن
        if (settings.darkMode) {
            document.documentElement.classList.add('dark');
        }
        
        // تطبيق لون السمة
        if (settings.themeColor) {
            document.documentElement.style.setProperty('--theme-color', settings.themeColor);
        }
        
        // تطبيق اللغة
        if (settings.language) {
            document.documentElement.lang = settings.language;
        }
    }
});




















// عرض خيارات الطباعة
function showPrintOptions(printWindow) {
    const optionsHTML = `
        <div style="
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            padding: 40px;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.4);
            text-align: center;
            z-index: 999999;
            min-width: 400px;
        ">
            <h2 style="color: #2c3e50; margin-bottom: 20px;">🎉 التقرير جاهز!</h2>
            <p style="color: #666; margin-bottom: 30px;">اختر ما تريد فعله:</p>
            
            <div style="display: flex; flex-direction: column; gap: 15px;">
                <button onclick="printNow()" style="
                    background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
                    color: white;
                    border: none;
                    padding: 15px 30px;
                    border-radius: 50px;
                    font-size: 16px;
                    font-weight: bold;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    transition: all 0.3s ease;
                ">
                    <i class="fas fa-print"></i>
                    طباعة التقرير الآن (PDF)
                </button>
                
                <button onclick="viewFirst()" style="
                    background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
                    color: white;
                    border: none;
                    padding: 15px 30px;
                    border-radius: 50px;
                    font-size: 16px;
                    font-weight: bold;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    transition: all 0.3s ease;
                ">
                    <i class="fas fa-eye"></i>
                    عرض التقرير أولاً
                </button>
                
                <button onclick="closeOptions()" style="
                    background: #95a5a6;
                    color: white;
                    border: none;
                    padding: 15px 30px;
                    border-radius: 50px;
                    font-size: 16px;
                    font-weight: bold;
                    cursor: pointer;
                    transition: all 0.3s ease;
                ">
                    إلغاء
                </button>
            </div>
        </div>
    `;



    // تهيئة نظام الاجتماعات عند التحميل
function initializeLoginSystem() {
    // ... الكود الحالي ...
    
    // تهيئة نظام الاجتماعات
    setTimeout(() => {
        if (currentUser && currentUser.role === 'admin') {
            loadMeetingsManagement();
        }
    }, 1000);
}



    
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.7);
        z-index: 999998;
    `;
    
    overlay.innerHTML = optionsHTML;
    document.body.appendChild(overlay);
    
    window.printNow = function() {
        printWindow.print();
        overlay.remove();
    };
    
    window.viewFirst = function() {
        printWindow.focus();
        overlay.remove();
    };
    
    window.closeOptions = function() {
        overlay.remove();
    };
}

// إضافة متغير للتحكم في المؤقت
let messageTimer = null;
let lastMessageTime = 0;
const MESSAGE_DELAY = 2000; // 2 ثواني بين كل رسالة

// دالة  الرسالة مع المؤقت
// ===== تعديل دالة إرسال الرسالة الرئيسية =====
function sendChatMessage() {
    if (!currentUser) return;
    
    const currentTime = Date.now();
    const timeSinceLastMessage = currentTime - lastMessageTime;
    
    if (timeSinceLastMessage < MESSAGE_DELAY) {
        const remainingTime = MESSAGE_DELAY - timeSinceLastMessage;
        showToast(`يرجى الانتظار ${(remainingTime/1000).toFixed(1)} ثانية قبل إرسال رسالة جديدة`, 'warning');
        return;
    }
    
    const messageInput = document.getElementById('messageInput');
    const messageText = messageInput.value.trim();
    const sendBtn = document.getElementById('sendMessageBtn');
    
    if (!messageText && !currentChatImage) {
        showToast('الرجاء كتابة رسالة أو إضافة صورة', 'warning');
        return;
    }
    
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    
    // إنشاء معرف فريد للرسالة
    const messageId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    
    setTimeout(() => {
        try {
            const newMessage = {
                id: messageId,
                userId: currentUser.id,
                userName: currentUser.name,
                userRank: currentUser.rank || 'موظف',
                userDepartment: currentUser.department || 'غير محدد',
                text: messageText,
                image: currentChatImage ? currentChatImage.data : null,
                timestamp: new Date().toISOString(),
                isEdited: false,
                isDeleted: false,
                deletedBy: null,
                editHistory: []
            };
            
            lastMessageTime = Date.now();
            
            // إضافة الرسالة للمصفوفة
            chatMessages.push(newMessage);
            
            // حفظ في localStorage
            localStorage.setItem('chat_messages', JSON.stringify(chatMessages));
            
            // ===== التغيير: إضافة الرسالة فقط في الواجهة بدون انتظار =====
            const messagesContainer = document.getElementById('chatMessages');
            const noMessages = document.getElementById('noMessages');
            
            if (noMessages) noMessages.classList.add('hidden');
            
            const messageElement = createMessageElement(newMessage);
            messageElement.classList.add('chat-message', 'message-sent', 'new-message');
            messagesContainer.appendChild(messageElement);
            
            // التمرير للأسفل
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
            
            // إعادة تعيين الحقول
            messageInput.value = '';
            removeImagePreview();
            updateMessageCounter();
            
            // إعادة تمكين زر الإرسال
            sendBtn.disabled = false;
            sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
            
            showToast('تم إرسال الرسالة بنجاح', 'success');
            playMessageSound();
            
            // ===== التغيير: إيقاف التحديث التلقائي مؤقتاً =====
            stopChatAutoUpdate();
            
            // إعادة تشغيل التحديث بعد 3 ثواني
            setTimeout(() => {
                startChatAutoUpdate();
            }, 3000);
            
        } catch (error) {
            console.error('خطأ في إرسال الرسالة:', error);
            showToast('حدث خطأ في إرسال الرسالة', 'error');
            sendBtn.disabled = false;
            sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
        }
    }, 500);
}

// ===== تعديل دالة التحقق من الرسائل الجديدة =====
function checkForNewMessages() {
    try {
        const savedMessages = localStorage.getItem('chat_messages');
        if (!savedMessages) return;
        
        const parsedMessages = JSON.parse(savedMessages);
        
        // إذا كان هناك رسائل جديدة
        if (parsedMessages.length > chatMessages.length) {
            const newMessages = parsedMessages.slice(chatMessages.length);
            
            newMessages.forEach(message => {
                // التأكد من عدم إضافة رسائل مكررة
                const existingMessage = document.getElementById(`message-${message.id}`);
                if (!existingMessage && !document.querySelector(`[data-message-id="${message.id}"]`)) {
                    // التأكد من أن الرسالة ليست جديدة مرسلة من قبل المستخدم الحالي
                    const isMyNewMessage = message.userId === currentUser.id && 
                                          (Date.now() - new Date(message.timestamp).getTime() < 5000);
                    
                    if (!isMyNewMessage) {
                        chatMessages.push(message);
                        
                        const messagesContainer = document.getElementById('chatMessages');
                        const noMessages = document.getElementById('noMessages');
                        
                        if (noMessages) noMessages.classList.add('hidden');
                        
                        const messageElement = createMessageElement(message);
                        messageElement.classList.add('chat-message', 'incoming-message');
                        messagesContainer.appendChild(messageElement);
                        
                        // التمرير للأسفل فقط إذا كانت الرسالة ليست من المستخدم الحالي
                        if (message.userId !== currentUser.id) {
                            setTimeout(() => {
                                messagesContainer.scrollTop = messagesContainer.scrollHeight;
                                playMessageSound();
                            }, 100);
                        }
                    }
                }
            });
        }
        
        lastChatUpdate = Date.now();
        
    } catch (error) {
        console.error('خطأ في التحقق من الرسائل الجديدة:', error);
    }
}



// إنشاء عنصر رسالة (محدث مع التعديل والحذف)
function createMessageElement(message) {
    const isCurrentUser = message.userId === currentUser.id;
    const messageTime = new Date(message.timestamp).toLocaleTimeString('ar-SA', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const messageDate = new Date(message.timestamp).toLocaleDateString('ar-SA', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `mb-3 ${isCurrentUser ? 'text-right' : 'text-left'} message-container`;
    messageDiv.id = `message-${message.id}`;
    
    // إذا كانت الرسالة محذوفة
    if (message.isDeleted) {
        messageDiv.innerHTML = createDeletedMessageHTML(message, messageDate, messageTime);
        return messageDiv;
    }
    
    // تحديد لون المستخدم
    const userColor = getUserColor(message.userId);
    
    // بناء محتوى الرسالة
    let contentHTML = '';
    
    if (message.image) {
        contentHTML = `
            <div class="mb-2 relative">
                <img src="${message.image}" 
                     alt="صورة مرفقة" 
                     class="max-w-xs rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer hover:opacity-90 transition-opacity"
                     onclick="openImageModal('${message.image}')">
                ${message.text ? `<p class="mt-2 text-sm">${message.text}</p>` : ''}
                
                <!-- أيقونات التحكم للصور -->
                ${isCurrentUser ? `
                    <div class="absolute top-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="editMessage('${message.id}')" class="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center hover:bg-blue-600">
                            <i class="fas fa-edit text-xs"></i>
                        </button>
                        <button onclick="deleteMessage('${message.id}')" class="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600">
                            <i class="fas fa-trash text-xs"></i>
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    } else if (message.text) {
        contentHTML = `
            <div class="relative group">
                <p class="text-sm leading-relaxed pr-${isCurrentUser ? '10' : '0'}">${message.text}</p>
                
                <!-- أيقونات التحكم للرسائل النصية -->
                ${isCurrentUser ? `
                    <div class="absolute top-0 ${isCurrentUser ? 'left-0' : 'right-0'} flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="editMessage('${message.id}')" class="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center hover:bg-blue-600">
                            <i class="fas fa-edit text-xs"></i>
                        </button>
                        <button onclick="deleteMessage('${message.id}')" class="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600">
                            <i class="fas fa-trash text-xs"></i>
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    }
    
    // HTML الخاص بالرسالة
    messageDiv.innerHTML = `
        <div class="inline-block max-w-xs lg:max-w-md ${isCurrentUser ? 'ml-auto' : ''}" 
             onmouseenter="showMessageOptions('${message.id}')" 
             onmouseleave="hideMessageOptions('${message.id}')">
            
            <div class="mb-1 flex items-center gap-2 ${isCurrentUser ? 'justify-end' : 'justify-start'}">
                <span class="text-xs text-gray-500 dark:text-gray-400">${messageDate}</span>
                <span class="text-xs text-gray-500 dark:text-gray-400">${messageTime}</span>
            </div>
            
            <div class="${isCurrentUser ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white'} p-3 rounded-2xl ${isCurrentUser ? 'rounded-tr-none' : 'rounded-tl-none'} shadow-sm relative">
                
                <!-- معلومات المرسل -->
                ${!isCurrentUser ? `
                    <div class="flex items-center gap-2 mb-2">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs" style="background: ${userColor}">
                            ${message.userName.charAt(0)}
                        </div>
                        <div>
                            <span class="font-bold text-sm">${message.userName}</span>
                            ${message.userRank ? `<span class="text-xs text-gray-500 dark:text-gray-400 block">${message.userRank}</span>` : ''}
                        </div>
                    </div>
                ` : ''}
                
                <!-- محتوى الرسالة -->
                ${contentHTML}
                
                <!-- حالة التعديل -->
                ${message.isEdited ? `
                    <div class="mt-1 text-xs opacity-75 flex items-center gap-1 ${isCurrentUser ? 'justify-end' : 'justify-start'}">
                        <i class="fas fa-edit text-xs"></i>
                        <span>تم التعديل</span>
                        ${message.editHistory.length > 0 ? `
                            <button onclick="showEditHistory('${message.id}')" class="text-blue-500 hover:text-blue-700">
                                <i class="fas fa-history text-xs"></i>
                            </button>
                        ` : ''}
                    </div>
                ` : ''}
                
                <!-- مؤقت الإرسال -->
                <div class="message-timer absolute -bottom-6 ${isCurrentUser ? 'right-0' : 'left-0'} text-xs text-gray-500">
                    ${formatTimeAgo(message.timestamp)}
                </div>
            </div>
        </div>
    `;
    
    return messageDiv;
}

// إنشاء HTML للرسالة المحذوفة
function createDeletedMessageHTML(message, date, time) {
    const deleterName = message.deletedBy === currentUser.id ? 'أنت' : message.deletedBy || 'المشرف';
    
    return `
        <div class="inline-block max-w-xs lg:max-w-md mx-auto">
            <div class="mb-1 flex items-center gap-2 justify-center">
                <span class="text-xs text-gray-500 dark:text-gray-400">${date}</span>
                <span class="text-xs text-gray-500 dark:text-gray-400">${time}</span>
            </div>
            
            <div class="bg-gray-100 dark:bg-gray-800 p-3 rounded-2xl shadow-sm text-center">
                <div class="flex items-center justify-center gap-2 text-gray-500 dark:text-gray-400">
                    <i class="fas fa-trash-alt text-red-500"></i>
                    <span class="text-sm">رسالة محذوفة</span>
                </div>
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    حذفها ${deleterName}
                </p>
            </div>
        </div>
    `;
}

// تنسيق الوقت المنقضي
function formatTimeAgo(timestamp) {
    const now = new Date();
    const messageTime = new Date(timestamp);
    const diffMs = now - messageTime;
    const diffSec = Math.floor(diffMs / 1000);
    
    if (diffSec < 3600) return `قبل ${Math.floor(diffSec / 60)} دقيقة`;
    if (diffSec < 86400) return `قبل ${Math.floor(diffSec / 3600)} ساعة`;
    return `قبل ${Math.floor(diffSec / 86400)} يوم`;
}


// إضافة مؤقت مرئي للرسائل
function addMessageTimer() {
    const timerElement = document.createElement('div');
    timerElement.id = 'messageTimer';
    timerElement.className = 'fixed bottom-24 right-4 bg-gray-800 text-white text-xs px-3 py-2 rounded-lg shadow-lg z-40 hidden';
    timerElement.innerHTML = `
        <div class="flex items-center gap-2">
            <i class="fas fa-clock"></i>
            <span id="timerText">يمكنك إرسال رسالة جديدة بعد <span id="timerCount">0</span> ثانية</span>
        </div>
        <div class="w-full bg-gray-700 h-1 mt-2 rounded-full overflow-hidden">
            <div id="timerProgress" class="bg-blue-500 h-full" style="width: 0%"></div>
        </div>
    `;
    document.body.appendChild(timerElement);
}

// عرض المؤقت
function showMessageTimer(remainingTime) {
    const timerElement = document.getElementById('messageTimer');
    const timerCount = document.getElementById('timerCount');
    const timerProgress = document.getElementById('timerProgress');
    
    if (!timerElement) return;
    
    timerElement.classList.remove('hidden');
    timerCount.textContent = (remainingTime / 1000).toFixed(1);
    timerProgress.style.width = `${((MESSAGE_DELAY - remainingTime) / MESSAGE_DELAY) * 100}%`;
    
    if (remainingTime <= 0) {
        timerElement.classList.add('hidden');
    }
}

// تحديث المؤقت
function updateMessageTimer() {
    const currentTime = Date.now();
    const timeSinceLastMessage = currentTime - lastMessageTime;
    
    if (timeSinceLastMessage < MESSAGE_DELAY) {
        showMessageTimer(MESSAGE_DELAY - timeSinceLastMessage);
    } else {
        const timerElement = document.getElementById('messageTimer');
        if (timerElement) {
            timerElement.classList.add('hidden');
        }
    }
}


// تحميل بيانات الشات (مع المؤقت)
function loadChatData() {
    if (!currentUser) return;
    
    // إضافة المؤقت إذا لم يكن موجوداً
    if (!document.getElementById('messageTimer')) {
        addMessageTimer();
    }
    
    // بدء تحديث المؤقت كل 100ms
    if (!window.messageTimerInterval) {
        window.messageTimerInterval = setInterval(updateMessageTimer, 100);
    }
    
    // الباقي من الكود...
    // ... [الكود السابق يبقى كما هو]
}


// العودة من الشات للبروفايل
function backToProfile() {
    // إيقاف المؤقت
    if (window.messageTimerInterval) {
        clearInterval(window.messageTimerInterval);
        window.messageTimerInterval = null;
    }
    
    // إيقاف التحديث التلقائي
    stopChatAutoUpdate();
    
    document.getElementById('chatPage').classList.add('hidden');
    document.getElementById('profilePage').classList.remove('hidden');
    loadProfileData();
}


// ===== دوال التحكم بخيارات الرسالة =====

// عرض خيارات الرسالة عند تمرير الماوس
function showMessageOptions(messageId) {
    const messageElement = document.getElementById(`message-${messageId}`);
    if (messageElement) {
        const messageContainer = messageElement.querySelector('.relative, [class*="relative"]');
        if (messageContainer) {
            const buttons = messageContainer.querySelectorAll('button');
            buttons.forEach(btn => {
                btn.classList.remove('opacity-0', 'hidden');
                btn.classList.add('opacity-100', 'flex');
            });
        }
    }
}

// إخفاء خيارات الرسالة عند إزالة الماوس
function hideMessageOptions(messageId) {
    const messageElement = document.getElementById(`message-${messageId}`);
    if (messageElement) {
        const messageContainer = messageElement.querySelector('.relative, [class*="relative"]');
        if (messageContainer) {
            const buttons = messageContainer.querySelectorAll('button');
            buttons.forEach(btn => {
                btn.classList.remove('opacity-100', 'flex');
                btn.classList.add('opacity-0', 'hidden');
            });
        }
    }
}

// تحديث دالة createMessageElement لاستخدام هاتين الدالتين
function createMessageElement(message) {
    const isCurrentUser = message.userId === currentUser.id;
    const messageTime = new Date(message.timestamp).toLocaleTimeString('ar-SA', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const messageDate = new Date(message.timestamp).toLocaleDateString('ar-SA', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `mb-3 ${isCurrentUser ? 'text-right' : 'text-left'} message-container`;
    messageDiv.id = `message-${message.id}`;
    
    // إذا كانت الرسالة محذوفة
    if (message.isDeleted) {
        messageDiv.innerHTML = createDeletedMessageHTML(message, messageDate, messageTime);
        return messageDiv;
    }
    
    // تحديد لون المستخدم
    const userColor = getUserColor(message.userId);
    
    // بناء محتوى الرسالة
    let contentHTML = '';
    let showOptions = isCurrentUser && !message.isDeleted;
    
    if (message.image) {
        contentHTML = `
            <div class="mb-2 relative" onmouseenter="showMessageOptions('${message.id}')" onmouseleave="hideMessageOptions('${message.id}')">
                <img src="${message.image}" 
                     alt="صورة مرفقة" 
                     class="max-w-xs rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer hover:opacity-90 transition-opacity"
                     onclick="openImageModal('${message.image}')">
                ${message.text ? `<p class="mt-2 text-sm">${message.text}</p>` : ''}
                
                <!-- أيقونات التحكم للصور -->
                ${showOptions ? `
                    <div class="absolute top-2 left-2 flex gap-1 opacity-0 transition-opacity duration-300" id="options-${message.id}">
                        <button onclick="editMessage('${message.id}')" class="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors">
                            <i class="fas fa-edit text-xs"></i>
                        </button>
                        <button onclick="deleteMessage('${message.id}')" class="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors">
                            <i class="fas fa-trash text-xs"></i>
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    } else if (message.text) {
        contentHTML = `
            <div class="relative group" onmouseenter="showMessageOptions('${message.id}')" onmouseleave="hideMessageOptions('${message.id}')">
                <p class="text-sm leading-relaxed ${showOptions ? 'pr-10' : ''}">${message.text}</p>
                
                <!-- أيقونات التحكم للرسائل النصية -->
                ${showOptions ? `
                    <div class="absolute top-0 right-0 flex gap-1 opacity-0 transition-opacity duration-300 transform translate-x-2 group-hover:opacity-100 group-hover:translate-x-0" id="options-${message.id}">
                        <button onclick="editMessage('${message.id}')" class="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors shadow-md">
                            <i class="fas fa-edit text-xs"></i>
                        </button>
                        <button onclick="deleteMessage('${message.id}')" class="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors shadow-md">
                            <i class="fas fa-trash text-xs"></i>
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    }





    
    // HTML الخاص بالرسالة
    messageDiv.innerHTML = `
        <div class="inline-block max-w-xs lg:max-w-md ${isCurrentUser ? 'ml-auto' : ''}">
            
            <div class="mb-1 flex items-center gap-2 ${isCurrentUser ? 'justify-end' : 'justify-start'}">
                <span class="text-xs text-gray-500 dark:text-gray-400">${messageDate}</span>
                <span class="text-xs text-gray-500 dark:text-gray-400">${messageTime}</span>
            </div>
            
            <div class="${isCurrentUser ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white'} p-3 rounded-2xl ${isCurrentUser ? 'rounded-tr-none' : 'rounded-tl-none'} shadow-sm">
                
                <!-- معلومات المرسل -->
                ${!isCurrentUser ? `
                    <div class="flex items-center gap-2 mb-2">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs" style="background: ${userColor}">
                            ${message.userName.charAt(0)}
                        </div>
                        <div>
                            <span class="font-bold text-sm">${message.userName}</span>
                            ${message.userRank ? `<span class="text-xs text-gray-500 dark:text-gray-400 block">${message.userRank}</span>` : ''}
                        </div>
                    </div>
                ` : ''}
                
                <!-- محتوى الرسالة -->
                ${contentHTML}
                
                <!-- حالة التعديل -->
                ${message.isEdited ? `
                    <div class="mt-1 text-xs opacity-75 flex items-center gap-1 ${isCurrentUser ? 'justify-end' : 'justify-start'}">
                        <i class="fas fa-edit text-xs"></i>
                        <span>تم التعديل</span>
                        ${message.editHistory.length > 0 ? `
                            <button onclick="showEditHistory('${message.id}')" class="text-blue-500 hover:text-blue-700">
                                <i class="fas fa-history text-xs"></i>
                            </button>
                        ` : ''}
                    </div>
                ` : ''}
                
                <!-- مؤقت الإرسال -->
                <div class="message-timer mt-1 text-xs text-gray-500 dark:text-gray-400 ${isCurrentUser ? 'text-right' : 'text-left'}">
                    ${formatTimeAgo(message.timestamp)}
                </div>
            </div>
        </div>
    `;
    
    return messageDiv;
}






// ===== دالة PDF سريعة مع إحصائيات - بلاك مود =====
function downloadQuickPDF() {
    alert("⏳ جاري إنشاء تقرير PDF...");
    
    try {
        const sessions = JSON.parse(localStorage.getItem('attendance_sessions') || '[]');
        const users = JSON.parse(localStorage.getItem('attendance_users') || '[]');
        
        if (sessions.length === 0) {
            alert("📭 لا توجد سجلات متاحة");
            return;
        }
        
        // حساب الإحصائيات
        const stats = {
            total: sessions.length,
            completed: sessions.filter(s => s.logoutTime).length,
            active: sessions.filter(s => !s.logoutTime).length,
            users: new Set(sessions.map(s => s.userId)).size,
            totalHours: Math.round(sessions.reduce((sum, s) => sum + (s.totalMinutes || 0), 0) / 60),
            today: sessions.filter(s => {
                const today = new Date().toDateString();
                return new Date(s.loginTime).toDateString() === today;
            }).length
        };
        
        // إنشاء الصفحة - بلاك مود
        const html = `
        <html dir="rtl">
        <head>
            <meta charset="UTF-8">
            <title>تقرير الحضور - الوضع المظلم</title>
            <style>
                @page { size: A4; margin: 20mm; }
                body { 
                    font-family: 'Arial', 'Segoe UI', sans-serif;
                    margin: 0; 
                    padding: 0; 
                    color: #e2e8f0;
                    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
                    min-height: 100vh;
                }
                .report-card {
                    background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
                    border-radius: 20px;
                    box-shadow: 0 20px 60px rgba(0,0,0,0.4);
                    margin: 30px auto;
                    max-width: 1000px;
                    overflow: hidden;
                    position: relative;
                    border: 1px solid #4a5568;
                }
                .report-header {
                    background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
                    color: #f7fafc;
                    padding: 40px;
                    text-align: center;
                    position: relative;
                    border-bottom: 1px solid #4a5568;
                }
                .report-header::after {
                    content: '';
                    position: absolute;
                    bottom: -20px;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 60px;
                    height: 4px;
                    background: linear-gradient(90deg, #f59e0b, #d97706);
                    border-radius: 2px;
                }
                .report-title {
                    font-size: 32px;
                    font-weight: 800;
                    margin: 0 0 10px 0;
                    letter-spacing: -0.5px;
                    color: #f7fafc;
                    text-shadow: 0 2px 4px rgba(0,0,0,0.3);
                }
                .report-subtitle {
                    font-size: 16px;
                    opacity: 0.9;
                    margin: 0;
                    color: #cbd5e0;
                }
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 20px;
                    padding: 40px;
                    background: #1a202c;
                }
                .stat-item {
                    background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
                    padding: 25px;
                    border-radius: 15px;
                    text-align: center;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                    transition: all 0.3s ease;
                    border: 1px solid #4a5568;
                }
                .stat-item:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 15px 40px rgba(0,0,0,0.5);
                    border-color: #f59e0b;
                }
                .stat-icon {
                    font-size: 32px;
                    color: #f59e0b;
                    margin-bottom: 15px;
                    text-shadow: 0 2px 4px rgba(0,0,0,0.3);
                }
                .stat-number {
                    font-size: 36px;
                    font-weight: 700;
                    color: #f7fafc;
                    margin: 10px 0;
                    text-shadow: 0 2px 4px rgba(0,0,0,0.3);
                }
                .stat-label {
                    color: #a0aec0;
                    font-size: 14px;
                    font-weight: 500;
                }
                .table-section {
                    padding: 30px;
                }
                .section-title {
                    font-size: 24px;
                    font-weight: 700;
                    color: #f7fafc;
                    margin-bottom: 25px;
                    padding-bottom: 15px;
                    border-bottom: 2px solid #4a5568;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .section-title i {
                    color: #f59e0b;
                }
                .attendance-table {
                    width: 100%;
                    border-collapse: separate;
                    border-spacing: 0;
                }
                .attendance-table thead tr {
                    background: linear-gradient(135deg, #4a5568 0%, #2d3748 100%);
                    color: #f7fafc;
                }
                .attendance-table th {
                    padding: 18px 15px;
                    text-align: center;
                    font-weight: 600;
                    font-size: 15px;
                    border: none;
                    border-bottom: 2px solid #f59e0b;
                }
                .attendance-table th:first-child {
                    border-top-right-radius: 12px;
                }
                .attendance-table th:last-child {
                    border-top-left-radius: 12px;
                }
                .attendance-table tbody tr {
                    border-bottom: 1px solid #4a5568;
                    transition: background 0.3s ease;
                }
                .attendance-table tbody tr:hover {
                    background: rgba(245, 158, 11, 0.1);
                }
                .attendance-table td {
                    padding: 16px 15px;
                    text-align: center;
                    color: #e2e8f0;
                    font-size: 14px;
                    border-bottom: 1px solid #4a5568;
                }
                .user-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    background: rgba(245, 158, 11, 0.15);
                    color: #fbbf24;
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-weight: 600;
                    border: 1px solid rgba(245, 158, 11, 0.3);
                }
                .time-cell {
                    font-family: 'Courier New', monospace;
                    background: rgba(45, 55, 72, 0.7);
                    padding: 10px 15px;
                    border-radius: 8px;
                    font-weight: 600;
                    color: #f7fafc;
                    border: 1px solid #4a5568;
                }
                .status-badge {
                    display: inline-block;
                    padding: 8px 20px;
                    border-radius: 20px;
                    font-size: 13px;
                    font-weight: 700;
                    letter-spacing: 0.5px;
                }
                .status-complete {
                    background: linear-gradient(135deg, #059669 0%, #047857 100%);
                    color: white;
                    box-shadow: 0 4px 6px rgba(5, 150, 105, 0.3);
                }
                .status-active {
                    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
                    color: white;
                    box-shadow: 0 4px 6px rgba(245, 158, 11, 0.3);
                }
                .report-footer {
                    background: #1a202c;
                    padding: 30px;
                    text-align: center;
                    border-top: 2px solid #4a5568;
                }
                .footer-logo {
                    font-size: 24px;
                    font-weight: 800;
                    color: #f59e0b;
                    margin-bottom: 15px;
                    text-shadow: 0 2px 4px rgba(0,0,0,0.3);
                }
                .footer-info {
                    color: #a0aec0;
                    font-size: 14px;
                    line-height: 1.6;
                }
                .footer-info p {
                    margin: 8px 0;
                }
                .print-btn {
                    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
                    color: #1a202c;
                    border: none;
                    padding: 15px 40px;
                    border-radius: 50px;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    margin-top: 20px;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);
                }
                .print-btn:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 8px 25px rgba(245, 158, 11, 0.6);
                }
                @media print {
                    body {
                        background: white !important;
                        color: black !important;
                    }
                    .report-card {
                        box-shadow: none !important;
                        border: 1px solid #ddd !important;
                    }
                }
                @media (max-width: 768px) {
                    .stats-grid { grid-template-columns: 1fr; }
                    .report-header { padding: 30px 20px; }
                    .report-title { font-size: 28px; }
                    .table-section { padding: 20px; }
                }
            </style>
        </head>
        <body>
            <div class="report-card">
                <!-- الهيدر -->
                <div class="report-header">
                    <h1 class="report-title">🌙 تقرير الحضور الشامل</h1>
                    <p class="report-subtitle">نظام إدارة الموظفين المتطور | الوضع المظلم</p>
                </div>
                
                <!-- الإحصائيات -->
                <div class="stats-grid">
                    <div class="stat-item">
                        <div class="stat-icon">📋</div>
                        <div class="stat-number">${stats.total}</div>
                        <div class="stat-label">إجمالي السجلات</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">👥</div>
                        <div class="stat-number">${stats.users}</div>
                        <div class="stat-label">عدد الموظفين</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">✅</div>
                        <div class="stat-number">${stats.completed}</div>
                        <div class="stat-label">جلسات مكتملة</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">⏳</div>
                        <div class="stat-number">${stats.active}</div>
                        <div class="stat-label">جلسات نشطة</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">🕒</div>
                        <div class="stat-number">${stats.totalHours}</div>
                        <div class="stat-label">إجمالي الساعات</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">📅</div>
                        <div class="stat-number">${stats.today}</div>
                        <div class="stat-label">سجلات اليوم</div>
                    </div>
                </div>
                
                <!-- الجدول -->
                <div class="table-section">
                    <h2 class="section-title">
                        <i class="fas fa-history"></i>
                        السجلات الحديثة
                    </h2>
                    <table class="attendance-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>الموظف</th>
                                <th>التاريخ</th>
                                <th>الدخول</th>
                                <th>الخروج</th>
                                <th>المدة</th>
                                <th>الحالة</th>
                            </tr>
                        </thead>
                        <tbody>
        `;
        
        // إضافة السجلات
        let tableContent = '';
        sessions.slice(0, 25).forEach((session, index) => {
            const user = users.find(u => u.id === session.userId);
            if (!user) return;
            
            const loginDate = new Date(session.loginTime);
            const logoutDate = session.logoutTime ? new Date(session.logoutTime) : null;
            
            // تنسيق البيانات
            const dateStr = loginDate.toLocaleDateString('ar-SA');
            const loginTime = loginDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
            const logoutTime = logoutDate ? logoutDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) : '--:--';
            
            let duration = '--:--';
            if (session.totalMinutes) {
                const hours = Math.floor(session.totalMinutes / 60);
                const minutes = session.totalMinutes % 60;
                duration = `${hours}:${minutes.toString().padStart(2, '0')}`;
            }
            
            const status = session.logoutTime ? 'مكتمل' : 'نشط';
            const statusClass = session.logoutTime ? 'status-complete' : 'status-active';
            
            tableContent += `
                <tr>
                    <td><strong>${index + 1}</strong></td>
                    <td>
                        <span class="user-badge">
                            <i class="fas fa-user"></i>
                            ${user.name}
                        </span>
                    </td>
                    <td>${dateStr}</td>
                    <td><span class="time-cell">${loginTime}</span></td>
                    <td><span class="time-cell">${logoutTime}</span></td>
                    <td><strong>${duration}</strong></td>
                    <td>
                        <span class="status-badge ${statusClass}">
                            ${status}
                        </span>
                    </td>
                </tr>
            `;
        });
        
        // إكمال HTML
        const footer = `
                        </tbody>
                    </table>
                </div>
                
                <!-- الفوتر -->
                <div class="report-footer">
                    <div class="footer-logo">🌙 مناسك النور | نظام الحضور الذكي</div>
                    <div class="footer-info">
                        <p>📅 ${new Date().toLocaleDateString('ar-SA', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                        })}</p>
                        <p>⏰ ${new Date().toLocaleTimeString('ar-SA', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                        })}</p>
                        <p>📄 تم إنشاء هذا التقرير تلقائياً من قبل النظام</p>
                    </div>
                    <button class="print-btn" onclick="window.print()">
                        <i class="fas fa-print"></i> طباعة / حفظ PDF
                    </button>
                </div>
            </div>
            
            <script>
                // طباعة تلقائية
                setTimeout(() => {
                    window.print();
                }, 1500);
            </script>
        </body>
        </html>
        `;
        
        // فتح النافذة
        const win = window.open('', '_blank');
        win.document.write(html + tableContent + footer);
        win.document.close();
        
        alert("✅ تم إنشاء التقرير بنجاح!\n\nستظهر نافذة الطباعة تلقائياً");
        
    } catch (error) {
        console.error("خطأ:", error);
        alert("حدث خطأ في إنشاء التقرير");
    }
}







// ===== دالة فتح الصورة في نافذة كبيرة =====
function openImageModal(imageSrc) {
    const modalHtml = `
        <div id="imageModal" class="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
            <div class="relative max-w-4xl w-full">
                <button onclick="closeImageModal()" 
                        class="absolute -top-12 right-0 text-white text-2xl hover:text-gray-300 transition-colors">
                    <i class="fas fa-times"></i>
                </button>
                <img src="${imageSrc}" 
                     alt="صورة مكبرة" 
                     class="w-full h-auto rounded-lg shadow-2xl">
                <div class="mt-4 text-center">
                    <a href="${imageSrc}" 
                       download="chat-image-${Date.now()}.png"
                       class="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                        <i class="fas fa-download"></i>
                        تحميل الصورة
                    </a>
                </div>
            </div>
        </div>
    `;
    
    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHtml;
    document.body.appendChild(modalContainer);
}












// إغلاق نافذة الصورة
function closeImageModal() {
    const modal = document.getElementById('imageModal');
    if (modal) {
        modal.remove();
    }
}



// ===== دالة الحصول على لون المستخدم =====
function getUserColor(userId) {
    if (!userId) return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    
    const colors = [
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    ];
    
    // توليد رقم عشوائي ثابت بناءً على userId
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
        hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const index = Math.abs(hash) % colors.length;
    return colors[index];
}

// ===== دالة حذف الرسالة =====
function deleteMessage(messageId) {
    showConfirmModal(
        'حذف الرسالة',
        'هل أنت متأكد من حذف هذه الرسالة؟ هذا الإجراء لا يمكن التراجع عنه.',
        'warning',
        function() {
            // البحث عن الرسالة
            const messageIndex = chatMessages.findIndex(msg => msg.id === messageId);
            if (messageIndex === -1) return;
            
            // تحديث حالة الرسالة
            chatMessages[messageIndex].isDeleted = true;
            chatMessages[messageIndex].deletedBy = currentUser.id;
            chatMessages[messageIndex].deletedAt = new Date().toISOString();
            
            // حفظ التغييرات
            localStorage.setItem('chat_messages', JSON.stringify(chatMessages));
            
            // تحديث عرض الرسالة
            const messageElement = document.getElementById(`message-${messageId}`);
            if (messageElement) {
                const message = chatMessages[messageIndex];
                const messageTime = new Date(message.timestamp).toLocaleTimeString('ar-SA', {
                    hour: '2-digit',
                    minute: '2-digit'
                });
                
                const messageDate = new Date(message.timestamp).toLocaleDateString('ar-SA', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric'
                });
                
                messageElement.innerHTML = createDeletedMessageHTML(message, messageDate, messageTime);
            }
            
            // إشعار
            showToast('تم حذف الرسالة بنجاح', 'success');
            
            // إشعار للمستخدمين الآخرين
            showNotification('حذف رسالة', `قام ${currentUser.name} بحذف رسالة`, 'trash', false);
        }
    );
}

// ===== دالة تعديل الرسالة =====
function editMessage(messageId) {
    // البحث عن الرسالة
    const messageIndex = chatMessages.findIndex(msg => msg.id === messageId);
    if (messageIndex === -1) return;
    
    const message = chatMessages[messageIndex];
    
    // إنشاء مودال التعديل
    const modalHtml = `
        <div id="editModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full transform transition-all duration-300">
                <div class="p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="font-bold text-lg text-gray-900 dark:text-white">
                            <i class="fas fa-edit text-blue-500 ml-2"></i>
                            تعديل الرسالة
                        </h3>
                        <button onclick="closeEditModal()" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            نص الرسالة:
                        </label>
                        <textarea id="editMessageText" 
                                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                  rows="4"
                                  maxlength="500">${message.text || ''}</textarea>
                        <div class="text-right text-xs text-gray-500 dark:text-gray-400 mt-1">
                            <span id="editCharCount">${(message.text || '').length}</span>/500
                        </div>
                    </div>
                    
                    ${message.image ? `
                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                الصورة المرفقة:
                            </label>
                            <div class="w-32 h-32 rounded-lg overflow-hidden border border-gray-300 dark:border-gray-600">
                                <img src="${message.image}" alt="صورة مرفقة" class="w-full h-full object-cover">
                            </div>
                            <div class="mt-2">
                                <label class="inline-flex items-center">
                                    <input type="checkbox" id="removeImage" class="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50">
                                    <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">إزالة الصورة</span>
                                </label>
                            </div>
                        </div>
                    ` : `
                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                إضافة صورة:
                            </label>
                            <input type="file" id="editMessageImage" accept="image/*" class="w-full text-sm text-gray-500 dark:text-gray-400
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-lg file:border-0
                                file:text-sm file:font-medium
                                file:bg-blue-50 file:text-blue-700
                                hover:file:bg-blue-100
                                dark:file:bg-blue-900 dark:file:text-blue-300">
                        </div>
                    `}
                    
                    <div class="flex gap-3 justify-end">
                        <button onclick="closeEditModal()" 
                                class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                            إلغاء
                        </button>
                        <button onclick="saveEditMessage('${messageId}')" 
                                class="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-colors">
                            حفظ التعديلات
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // إضافة المودال للصفحة
    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHtml;
    document.body.appendChild(modalContainer);
    
    // تحديث عداد الأحرف
    const textarea = document.getElementById('editMessageText');
    const charCount = document.getElementById('editCharCount');
    
    textarea.addEventListener('input', function() {
        charCount.textContent = this.value.length;
    });
    
    // التركيز على الحقل
    setTimeout(() => {
        textarea.focus();
        textarea.select();
    }, 300);
}






// ===== متغيرات الاجتماعات =====
// ===== متغيرات الاجتماعات =====









// ===== باقي الدوال المطلوبة =====

// إغلاق مودال التعديل
function closeEditModal() {
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.remove();
    }
}

// حفظ الرسالة بعد التعديل
function saveEditMessage(messageId) {
    const messageIndex = chatMessages.findIndex(msg => msg.id === messageId);
    if (messageIndex === -1) {
        closeEditModal();
        return;
    }
    
    const message = chatMessages[messageIndex];
    const newText = document.getElementById('editMessageText').value.trim();
    const removeImage = document.getElementById('removeImage')?.checked || false;
    const imageInput = document.getElementById('editMessageImage');
    
    // إذا لم يكن هناك تغيير
    if (newText === message.text && !removeImage && (!imageInput || !imageInput.files.length)) {
        closeEditModal();
        return;
    }
    
    // حفظ النص القديم في التاريخ
    if (!message.editHistory) {
        message.editHistory = [];
    }
    
    message.editHistory.push({
        text: message.text,
        image: message.image,
        editedAt: new Date().toISOString()
    });
    
    // تحديث النص
    message.text = newText;
    
    // التعامل مع الصورة
    if (removeImage) {
        message.image = null;
        finalizeEdit(messageId, messageIndex);
    } else if (imageInput && imageInput.files && imageInput.files[0]) {
        // معالجة الصورة الجديدة
        if (imageInput.files[0].size > 10 * 1024 * 1024) {
            showToast('حجم الصورة كبير جداً (الحد الأقصى 10MB)', 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            message.image = e.target.result;
            finalizeEdit(messageId, messageIndex);
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        finalizeEdit(messageId, messageIndex);
    }
}

// إنهاء عملية التعديل
function finalizeEdit(messageId, messageIndex) {
    const message = chatMessages[messageIndex];
    
    // تحديث حالة الرسالة
    message.isEdited = true;
    message.editedAt = new Date().toISOString();
    
    // حفظ التغييرات
    localStorage.setItem('chat_messages', JSON.stringify(chatMessages));
    
    // تحديث عرض الرسالة
    const messageElement = document.getElementById(`message-${messageId}`);
    if (messageElement) {
        const newMessageElement = createMessageElement(message);
        messageElement.innerHTML = newMessageElement.innerHTML;
    }
    
    // إغلاق المودال
    closeEditModal();
    
    // إشعار
    showToast('تم تعديل الرسالة بنجاح', 'success');
}

// ===== تحميل جميع الدوال عند بدء الشات =====
function initializeAllChatFunctions() {
    // تأكد من تعريف جميع الدوال في النطاق العام
    window.showMessageOptions = showMessageOptions;
    window.hideMessageOptions = hideMessageOptions;
    window.openImageModal = openImageModal;
    window.closeImageModal = closeImageModal;
    window.editMessage = editMessage;
    window.deleteMessage = deleteMessage;
    window.closeEditModal = closeEditModal;
    window.saveEditMessage = saveEditMessage;
    window.showEditHistory = showEditHistory;
    window.preventDoubleClick = preventDoubleClick;
}

// تحديث دالة loadChatData
function loadChatData() {
    if (!currentUser) return;
    
    // تهيئة جميع دوال الشات
    initializeAllChatFunctions();
    
    // ... باقي الكود كما كان
}





// دالة لإدخال الإيموجي في حقل الرسالة
function insertEmoji(emoji) {
    const messageInput = document.getElementById('messageInput');
    messageInput.value += emoji;
    messageInput.focus();
    updateMessageCounter();
    
    // إغلاق منبثق الإيموجي بعد الاختيار (اختياري)
    closeEmojiPicker();
}

// دالة لتحديث عداد الأحرف
function updateMessageCounter() {
    const messageInput = document.getElementById('messageInput');
    const counter = document.getElementById('messageCounter');
    const length = messageInput.value.length;
    counter.textContent = `${length}/500`;
    
    // تغيير اللون إذا تجاوز الحد
    if (length > 500) {
        counter.classList.add('text-red-600');
    } else {
        counter.classList.remove('text-red-600');
    }
}

// إضافة مستمع للأحداث لحقل الرسالة
document.getElementById('messageInput').addEventListener('input', updateMessageCounter);


// دالة لعرض نافذة الإيموجيات
function showEmojiPopup() {
    const popup = document.getElementById('emojiPopup');
    const onlineSection = document.querySelector('#onlineUsersList');
    
    if (popup) {
        // إظهار النافذة
        popup.classList.remove('hidden');
        
        // وضعها بجانب قسم المتصلون الآن
        if (onlineSection) {
            const rect = onlineSection.getBoundingClientRect();
            popup.style.position = 'fixed';
            popup.style.top = `${rect.top + window.scrollY}px`;
            popup.style.right = `${window.innerWidth - rect.left + 20}px`;
        } else {
            // إذا ما لقينا القسم، نضعها في مكان مناسب
            popup.style.top = '150px';
            popup.style.right = '350px';
        }
        
        // تحديث عدد الإيموجيات
        updateEmojiCount();
        
        // إغلاق عند النقر خارج النافذة
        setTimeout(() => {
            document.addEventListener('click', closeEmojiOnOutsideClick);
        }, 10);
    }
}

// دالة لإخفاء النافذة
function hideEmojiPopup() {
    const popup = document.getElementById('emojiPopup');
    if (popup) {
        popup.classList.add('hidden');
    }
    document.removeEventListener('click', closeEmojiOnOutsideClick);
}

// إغلاق عند النقر خارج النافذة
function closeEmojiOnOutsideClick(event) {
    const popup = document.getElementById('emojiPopup');
    const emojiButton = document.querySelector('[onclick="showEmojiPopup()"]');
    
    if (popup && !popup.contains(event.target) && 
        (!emojiButton || !emojiButton.contains(event.target))) {
        hideEmojiPopup();
    }
}

// دالة لتبديل التبويبات
function switchEmojiTab(tabName) {
    // إخفاء كل المحتويات
    document.querySelectorAll('.emoji-tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // إزالة النشاط من كل الأزرار
    document.querySelectorAll('.emoji-tab').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // إظهار المحتوى المطلوب
    const activeTab = document.getElementById(tabName + 'Tab');
    if (activeTab) {
        activeTab.classList.add('active');
    }
    
    // تفعيل زر التبويب
    const activeButton = document.querySelector(`[onclick="switchEmojiTab('${tabName}')"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
    
    // تحديث عدد الإيموجيات في التبويب الحالي
    updateEmojiCount();
}

// دالة لإضافة الإيموجي للرسالة
function addEmojiToMessage(emoji) {
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        // الحصول على موقع المؤشر
        const start = messageInput.selectionStart;
        const end = messageInput.selectionEnd;
        const text = messageInput.value;
        
        // إضافة الإيموجي
        messageInput.value = text.substring(0, start) + emoji + text.substring(end);
        
        // نقل المؤشر
        const newPos = start + emoji.length;
        messageInput.selectionStart = messageInput.selectionEnd = newPos;
        
        // التركيز على حقل الرسالة
        messageInput.focus();
        
        // تحديث عداد الأحرف
        updateMessageCounter();
        
        // تأثير بسيط للإيموجي المضاف
        showEmojiEffect(emoji);
    }
}

// تأثير عند إضافة إيموجي
function showEmojiEffect(emoji) {
    const effect = document.createElement('div');
    effect.textContent = emoji;
    effect.style.cssText = `
        position: fixed;
        font-size: 40px;
        pointer-events: none;
        z-index: 999999;
        animation: emojiFloat 1s ease-out forwards;
    `;
    
    // وضعها فوق حقل الرسالة
    const input = document.getElementById('messageInput');
    if (input) {
        const rect = input.getBoundingClientRect();
        effect.style.left = (rect.left + 50) + 'px';
        effect.style.top = (rect.top - 50) + 'px';
    }
    
    document.body.appendChild(effect);
    
    // إزالة التأثير بعد انتهاء الأنيميشن
    setTimeout(() => {
        document.body.removeChild(effect);
    }, 1000);
}

// CSS للأنيميشن
const style = document.createElement('style');
style.textContent = `
    @keyframes emojiFloat {
        0% {
            transform: translateY(0) scale(1);
            opacity: 1;
        }
        100% {
            transform: translateY(-100px) scale(1.5);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// دالة لتحديث عدد الإيموجيات
function updateEmojiCount() {
    const activeTab = document.querySelector('.emoji-tab-content.active');
    if (activeTab) {
        const emojiCount = activeTab.querySelectorAll('button').length;
        document.getElementById('currentEmojiCount').textContent = 
            `${emojiCount} إيموجي متاح`;
    }
}

// دالة لتحديث عداد الرسالة
function updateMessageCounter() {
    const messageInput = document.getElementById('messageInput');
    const counter = document.getElementById('messageCounter');
    
    if (messageInput && counter) {
        const length = messageInput.value.length;
        counter.textContent = `${length}/500`;
        
        if (length > 450) {
            counter.style.color = '#f59e0b';
        } else if (length > 500) {
            counter.style.color = '#ef4444';
        } else {
            counter.style.color = '#6b7280';
        }
    }
}

// تهيئة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // تحديث عداد الرسالة
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.addEventListener('input', updateMessageCounter);
        updateMessageCounter();
    }
    
    // إضافة مستمع للإيموجيات
    document.querySelectorAll('.emoji-grid-large button').forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.2)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
    
    console.log('🎉 نظام الإيموجيات الفاخر جاهز للعمل!');
});


// دالة لعرض نافذة الإيموجيات بجانب "المتصلون الآن"
function showEmojiPopup() {
    const popup = document.getElementById('emojiPopup');
    
    // إزالة hidden أولاً
    popup.classList.remove('hidden');
    
    // البحث عن قسم "المتصلون الآن"
    const onlineSection = document.getElementById('onlineUsersList');
    const onlineContainer = onlineSection ? onlineSection.closest('.bg-white, .bg-gray-800') : null;
    
    if (onlineContainer) {
        const rect = onlineContainer.getBoundingClientRect();
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
        
        // وضع النافذة على يمين قسم "المتصلون الآن" مباشرة
        popup.style.position = 'fixed';
        popup.style.top = (rect.top + scrollTop) + 'px';
        popup.style.left = (rect.right + scrollLeft + 10) + 'px'; // 10px فراغ بينهم
        popup.style.zIndex = '10000';
        
        // إذا النافذة تخرج عن الشاشة، ننقلها فوق
        const viewportWidth = window.innerWidth;
        const popupWidth = 380;
        
        if (rect.right + popupWidth + 20 > viewportWidth) {
            popup.style.left = (rect.left + scrollLeft - popupWidth - 10) + 'px';
        }
    } else {
        // وضع افتراضي إذا ما لقينا القسم
        popup.style.position = 'fixed';
        popup.style.top = '150px';
        popup.style.right = '20px';
    }
    
    // إضافة مستمع لإغلاق النافذة عند النقر خارجها
    setTimeout(() => {
        document.addEventListener('click', closeEmojiOnClickOutside);
    }, 10);
}

// دالة لإخفاء النافذة
function hideEmojiPopup() {
    const popup = document.getElementById('emojiPopup');
    popup.classList.add('hidden');
    document.removeEventListener('click', closeEmojiOnClickOutside);
}

// إغلاق عند النقر خارج النافذة
function closeEmojiOnClickOutside(event) {
    const popup = document.getElementById('emojiPopup');
    const emojiButton = document.querySelector('[onclick="showEmojiPopup()"]');
    
    if (popup && !popup.contains(event.target) && 
        (!emojiButton || !emojiButton.contains(event.target))) {
        hideEmojiPopup();
    }
}

// دالة لتبديل التبويبات
function switchEmojiTab(tabName) {
    // إخفاء كل المحتويات
    document.querySelectorAll('.emoji-tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // إزالة النشاط من كل الأزرار
    document.querySelectorAll('.emoji-dark-tab').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // إظهار المحتوى المطلوب
    const activeTab = document.getElementById(tabName + 'Tab');
    if (activeTab) {
        activeTab.classList.add('active');
    }
    
    // تفعيل زر التبويب
    const activeButton = document.querySelector(`[onclick="switchEmojiTab('${tabName}')"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
}

// دالة لإضافة الإيموجي
function addEmoji(emoji) {
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        const start = messageInput.selectionStart;
        const end = messageInput.selectionEnd;
        const text = messageInput.value;
        
        messageInput.value = text.substring(0, start) + emoji + text.substring(end);
        messageInput.selectionStart = messageInput.selectionEnd = start + emoji.length;
        messageInput.focus();
        
        // تأثير بسيط
        emojiEffect(emoji);
        updateMessageCounter();
    }
}

// تأثير عند اختيار إيموجي
function emojiEffect(emoji) {
    const effect = document.createElement('div');
    effect.textContent = emoji;
    effect.style.cssText = `
        position: fixed;
        font-size: 32px;
        pointer-events: none;
        z-index: 99999;
        animation: emojiFly 0.8s ease-out forwards;
        filter: drop-shadow(0 0 10px rgba(139, 92, 246, 0.8));
    `;
    
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        const rect = messageInput.getBoundingClientRect();
        effect.style.left = (rect.left + 30) + 'px';
        effect.style.top = (rect.top - 40) + 'px';
    }
    
    document.body.appendChild(effect);
    setTimeout(() => effect.remove(), 800);
}

// إضافة CSS للأنيميشن
if (!document.getElementById('emoji-effects-style')) {
    const style = document.createElement('style');
    style.id = 'emoji-effects-style';
    style.textContent = `
        @keyframes emojiFly {
            0% {
                transform: translateY(0) scale(1);
                opacity: 1;
            }
            50% {
                transform: translateY(-60px) scale(1.3);
                opacity: 0.8;
            }
            100% {
                transform: translateY(-120px) scale(1.5);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// دالة تحديث عداد الرسالة
function updateMessageCounter() {
    const messageInput = document.getElementById('messageInput');
    const counter = document.getElementById('messageCounter');
    
    if (messageInput && counter) {
        const length = messageInput.value.length;
        counter.textContent = `${length}/500`;
        counter.style.color = length > 450 ? '#f59e0b' : 
                             length > 500 ? '#ef4444' : '#6b7280';
    }
}

// تهيئة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 نافذة الإيموجيات السوداء جاهزة!');
    
    // تحديث عداد الرسالة
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.addEventListener('input', updateMessageCounter);
        updateMessageCounter();
    }
});


// بيانات المستخدمين المتصلين (مثال)
let onlineUsers = [];

// دالة لجلب المستخدمين المتصلين
async function loadOnlineUsers() {
    try {
        // هنا راح تطلب البيانات من السيرفر
        // لكن حالياً بنستخدم بيانات وهمية للاختبار
        onlineUsers = [
            {
                id: 1,
                name: "أحمد محمد",
                role: "مدير النظام",
                phone: "0512345678",
                isOnline: true,
                isTyping: false
            },
            {
                id: 2,
                name: "سارة خالد",
                role: "مشرفة قسم",
                phone: "0554321789",
                isOnline: true,
                isTyping: false
            },
            {
                id: 3,
                name: "محمد علي",
                role: "موظف",
                phone: "0567891234",
                isOnline: true,
                isTyping: true
            },
            {
                id: 4,
                name: "فاطمة عبدالله",
                role: "مسؤولة تسويق",
                phone: "0543219876",
                isOnline: true,
                isTyping: false
            },
            {
                id: 5,
                name: "خالد سعد",
                role: "مطور",
                phone: "0587654321",
                isOnline: true,
                isTyping: false
            }
        ];
        
        // تحديث قائمة المتصلين في الواجهة
        updateOnlineUsersList();
        
    } catch (error) {
        console.error('خطأ في تحميل المستخدمين:', error);
    }
}

// دالة لعرض قائمة المنشن
function showMentionDropdown(query = '') {
    const dropdown = document.getElementById('mentionDropdown');
    const input = document.getElementById('messageInput');
    
    if (!dropdown || !input) return;
    
    // تصفية المستخدمين حسب البحث
    const filteredUsers = onlineUsers.filter(user => 
        user.name.includes(query) || 
        user.role.includes(query) ||
        user.phone.includes(query)
    );
    
    if (filteredUsers.length === 0) {
        dropdown.classList.add('hidden');
        return;
    }
    
    // بناء قائمة المنشن
    dropdown.innerHTML = `
        <div class="p-2 border-b border-gray-200 dark:border-gray-700">
            <div class="text-xs text-gray-500 dark:text-gray-400">
                <i class="fas fa-at ml-1"></i>
                الإشارة للمستخدمين (${filteredUsers.length})
            </div>
        </div>
        ${filteredUsers.map((user, index) => `
            <div class="mention-item ${index === 0 ? 'active' : ''}" 
                 data-user-id="${user.id}"
                 data-user-name="${user.name}"
                 onclick="selectMention('${user.id}', '${user.name}')">
                <div class="mention-avatar">
                    ${user.name.charAt(0)}
                </div>
                <div class="mention-info">
                    <div class="mention-name">${user.name}</div>
                    <div class="flex items-center gap-2">
                        <span class="mention-role">${user.role}</span>
                        ${user.isTyping ? 
                            `<span class="text-xs text-green-500 animate-pulse">
                                <i class="fas fa-pencil-alt ml-1"></i>
                                يكتب...
                            </span>` : ''
                        }
                    </div>
                </div>
                <div class="text-xs text-gray-400">
                    ${user.phone}
                </div>
            </div>
        `).join('')}
        <div class="typing-indicator">
            <i class="fas fa-info-circle ml-1"></i>
            اضغط Enter أو انقر للاختيار
        </div>
    `;
    
    // إظهار القائمة
    dropdown.classList.remove('hidden');
    
    // تحديد موقع القائمة
    const inputRect = input.getBoundingClientRect();
    dropdown.style.position = 'fixed';
    dropdown.style.top = (inputRect.top - dropdown.offsetHeight) + 'px';
    dropdown.style.left = inputRect.left + 'px';
    dropdown.style.width = inputRect.width + 'px';
    
    // تفعيل التنقل بالسهمين
    setupMentionNavigation();
}

// دالة لإخفاء قائمة المنشن
function hideMentionDropdown() {
    const dropdown = document.getElementById('mentionDropdown');
    if (dropdown) {
        dropdown.classList.add('hidden');
    }
}

// دالة للتعامل مع إدخال @
function handleMentionTrigger(e) {
    const input = document.getElementById('messageInput');
    if (!input) return;
    
    const value = input.value;
    const cursorPos = input.selectionStart;
    
    // البحث عن @ قبل المؤشر
    const textBeforeCursor = value.substring(0, cursorPos);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    
    if (lastAtIndex !== -1) {
        // التحقق أن @ ليست جزء من كلمة
        const charBeforeAt = textBeforeCursor.charAt(lastAtIndex - 1);
        if (lastAtIndex === 0 || charBeforeAt === ' ' || charBeforeAt === '\n') {
            const query = textBeforeCursor.substring(lastAtIndex + 1);
            showMentionDropdown(query);
            return;
        }
    }
    
    // إخفاء القائمة إذا ما في @
    hideMentionDropdown();
}

// دالة لاختيار مستخدم من القائمة
function selectMention(userId, userName) {
    const input = document.getElementById('messageInput');
    if (!input) return;
    
    const value = input.value;
    const cursorPos = input.selectionStart;
    
    // البحث عن @ الأخيرة
    const textBeforeCursor = value.substring(0, cursorPos);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    
    if (lastAtIndex !== -1) {
        // استبدال @query بـ @username
        const newValue = value.substring(0, lastAtIndex) + 
                        `@${userName}` + 
                        value.substring(cursorPos);
        
        input.value = newValue;
        
        // نقل المؤشر بعد المنشن
        const newCursorPos = lastAtIndex + userName.length + 1;
        input.selectionStart = input.selectionEnd = newCursorPos;
        
        // التركيز على الحقل
        input.focus();
        
        // إخفاء القائمة
        hideMentionDropdown();
        
        // إرسال إشعار للمستخدم (إذا كان النظام يدعم WebSocket)
        sendMentionNotification(userId, userName);
    }
}

// دالة لإرسال إشعار المنشن
function sendMentionNotification(userId, userName) {
    // هنا راح ترسل إشعار للسيرفر
    console.log(`تم الإشارة إلى ${userName} (ID: ${userId})`);
    
    // عرض إشعار للمستخدم الحالي
    showNotification(`تم الإشارة إلى ${userName}`, 'info');
}

// دالة للتنقل في قائمة المنشن بالسهمين
function setupMentionNavigation() {
    const dropdown = document.getElementById('mentionDropdown');
    const items = dropdown.querySelectorAll('.mention-item');
    let activeIndex = 0;
    
    function setActiveItem(index) {
        items.forEach((item, i) => {
            if (i === index) {
                item.classList.add('active');
                item.scrollIntoView({ block: 'nearest' });
            } else {
                item.classList.remove('active');
            }
        });
    }
    
    // مستمع للأزرار
    document.addEventListener('keydown', function handleMentionKeys(e) {
        if (!dropdown || dropdown.classList.contains('hidden')) return;
        
        switch(e.key) {
            case 'ArrowUp':
                e.preventDefault();
                activeIndex = activeIndex > 0 ? activeIndex - 1 : items.length - 1;
                setActiveItem(activeIndex);
                break;
                
            case 'ArrowDown':
                e.preventDefault();
                activeIndex = activeIndex < items.length - 1 ? activeIndex + 1 : 0;
                setActiveItem(activeIndex);
                break;
                
            case 'Enter':
                e.preventDefault();
                if (items[activeIndex]) {
                    const userId = items[activeIndex].dataset.userId;
                    const userName = items[activeIndex].dataset.userName;
                    selectMention(userId, userName);
                }
                break;
                
            case 'Escape':
                e.preventDefault();
                hideMentionDropdown();
                break;
        }
    }, { once: true });
}

// دالة لمعالجة إرسال الرسائل مع المنشن
function sendMessageWithMentions(message) {
    // البحث عن جميع المنشنات في الرسالة
    const mentionRegex = /@([^\s]+)/g;
    const mentions = [];
    let match;
    
    while ((match = mentionRegex.exec(message)) !== null) {
        const mentionedName = match[1];
        const user = onlineUsers.find(u => u.name === mentionedName);
        if (user) {
            mentions.push({
                userId: user.id,
                userName: user.name,
                position: match.index
            });
        }
    }
    
    // إرسال الرسالة مع معلومات المنشن
    const messageData = {
        text: message,
        mentions: mentions,
        timestamp: new Date().toISOString(),
        sender: currentUser // افترض أن currentUser فيه بيانات المستخدم الحالي
    };
    
    // هنا راح ت send الرسالة للسيرفر
    console.log('رسالة مع منشن:', messageData);
    
    return messageData;
}

// دالة لعرض الرسائل مع تنسيق المنشن
function displayMessageWithMentions(messageData) {
    let messageText = messageData.text;
    
    // استبدال المنشنات بروابط
    if (messageData.mentions && messageData.mentions.length > 0) {
        messageData.mentions.forEach(mention => {
            const mentionPattern = new RegExp(`@${mention.userName}`, 'g');
            messageText = messageText.replace(
                mentionPattern, 
                `<span class="message-mention" data-user-id="${mention.userId}">@${mention.userName}</span>`
            );
        });
    }
    
    // عرض الرسالة في الشات
    const messageElement = document.createElement('div');
    messageElement.className = 'message-bubble';
    messageElement.innerHTML = `
        <div class="message-content">${messageText}</div>
        <div class="message-time">${formatTime(messageData.timestamp)}</div>
    `;
    
    // إضافة مستمع للمنشنات
    messageElement.querySelectorAll('.message-mention').forEach(mention => {
        mention.addEventListener('click', function() {
            const userId = this.dataset.userId;
            showUserProfile(userId);
        });
    });
    
    document.getElementById('chatMessages').appendChild(messageElement);
}

// دالة لعرض بروفايل المستخدم عند الضغط على المنشن
function showUserProfile(userId) {
    const user = onlineUsers.find(u => u.id == userId);
    if (user) {
        // يمكنك فتح نافذة أو عرض معلومات المستخدم
        alert(`معلومات المستخدم:\nالاسم: ${user.name}\nالدور: ${user.role}\nرقم الجوال: ${user.phone}`);
    }
}

// دالة لتحديث قائمة المتصلين
function updateOnlineUsersList() {
    const onlineList = document.getElementById('onlineUsersList');
    if (!onlineList) return;
    
    onlineList.innerHTML = onlineUsers.map(user => `
        <div class="online-user-item" data-user-id="${user.id}">
            <div class="flex items-center gap-3 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer transition-colors">
                <div class="relative">
                    <div class="w-10 h-10 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center text-white font-bold">
                        ${user.name.charAt(0)}
                    </div>
                    <div class="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                </div>
                <div class="flex-1 min-w-0">
                    <div class="font-medium text-gray-800 dark:text-white truncate">${user.name}</div>
                    <div class="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <span>${user.role}</span>
                        ${user.isTyping ? 
                            `<span class="text-green-500 animate-pulse">
                                <i class="fas fa-pencil-alt ml-1"></i>
                                يكتب...
                            </span>` : ''
                        }
                    </div>
                </div>
            </div>
        </div>
    `).join('');
    
    // إضافة مستمع للنقر على المستخدمين
    document.querySelectorAll('.online-user-item').forEach(item => {
        item.addEventListener('click', function() {
            const userId = this.dataset.userId;
            const input = document.getElementById('messageInput');
            const user = onlineUsers.find(u => u.id == userId);
            
            if (input && user) {
                input.value += `@${user.name} `;
                input.focus();
                showNotification(`تم إضافة ${user.name} للمنشن`, 'success');
            }
        });
    });
}

// تهيئة النظام عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    const messageInput = document.getElementById('messageInput');
    
    if (messageInput) {
        // تحميل المستخدمين المتصلين
        loadOnlineUsers();
        
        // مستمع لكتابة @
        messageInput.addEventListener('input', handleMentionTrigger);
        
        // مستمع لإخفاء القائمة عند النقر خارجها
        document.addEventListener('click', function(e) {
            const dropdown = document.getElementById('mentionDropdown');
            if (dropdown && !dropdown.contains(e.target) && e.target !== messageInput) {
                hideMentionDropdown();
            }
        });
        
        // مستمع لإرسال الرسالة
        const chatForm = document.getElementById('chatForm');
        if (chatForm) {
            chatForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const message = messageInput.value.trim();
                if (message) {
                    // إرسال الرسالة مع المنشنات
                    const messageData = sendMessageWithMentions(message);
                    
                    // عرض الرسالة في الشات
                    displayMessageWithMentions(messageData);
                    
                    // مسح حقل الإدخال
                    messageInput.value = '';
                    hideMentionDropdown();
                }
            });
        }
    }
    
    console.log('🚀 نظام المنشن (@) جاهز للعمل!');
});







// وظيفة التبديل بين التبويبات
function switchEmojiTab(tabName) {
    // إخفاء كل المحتويات
    const tabContents = document.querySelectorAll('.emoji-tab-content');
    tabContents.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // إزالة النشاط من كل التبويبات
    const tabs = document.querySelectorAll('.emoji-dark-tab');
    tabs.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // إظهار المحتوى المحدد
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    // تفعيل التبويب المحدد
    const activeTab = Array.from(tabs).find(tab => 
        tab.querySelector('.emoji-tab-icon').textContent.includes(getTabIcon(tabName))
    );
    if (activeTab) {
        activeTab.classList.add('active');
    }
}

// دالة مساعدة للحصول على أيقونة التبويب
function getTabIcon(tabName) {
    const icons = {
        'faces': '😀',
        'hands': '👍', 
        'hearts': '❤️',
        'animals': '🐱',
        'food': '🍕',
        'objects': '🎉',
        'symbols': '💫',
        'flags': '🏳️'
    };
    return icons[tabName] || '😀';
}

// وظيفة إضافة الإيموجي إلى حقل النص
function addEmoji(emoji) {
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.value += emoji;
        messageInput.focus();
        
        // إضافة تأثير إيموجي مؤقت
        showEmojiEffect(emoji);
    }
}

// وظيفة لإظهار تأثير عند اختيار إيموجي
function showEmojiEffect(emoji) {
    const effect = document.createElement('div');
    effect.className = 'emoji-effect';
    effect.textContent = emoji;
    effect.style.position = 'fixed';
    effect.style.fontSize = '2rem';
    effect.style.pointerEvents = 'none';
    effect.style.zIndex = '9999';
    effect.style.animation = 'emojiFloat 1s ease-out forwards';
    
    // وضع عشوائي حول المؤشر
    const x = Math.random() * 100 - 50;
    const y = Math.random() * 100 - 50;
    effect.style.left = `calc(50% + ${x}px)`;
    effect.style.top = `calc(50% + ${y}px)`;
    
    document.body.appendChild(effect);
    
    // إزالة التأثير بعد الانتهاء
    setTimeout(() => {
        effect.remove();
    }, 1000);
}

// وظيفة إظهار نافذة الإيموجيات
function showEmojiPopup() {
    document.getElementById('emojiPopup').classList.remove('hidden');
    // التركيز على حقل البحث
    setTimeout(() => {
        document.getElementById('emojiSearch').focus();
    }, 100);
}

// وظيفة إخفاء نافذة الإيموجيات
function hideEmojiPopup() {
    document.getElementById('emojiPopup').classList.add('hidden');
}

// وظيفة البحث عن الإيموجيات
function searchEmojis() {
    const searchTerm = document.getElementById('emojiSearch').value.toLowerCase();
    
    if (!searchTerm) {
        // إذا كان البحث فارغاً، ارجع إلى التبويب الأول
        switchEmojiTab('faces');
        return;
    }
    
    const allEmojiButtons = document.querySelectorAll('.emoji-dark-grid button');
    let foundInTab = null;
    
    // البحث في جميع الإيموجيات
    allEmojiButtons.forEach(button => {
        const emoji = button.textContent;
        const tab = button.closest('.emoji-tab-content');
        
        // يمكنك إضافة مزيد من معاني الإيموجيات هنا للبحث
        const emojiMeanings = {
            '😀': ['وجه', 'ضحك', 'سعيد'],
            '❤️': ['حب', 'قلب', 'عاطفة'],
            '👍': ['موافق', 'جيد', 'إعجاب'],
            // أضف المزيد حسب الحاجة
        };
        
        const meanings = emojiMeanings[emoji] || [];
        const isMatch = meanings.some(meaning => meaning.includes(searchTerm));
        
        if (isMatch) {
            button.style.display = 'inline-block';
            if (!foundInTab) {
                foundInTab = tab.id.replace('Tab', '');
            }
        } else {
            button.style.display = 'none';
        }
    });
    
    // تبديل إلى التبويب الذي يحتوي على نتائج
    if (foundInTab) {
        switchEmojiTab(foundInTab);
    }
}


// دالة الانتقال إلى صفحة تسجيل الدخول
function goToLogin() {
    document.getElementById('welcomePage').classList.add('hidden');
    document.getElementById('mainPage').classList.remove('hidden');
}

// دالة تشغيل الفيديو
function playVideo(videoType) {
    const videos = {
        'intro': {
            title: '🎬 مقدمة عن نظام الحضور الذكي',
            description: 'تعرف على نظام الحضور الذكي وكيف يمكنه تحسين إدارة موظفيك',
            // يمكنك إضافة رابط فيديو حقيقي هنا
            url: 'https://www.youtube.com/embed/example' // رابط يوتيوب مثلاً
        },
        'tutorial': {
            title: '📚 دليل استخدام النظام',
            description: 'تعلم كيفية استخدام جميع ميزات النظام خطوة بخطوة',
            url: 'https://www.youtube.com/embed/tutorial'
        },
        'features': {
            title: '✨ مميزات النظام الرائعة',
            description: 'اكتشف أحدث المميزات والتحديثات في النظام',
            url: 'https://www.youtube.com/embed/features'
        }
    };
    
    const video = videos[videoType];
    document.getElementById('videoTitle').textContent = video.title;
    document.getElementById('videoDescription').textContent = video.description;
    
    // إنشاء مشغل فيديو
    const videoPlayer = document.getElementById('videoPlayer');
    videoPlayer.innerHTML = `
        <iframe 
            src="${video.url}" 
            width="100%" 
            height="100%"
            frameborder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowfullscreen>
        </iframe>
    `;
    
    document.getElementById('videoModal').classList.remove('hidden');
}

// دالة إغلاق نافذة الفيديو
function closeVideoModal() {
    document.getElementById('videoModal').classList.add('hidden');
    // إيقاف الفيديو عند الإغلاق
    const videoPlayer = document.getElementById('videoPlayer');
    videoPlayer.innerHTML = '';
}


document.head.appendChild(style);

// عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // إخفاء الصفحات الأخرى وإظهار صفحة الترحيب أولاً
    document.getElementById('mainPage').classList.add('hidden');
    document.getElementById('userPanel').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('welcomePage').classList.remove('hidden');
    
    // إنشاء الجسيمات
    createParticles();
    
    // تشغيل موسيقى خلفية (اختياري)
    const backgroundMusic = new Audio('https://assets.mixkit.co/music/preview/mixkit-tech-house-vibes-130.mp3');
    backgroundMusic.volume = 0.1;
    backgroundMusic.loop = true;
    
    // زر تشغيل/إيقاف الموسيقى (يمكن إضافته في صفحة الترحيب)
    // يمكنك إضافة زر للموسيقى إذا أردت
});


// دالة الانتقال لصفحة تسجيل الدخول
function goToLogin() {
    console.log("انتقال إلى صفحة تسجيل الدخول");
    
    // إخفاء صفحة الترحيب
    document.getElementById('welcomePage').classList.add('hidden');
    
    // إظهار صفحة تسجيل الدخول الرئيسية
    document.getElementById('mainPage').classList.remove('hidden');
    
    // إيقاف الفيديو
    const video = document.querySelector('.welcome-video');
    if (video) {
        video.pause();
    }
}

// عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log("صفحة الترحيب جاهزة");
    
    // تأكد من إخفاء جميع الصفحات الأخرى
    const allPages = ['mainPage', 'userPanel', 'adminPanel', 'profilePage', 'chatPage'];
    allPages.forEach(page => {
        const element = document.getElementById(page);
        if (element) {
            element.classList.add('hidden');
        }
    });
    
    // تأكد من ظهور صفحة الترحيب
    const welcomePage = document.getElementById('welcomePage');
    if (welcomePage) {
        welcomePage.classList.remove('hidden');
        console.log("صفحة الترحيب معروضة");
    }
    
    // تشغيل الفيديو تلقائياً
    const video = document.querySelector('.welcome-video');
    if (video) {
        video.play().catch(e => {
            console.log("الفيديو لا يشتغل تلقائياً:", e);
        });
    }
    
    // إضافة تأثيرات للزر عند التمرير
    const startButton = document.querySelector('.start-button');
    if (startButton) {
        startButton.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.05)';
        });
        
        startButton.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    }
    
    // تحديث عدد المستخدمين بشكل عشوائي
    setInterval(() => {
        const userCount = document.getElementById('userCount');
        if (userCount) {
            const current = parseInt(userCount.textContent);
            const newCount = current + Math.floor(Math.random() * 3);
            userCount.textContent = newCount + "+";
        }
    }, 5000);
});

function unmuteVideo() {
    const iframe = document.getElementById('youtubeVideo');
    // هذا يتطلب YouTube IFrame API متقدمة
    console.log('لتفعيل الصوت، تحتاج لاستخدام YouTube IFrame API');
    
    // بديل بسيط: إعادة تحميل الفيديو بدون mute
    const currentSrc = iframe.src;
    const newSrc = currentSrc.replace('mute=1', 'mute=0');
    iframe.src = newSrc;
    
    // إخفاء الزر بعد النقر
    document.querySelector('.unmute-btn').style.display = 'none';
}

// في ملف script.js
function setupAutoPlayYouTube() {
    // حل بديل للتشغيل التلقائي
    const iframe = document.querySelector('#requestsSection iframe');
    
    // إعادة تحميل الفيديو مع autoplay
    setTimeout(() => {
        const currentSrc = iframe.src;
        iframe.src = currentSrc.replace('autoplay=0', 'autoplay=1');
    }, 1000);
}

// استدعاء الدالة عند تحميل صفحة المستخدم
if (document.getElementById('userPanel') && !document.getElementById('userPanel').classList.contains('hidden')) {
    setupAutoPlayYouTube();
}













function register() {
    showLoading(true);
    
    const name = document.getElementById('registerName').value.trim();
    const phone = document.getElementById('registerPhone').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    // الحقول الجديدة:
    const iban = document.getElementById('registerIban').value.trim();
    const nationalId = document.getElementById('registerNationalId').value.trim();
    const bankName = document.getElementById('registerBankName').value.trim();
    
    setTimeout(() => {
        try {
            if (!name || !phone || !password || !confirmPassword) {
                showAlert('جميع الحقول المطلوبة يجب ملؤها', 'error');
                return;
            }
            
            if (phone.length !== 10 || !phone.startsWith('05')) {
                showAlert('رقم الجوال يجب أن يبدأ بـ 05 ويتكون من 10 أرقام', 'error');
                return;
            }
            
            if (password.length < 6) {
                showAlert('كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'error');
                return;
            }
            
            if (password !== confirmPassword) {
                showAlert('كلمة المرور غير متطابقة', 'error');
                return;
            }
            
            // التحقق من IBAN (اختياري)
            if (iban && !iban.startsWith('SA')) {
                showAlert('رقم IBAN يجب أن يبدأ بـ SA', 'warning');
            }
            
            // التحقق من رقم الهوية (اختياري)
            if (nationalId && (nationalId.length !== 9 && nationalId.length !== 10)) {
                showAlert('رقم الهوية يجب أن يكون 9 أو 10 أرقام', 'warning');
            }
            
            const existingUser = users.find(u => u.phone === phone);
            if (existingUser) {
                showAlert('رقم الجوال مسجل مسبقاً', 'error');
                return;
            }
            
            // التحقق من عدم تكرار رقم الهوية
            if (nationalId) {
                const existingId = users.find(u => u.nationalId === nationalId);
                if (existingId) {
                    showAlert('رقم الهوية/الإقامة مسجل مسبقاً', 'error');
                    return;
                }
            }
            
            const newUser = {
                id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 2,
                name: name,
                phone: phone,
                department: "غير محدد",
                password: password,
                role: "employee",
                rank: "موظف عادي",
                // الحقول الجديدة:
                iban: iban,
                nationalId: nationalId,
                bankName: bankName,
                rankHistory: [{
                    rank: "موظف عادي",
                    date: new Date().toISOString(),
                    reason: "تعيين أولي"
                }],
                permissions: rolePermissions.employee.permissions,
                createdAt: new Date().toISOString()
            };
            
            users.push(newUser);
            saveData();
            
            // إشعار بإضافة مستخدم جديد
            if (currentUser) {
                showNotification(
                    'إضافة موظف جديد',
                    `قام ${currentUser.name} بإضافة الموظف الجديد ${name}`,
                    'user',
                    true
                );
            }
            
            // إعادة تعيين جميع الحقول
            document.getElementById('registerName').value = '';
            document.getElementById('registerPhone').value = '';
            document.getElementById('registerPassword').value = '';
            document.getElementById('registerConfirmPassword').value = '';
            document.getElementById('registerIban').value = '';
            document.getElementById('registerNationalId').value = '';
            document.getElementById('registerBankName').value = '';
            
            closeModal('registerModal');
            showToast('تم إنشاء الحساب بنجاح!', 'success');
            
            if (currentUser && currentUser.role === 'admin') {
                loadAdminUsersTable();
                updateAdminStats();
            }
        } catch (error) {
            console.error('خطأ في إنشاء الحساب:', error);
            showAlert('حدث خطأ في إنشاء الحساب', 'error');
        } finally {
            showLoading(false);
        }
    }, 500);
}


function loadAdminUsersTable() {
    try {
        const table = document.getElementById('adminUsersTable');
        const searchTerm = document.getElementById('searchUsers')?.value.toLowerCase() || '';
        
        let filteredUsers = users;
        
        if (searchTerm) {
            filteredUsers = filteredUsers.filter(user => 
                user.name.toLowerCase().includes(searchTerm) ||
                user.phone.includes(searchTerm) ||
                (user.department && user.department.toLowerCase().includes(searchTerm)) ||
                (user.role && user.role.toLowerCase().includes(searchTerm)) ||
                (user.iban && user.iban.toLowerCase().includes(searchTerm)) ||
                (user.nationalId && user.nationalId.includes(searchTerm)) ||
                (user.bankName && user.bankName.toLowerCase().includes(searchTerm))
            );
        }
        
        let html = '';
        
        if (filteredUsers.length === 0) {
            html = `
            <tr>
                <td colspan="10" class="empty-state">
                    <i class="fas fa-users"></i>
                    <p>لا يوجد موظفين مسجلين</p>
                    <p class="text-sm text-gray-500">${searchTerm ? 'لم يتم العثور على نتائج للبحث' : 'قم بإضافة أول موظف'}</p>
                    ${!searchTerm ? `
                    <button onclick="openModal('registerModal')" class="btn btn-success mt-2">
                        <i class="fas fa-user-plus ml-2"></i> إضافة أول موظف
                    </button>
                    ` : ''}
                </td>
            </tr>
            `;
        } else {
            filteredUsers.forEach(user => {
                const roleInfo = getRoleInfo(user.role);
                const isActive = sessions.some(s => s.userId === user.id && !s.logoutTime);
                const statusBadge = isActive ? 
                    '<span class="badge badge-success">نشط</span>' : 
                    '<span class="badge badge-secondary">غير نشط</span>';
                
                const userPermissions = user.permissions || roleInfo.permissions;
                const grantedPermissions = Object.values(userPermissions).filter(p => p === true).length;
                const totalPermissions = Object.keys(userPermissions).length;
                
                html += `
                <tr>
                    <td class="text-gray-800 dark:text-white">${user.name}</td>
                    <td><span class="role-badge ${roleInfo.badgeClass}">${roleInfo.name}</span></td>
                    <td class="text-gray-800 dark:text-white">${user.rank || roleInfo.name}</td>
                    <td class="text-gray-800 dark:text-white">${user.phone}</td>
                    <td class="text-gray-800 dark:text-white">${user.iban || '-'}</td>
                    <td class="text-gray-800 dark:text-white">${user.nationalId || '-'}</td>
                    <td class="text-gray-800 dark:text-white">${user.bankName || '-'}</td>
                    <td>${statusBadge}</td>
                    <td class="text-gray-800 dark:text-white">
                        <span class="text-sm">${grantedPermissions}/${totalPermissions}</span>
                        <button onclick="viewUserPermissions(${user.id})" class="btn btn-info btn-sm mr-2">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                    <td>
                        <button onclick="openEditPermissions(${user.id})" class="btn btn-primary btn-sm mr-2">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="deleteUser(${user.id}, '${user.name.replace(/'/g, "\\'")}')" class="btn btn-danger btn-sm" ${!checkPermission('deleteUsers') || (currentUser && currentUser.id === user.id) ? 'disabled style="opacity:0.5;"' : ''}>
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
                `;
            });
        }
        
        table.innerHTML = html;
    } catch (error) {
        console.error('خطأ في تحميل جدول المستخدمين:', error);
        document.getElementById('adminUsersTable').innerHTML = `
            <tr>
                <td colspan="10" class="text-center text-red-500 py-4">
                    خطأ في تحميل بيانات المستخدمين
                </td>
            </tr>
        `;
    }
}






function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const savedUser = localStorage.getItem('currentUser');
    
    if (isLoggedIn === 'true' && savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            
            // تحقق إذا كان المستخدم لا يزال موجوداً في قاعدة البيانات
            const userExists = users.find(u => u.id === currentUser.id && u.phone === currentUser.phone);
            
            if (userExists) {
                currentSession = sessions.find(s => s.userId === currentUser.id && !s.logoutTime);
                
                document.getElementById('mainPage').classList.add('hidden');
                
                if (currentUser.role === 'admin') {
                    document.getElementById('adminPanel').classList.remove('hidden');
                    updateAdminPanel();
                } else {
                    document.getElementById('userPanel').classList.remove('hidden');
                    updateUserPanel();
                }
                return true;
            } else {
                // المستخدم لم يعد موجوداً في قاعدة البيانات
                localStorage.removeItem('currentUser');
                localStorage.removeItem('isLoggedIn');
            }
        } catch (error) {
            console.error('خطأ في تحميل بيانات المستخدم:', error);
            localStorage.removeItem('currentUser');
            localStorage.removeItem('isLoggedIn');
        }
    }
    return false;
}





// ===== نظام إدارة تسجيل الدخول الثابت =====
let loginCheckInterval = null;

// دالة للتحقق من تسجيل الدخول عند بدء التشغيل
function initializeLoginSystem() {
    console.log("🔄 بدء نظام تسجيل الدخول...");
    
    // تحميل البيانات أولاً
    loadData();
    
    // التحقق من تسجيل الدخول بعد ثانيتين (لضمان تحميل البيانات)
    setTimeout(() => {
        checkPersistentLogin();
    }, 2000);
    
    // إنشاء مدقق دوري كل 10 ثوانٍ
    loginCheckInterval = setInterval(() => {
        checkLoginState();
    }, 10000);
}


// تهيئة نظام الاجتماعات عند التحميل
function initializeLoginSystem() {
    // ... الكود الحالي ...
    
    // تهيئة نظام الاجتماعات
    setTimeout(() => {
        if (currentUser && currentUser.role === 'admin') {
            loadMeetingsManagement();
        }
    }, 1000);
}










// دالة للتحقق الثابت من تسجيل الدخول
function checkPersistentLogin() {
    console.log("🔍 التحقق من تسجيل الدخول السابق...");
    
    const savedSession = localStorage.getItem('userSession');
    
    if (savedSession) {
        try {
            const sessionData = JSON.parse(savedSession);
            const currentTime = Date.now();
            
            // التحقق من انتهاء صلاحية الجلسة (24 ساعة)
            if (currentTime - sessionData.loginTime < 24 * 60 * 60 * 1000) {
                // البحث عن المستخدم في قاعدة البيانات
                const user = users.find(u => 
                    u.id === sessionData.userId && 
                    u.phone === sessionData.phone &&
                    u.password === sessionData.password
                );
                
                if (user) {
                    console.log("✅ جلسة سابقة صالحة - تسجيل الدخول التلقائي");
                    performAutoLogin(user);
                    return true;
                } else {
                    console.log("❌ المستخدم غير موجود في قاعدة البيانات");
                    localStorage.removeItem('userSession');
                }
            } else {
                console.log("❌ انتهت صلاحية الجلسة");
                localStorage.removeItem('userSession');
            }
        } catch (error) {
            console.error("خطأ في تحليل بيانات الجلسة:", error);
            localStorage.removeItem('userSession');
        }
    }
    
    console.log("❌ لا توجد جلسة سابقة");
    return false;
}

// دالة لتسجيل الدخول التلقائي
function performAutoLogin(user) {
    currentUser = user;
    currentSession = sessions.find(s => s.userId === user.id && !s.logoutTime);
    
    // تحديث وقت الجلسة
    updateSessionTime();
    
    // إخفاء جميع الصفحات
    document.getElementById('welcomePage').classList.add('hidden');
    document.getElementById('mainPage').classList.add('hidden');
    document.getElementById('userPanel').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('profilePage').classList.add('hidden');
    document.getElementById('chatPage').classList.add('hidden');
    
    // إظهار الصفحة المناسبة
    if (user.role === 'admin') {
        document.getElementById('adminPanel').classList.remove('hidden');
        updateAdminPanel();
        console.log("🎯 تم تسجيل الدخول كمدير");
    } else {
        document.getElementById('userPanel').classList.remove('hidden');
        updateUserPanel();
        console.log("👤 تم تسجيل الدخول كمستخدم عادي");
    }
    
    // إشعار بسيط
    showToast(`مرحباً بعودتك، ${user.name}!`, 'success');
    
    // تحديث زر الخروج في صفحة الترحيب
    updateWelcomeLogoutButton(true);
}












// دالة الرجوع إلى القائمة الذكية
function showMainPage() {
    console.log('التحقق من صلاحية المستخدم:', currentUser?.role);
    
    if (!currentUser) {
        // إذا ما فيه مستخدم مسجل، يرجع للصفحة الرئيسية
        document.getElementById('userPanel').classList.add('hidden');
        document.getElementById('adminPanel').classList.add('hidden');
        document.getElementById('mainPage').classList.remove('hidden');
        return;
    }
    
    // قائمة الأدوار التي يمكنها الدخول للوحة المدير
    const adminPanelRoles = ['admin', 'manager'];
    
    if (adminPanelRoles.includes(currentUser.role)) {
        // إذا عنده صلاحية مدير
        console.log('المستخدم لديه صلاحية مدير، فتح لوحة المدير');
        document.getElementById('userPanel').classList.add('hidden');
        document.getElementById('mainPage').classList.add('hidden');
        document.getElementById('adminPanel').classList.remove('hidden');
        
        // تحديث لوحة المدير
        updateAdminPanel();
        
        showToast('مرحباً بك في لوحة المدير', 'success');
    } else {
        // إذا ما عنده صلاحية
        console.log('المستخدم ليس لديه صلاحية مدير، عرض رسالة');
        showToast('عذراً، ليس لديك صلاحية للدخول إلى لوحة المدير', 'error');
        
        // بدلاً من ذلك، يمكن نقله للصفحة الرئيسية أو صفحته الشخصية
        // الخيار 1: الرجوع للصفحة الرئيسية
        // document.getElementById('userPanel').classList.add('hidden');
        // document.getElementById('mainPage').classList.remove('hidden');
        
        // الخيار 2: البقاء في نفس الصفحة (الأفضل)
        // ما نعمل شيء - نبقى في صفحة المستخدم
    }
}




// دالة لتحديث وقت الجلسة
function updateSessionTime() {
    if (currentUser) {
        const sessionData = {
            userId: currentUser.id,
            phone: currentUser.phone,
            password: currentUser.password,
            loginTime: Date.now()
        };
        localStorage.setItem('userSession', JSON.stringify(sessionData));
    }
}

// دالة للتحقق من حالة تسجيل الدخول بشكل دوري
function checkLoginState() {
    const savedSession = localStorage.getItem('userSession');
    const currentTime = Date.now();
    
    if (savedSession && currentUser) {
        try {
            const sessionData = JSON.parse(savedSession);
            
            // تحديث وقت الجلسة كل 5 دقائق
            if (currentTime - sessionData.loginTime > 5 * 60 * 1000) {
                updateSessionTime();
                console.log("🔄 تم تحديث وقت الجلسة");
            }
        } catch (error) {
            console.error("خطأ في التحقق من حالة الجلسة:", error);
        }
    }
}

// دالة لتحديث زر الخروج في صفحة الترحيب
function updateWelcomeLogoutButton(show) {
    const logoutBtn = document.getElementById('logoutWelcomeBtn');
    if (logoutBtn) {
        if (show) {
            logoutBtn.style.display = 'block';
        } else {
            logoutBtn.style.display = 'none';
        }
    }
}








