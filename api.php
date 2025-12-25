<?php
// ===== إعدادات قاعدة البيانات =====
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

// إعدادات الاتصال بقاعدة البيانات
define('DB_HOST', 'localhost');
define('DB_USER', 'root');           // غير هذا حسب إعدادات السيرفر
define('DB_PASS', '');               // غير هذا حسب إعدادات السيرفر
define('DB_NAME', 'attendance_system');

// الاتصال بقاعدة البيانات
try {
    $pdo = new PDO(
        "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
        DB_USER,
        DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );
} catch(PDOException $e) {
    die(json_encode(['error' => 'فشل الاتصال بقاعدة البيانات: ' . $e->getMessage()]));
}

// ===== دوال مساعدة =====
function jsonResponse($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function getRequestData() {
    return json_decode(file_get_contents('php://input'), true) ?? [];
}

// ===== معالجة الطلبات =====
$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];

switch($action) {
    
    // ===== تسجيل الدخول =====
    case 'login':
        if($method === 'POST') {
            $data = getRequestData();
            $phone = $data['phone'] ?? '';
            $password = $data['password'] ?? '';
            
            $stmt = $pdo->prepare("SELECT * FROM users WHERE phone = ? AND password = ?");
            $stmt->execute([$phone, $password]);
            $user = $stmt->fetch();
            
            if($user) {
                // تحويل JSON إلى مصفوفة
                $user['permissions'] = json_decode($user['permissions'], true);
                $user['rank_history'] = json_decode($user['rank_history'], true);
                
                // تسجيل في السجل
                $stmt = $pdo->prepare("INSERT INTO logs (user_id, username, action) VALUES (?, ?, 'login')");
                $stmt->execute([$user['id'], $user['name']]);
                
                jsonResponse(['success' => true, 'user' => $user]);
            } else {
                jsonResponse(['success' => false, 'message' => 'رقم الجوال أو كلمة المرور غير صحيحة'], 401);
            }
        }
        break;
    
    // ===== إنشاء مستخدم جديد =====
    case 'register':
        if($method === 'POST') {
            $data = getRequestData();
            
            // التحقق من البيانات
            if(empty($data['name']) || empty($data['phone']) || empty($data['password'])) {
                jsonResponse(['success' => false, 'message' => 'جميع الحقول مطلوبة'], 400);
            }
            
            // التحقق من عدم تكرار رقم الجوال
            $stmt = $pdo->prepare("SELECT id FROM users WHERE phone = ?");
            $stmt->execute([$data['phone']]);
            if($stmt->fetch()) {
                jsonResponse(['success' => false, 'message' => 'رقم الجوال مسجل مسبقاً'], 400);
            }
            
            // إنشاء المستخدم
            $permissions = json_encode([
                'attendance' => true,
                'leave' => true,
                'resign' => true,
                'viewHistory' => true,
                'viewStats' => true,
                'viewTeamAttendance' => false,
                'viewTeamRequests' => false,
                'addUsers' => false,
                'editPermissions' => false,
                'viewAllAttendance' => false,
                'processRequests' => false,
                'viewReports' => false,
                'deleteUsers' => false,
                'requestPromotion' => true
            ]);
            
            $rankHistory = json_encode([[
                'rank' => 'موظف عادي',
                'date' => date('c'),
                'reason' => 'تعيين أولي'
            ]]);
            
            $stmt = $pdo->prepare("
                INSERT INTO users (name, phone, department, password, role, rank, iban, national_id, bank_name, permissions, rank_history)
                VALUES (?, ?, ?, ?, 'employee', 'موظف عادي', ?, ?, ?, ?, ?)
            ");
            
            $stmt->execute([
                $data['name'],
                $data['phone'],
                $data['department'] ?? 'غير محدد',
                $data['password'],
                $data['iban'] ?? null,
                $data['nationalId'] ?? null,
                $data['bankName'] ?? null,
                $permissions,
                $rankHistory
            ]);
            
            jsonResponse(['success' => true, 'message' => 'تم إنشاء الحساب بنجاح']);
        }
        break;
    
    // ===== الحصول على جميع المستخدمين =====
    case 'getUsers':
        $stmt = $pdo->query("SELECT * FROM users ORDER BY created_at DESC");
        $users = $stmt->fetchAll();
        
        foreach($users as &$user) {
            $user['permissions'] = json_decode($user['permissions'], true);
            $user['rank_history'] = json_decode($user['rank_history'], true);
        }
        
        jsonResponse(['success' => true, 'users' => $users]);
        break;
    
    // ===== تسجيل جلسة حضور جديدة =====
    case 'createSession':
        if($method === 'POST') {
            $data = getRequestData();
            $userId = $data['userId'] ?? 0;
            
            $stmt = $pdo->prepare("INSERT INTO sessions (user_id, login_time) VALUES (?, NOW())");
            $stmt->execute([$userId]);
            
            $sessionId = $pdo->lastInsertId();
            
            // إضافة إشعار
            $stmt = $pdo->prepare("SELECT name FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $userName = $stmt->fetchColumn();
            
            $stmt = $pdo->prepare("
                INSERT INTO notifications (title, message, type, is_broadcast)
                VALUES ('تسجيل دخول للحضور', ?, 'login', 1)
            ");
            $stmt->execute(["قام $userName بتسجيل الدخول (الحضور)"]);
            
            jsonResponse(['success' => true, 'sessionId' => $sessionId]);
        }
        break;
    
    // ===== تسجيل خروج من جلسة =====
    case 'closeSession':
        if($method === 'POST') {
            $data = getRequestData();
            $sessionId = $data['sessionId'] ?? 0;
            $report = $data['report'] ?? '';
            
            $stmt = $pdo->prepare("
                UPDATE sessions 
                SET logout_time = NOW(),
                    total_minutes = TIMESTAMPDIFF(MINUTE, login_time, NOW()),
                    report = ?
                WHERE id = ?
            ");
            $stmt->execute([$report, $sessionId]);
            
            jsonResponse(['success' => true]);
        }
        break;
    
    // ===== الحصول على جلسات الحضور =====
    case 'getSessions':
        $userId = $_GET['userId'] ?? null;
        
        $sql = "SELECT s.*, u.name as user_name, u.rank 
                FROM sessions s 
                JOIN users u ON s.user_id = u.id";
        
        if($userId) {
            $sql .= " WHERE s.user_id = ?";
            $stmt = $pdo->prepare($sql . " ORDER BY s.login_time DESC");
            $stmt->execute([$userId]);
        } else {
            $stmt = $pdo->query($sql . " ORDER BY s.login_time DESC");
        }
        
        $sessions = $stmt->fetchAll();
        jsonResponse(['success' => true, 'sessions' => $sessions]);
        break;
    
    // ===== إنشاء طلب جديد =====
    case 'createRequest':
        if($method === 'POST') {
            $data = getRequestData();
            
            $stmt = $pdo->prepare("
                INSERT INTO requests (user_id, username, department, type, reason, duration, start_date, end_date, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'معلق')
            ");
            
            $stmt->execute([
                $data['userId'],
                $data['username'],
                $data['department'],
                $data['type'],
                $data['reason'],
                $data['duration'] ?? null,
                $data['startDate'] ?? null,
                $data['endDate'] ?? null
            ]);
            
            // إضافة إشعار
            $stmt = $pdo->prepare("
                INSERT INTO notifications (title, message, type, is_broadcast)
                VALUES (?, ?, 'request', 1)
            ");
            $stmt->execute([
                "طلب {$data['type']} جديد",
                "قدم {$data['username']} طلب {$data['type']}"
            ]);
            
            jsonResponse(['success' => true]);
        }
        break;
    
    // ===== الحصول على الطلبات =====
    case 'getRequests':
        $userId = $_GET['userId'] ?? null;
        $status = $_GET['status'] ?? null;
        
        $sql = "SELECT * FROM requests WHERE 1=1";
        $params = [];
        
        if($userId) {
            $sql .= " AND user_id = ?";
            $params[] = $userId;
        }
        
        if($status) {
            $sql .= " AND status = ?";
            $params[] = $status;
        }
        
        $sql .= " ORDER BY timestamp DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $requests = $stmt->fetchAll();
        
        jsonResponse(['success' => true, 'requests' => $requests]);
        break;
    
    // ===== معالجة طلب =====
    case 'processRequest':
        if($method === 'POST') {
            $data = getRequestData();
            
            $stmt = $pdo->prepare("
                UPDATE requests 
                SET status = ?, reject_reason = ?
                WHERE id = ?
            ");
            
            $stmt->execute([
                $data['status'],
                $data['rejectReason'] ?? null,
                $data['requestId']
            ]);
            
            jsonResponse(['success' => true]);
        }
        break;
    
    // ===== الحصول على الإشعارات =====
    case 'getNotifications':
        $limit = $_GET['limit'] ?? 50;
        
        $stmt = $pdo->prepare("
            SELECT * FROM notifications 
            ORDER BY timestamp DESC 
            LIMIT ?
        ");
        $stmt->execute([$limit]);
        $notifications = $stmt->fetchAll();
        
        jsonResponse(['success' => true, 'notifications' => $notifications]);
        break;
    
    // ===== إضافة إشعار =====
    case 'addNotification':
        if($method === 'POST') {
            $data = getRequestData();
            
            $stmt = $pdo->prepare("
                INSERT INTO notifications (title, message, type, is_broadcast)
                VALUES (?, ?, ?, ?)
            ");
            
            $stmt->execute([
                $data['title'],
                $data['message'],
                $data['type'],
                $data['isBroadcast'] ?? false
            ]);
            
            jsonResponse(['success' => true]);
        }
        break;
    
    // ===== إدارة الاجتماعات =====
    case 'getMeetings':
        $stmt = $pdo->query("
            SELECT * FROM meetings 
            ORDER BY date DESC
        ");
        $meetings = $stmt->fetchAll();
        
        foreach($meetings as &$meeting) {
            $meeting['participants'] = json_decode($meeting['participants'], true);
        }
        
        jsonResponse(['success' => true, 'meetings' => $meetings]);
        break;
    
    case 'createMeeting':
        if($method === 'POST') {
            $data = getRequestData();
            
            $stmt = $pdo->prepare("
                INSERT INTO meetings (url, date, note, created_by)
                VALUES (?, ?, ?, ?)
            ");
            
            $stmt->execute([
                $data['url'],
                $data['date'],
                $data['note'] ?? null,
                $data['createdBy']
            ]);
            
            jsonResponse(['success' => true]);
        }
        break;
    
    // ===== رسائل الشات =====
    case 'getChatMessages':
        $limit = $_GET['limit'] ?? 100;
        
        $stmt = $pdo->prepare("
            SELECT * FROM chat_messages 
            WHERE is_deleted = 0
            ORDER BY timestamp DESC 
            LIMIT ?
        ");
        $stmt->execute([$limit]);
        $messages = $stmt->fetchAll();
        
        // عكس الترتيب ليكون الأقدم أولاً
        $messages = array_reverse($messages);
        
        foreach($messages as &$message) {
            $message['edit_history'] = json_decode($message['edit_history'], true) ?? [];
        }
        
        jsonResponse(['success' => true, 'messages' => $messages]);
        break;
    
    case 'sendChatMessage':
        if($method === 'POST') {
            $data = getRequestData();
            
            $editHistory = json_encode([]);
            
            $stmt = $pdo->prepare("
                INSERT INTO chat_messages (user_id, user_name, user_rank, user_department, text, image, edit_history)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            
            $stmt->execute([
                $data['userId'],
                $data['userName'],
                $data['userRank'] ?? null,
                $data['userDepartment'] ?? null,
                $data['text'] ?? null,
                $data['image'] ?? null,
                $editHistory
            ]);
            
            $messageId = $pdo->lastInsertId();
            
            jsonResponse(['success' => true, 'messageId' => $messageId]);
        }
        break;
    
    // ===== الإحصائيات =====
    case 'getStats':
        $stats = [];
        
        // عدد المستخدمين
        $stmt = $pdo->query("SELECT COUNT(*) FROM users WHERE role != 'admin'");
        $stats['totalUsers'] = $stmt->fetchColumn();
        
        // المستخدمين النشطين
        $stmt = $pdo->query("SELECT COUNT(*) FROM sessions WHERE logout_time IS NULL");
        $stats['activeUsers'] = $stmt->fetchColumn();
        
        // الطلبات المعلقة
        $stmt = $pdo->query("SELECT COUNT(*) FROM requests WHERE status = 'معلق'");
        $stats['pendingRequests'] = $stmt->fetchColumn();
        
        jsonResponse(['success' => true, 'stats' => $stats]);
        break;
    
    // ===== تحديث صلاحيات المستخدم =====
    case 'updatePermissions':
        if($method === 'POST') {
            $data = getRequestData();
            
            $permissions = json_encode($data['permissions']);
            
            $stmt = $pdo->prepare("
                UPDATE users 
                SET permissions = ?, role = ?
                WHERE id = ?
            ");
            
            $stmt->execute([
                $permissions,
                $data['role'],
                $data['userId']
            ]);
            
            jsonResponse(['success' => true]);
        }
        break;
    
    // ===== حذف مستخدم =====
    case 'deleteUser':
        if($method === 'DELETE') {
            $userId = $_GET['userId'] ?? 0;
            
            $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            
            jsonResponse(['success' => true]);
        }
        break;
    
    default:
        jsonResponse(['error' => 'طلب غير صالح'], 400);
}
?>