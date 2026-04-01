// ============================================
// Firebase 集成模块 / Модуль Firebase
// 处理用户认证 + Firestore 数据同步
// ============================================

let db = null;
let auth = null;
let currentUser = null;
let isAdmin = false;

// --- 初始化 Firebase ---
function initFirebase() {
  try {
    // 使用 compat 版本（CDN 方式加载）
    const app = firebase.initializeApp(FIREBASE_CONFIG);
    auth = firebase.auth();
    db = firebase.firestore();
    
    // 登录状态监听
    auth.onAuthStateChanged((user) => {
      currentUser = user;
      if (user) {
        isAdmin = ADMIN_EMAILS.includes(user.email);
        onUserLoggedIn(user);
      } else {
        onUserLoggedOut();
      }
    });
    
    console.log('Firebase 初始化成功');
  } catch (err) {
    console.error('Firebase 初始化失败:', err);
    showToast('云服务连接失败，使用离线模式', 'error');
  }
}

// --- 用户登录 ---
async function loginUser(email, password) {
  try {
    const cred = await auth.signInWithEmailAndPassword(email, password);
    showToast('登录成功！Добро пожаловать!', 'success');
    return cred.user;
  } catch (err) {
    let msg = '登录失败';
    if (err.code === 'auth/user-not-found') msg = '用户不存在';
    else if (err.code === 'auth/wrong-password') msg = '密码错误';
    else if (err.code === 'auth/invalid-email') msg = '邮箱格式不正确';
    showToast(msg, 'error');
    return null;
  }
}

// --- 用户注册 ---
async function registerUser(email, password, displayName) {
  try {
    const cred = await auth.createUserWithEmailAndPassword(email, password);
    await cred.user.updateProfile({ displayName: displayName });
    // 写入用户基础信息到 Firestore
    await db.collection('users').doc(cred.user.uid).set({
      email: email,
      displayName: displayName,
      role: 'student',
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      lastLogin: firebase.firestore.FieldValue.serverTimestamp()
    });
    showToast('注册成功！', 'success');
    return cred.user;
  } catch (err) {
    let msg = '注册失败';
    if (err.code === 'auth/email-already-in-use') msg = '该邮箱已注册';
    else if (err.code === 'auth/weak-password') msg = '密码至少6位';
    showToast(msg, 'error');
    return null;
  }
}

// --- 退出登录 ---
async function logoutUser() {
  await auth.signOut();
  showToast('已退出登录', 'info');
}

// --- 登录后回调 ---
function onUserLoggedIn(user) {
  // 隐藏登录页，显示主界面
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('app-container').style.display = 'flex';
  // 更新用户显示
  const nameEl = document.getElementById('user-display-name');
  if (nameEl) nameEl.textContent = user.displayName || user.email.split('@')[0];
  const roleEl = document.getElementById('user-role');
  if (roleEl) roleEl.textContent = isAdmin ? '👨‍🏫 管理员' : '🧑‍🎓 学生';
  // 显示管理员入口
  const adminNav = document.getElementById('nav-admin');
  if (adminNav) adminNav.style.display = isAdmin ? 'flex' : 'none';
  // 更新登录时间
  if (db && user) {
    db.collection('users').doc(user.uid).set({
      lastLogin: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true }).catch(() => {});
  }
  // 从云端加载数据
  loadCloudData();
  // 初始化应用
  navigateTo('dashboard');
  updateSidebarProgress();
}

// --- 登出后回调 ---
function onUserLoggedOut() {
  currentUser = null;
  isAdmin = false;
  document.getElementById('login-page').style.display = 'flex';
  document.getElementById('app-container').style.display = 'none';
}

// ==========================================
// Firestore 数据同步
// ==========================================

// 同步本地数据到云端
async function syncToCloud() {
  if (!db || !currentUser) return;
  try {
    const data = {
      stats: Store.getStats(),
      checkins: Store.getCheckins(),
      mistakesCount: Store.getMistakes().length,
      mistakesMastered: Store.getMistakes().filter(m => m.mastered).length,
      starredVocabCount: Store.getStarredVocab().length,
      todayTasksDone: Store.getTodayTasks().length,
      todayDate: todayStr(),
      lastSync: firebase.firestore.FieldValue.serverTimestamp()
    };
    await db.collection('progress').doc(currentUser.uid).set(data, { merge: true });
  } catch (err) {
    console.error('同步失败:', err);
  }
}

// 从云端加载数据（仅首次登录时拉取）
async function loadCloudData() {
  if (!db || !currentUser) return;
  try {
    const doc = await db.collection('progress').doc(currentUser.uid).get();
    if (doc.exists) {
      const data = doc.data();
      // 如果云端有数据且本地为空，则用云端数据
      const localStats = Store.getStats();
      if (localStats.total === 0 && data.stats && data.stats.total > 0) {
        Store.set('stats', data.stats);
        if (data.checkins) Store.set('checkins', data.checkins);
        showToast('已从云端恢复学习进度', 'success');
      }
    }
  } catch (err) {
    console.error('加载云端数据失败:', err);
  }
}

// 定期同步（每次答题后 + 每30秒）
function startAutoSync() {
  setInterval(syncToCloud, 30000);
}

// ==========================================
// 管理员面板 / Панель администратора
// ==========================================
async function renderAdminPanel() {
  const container = document.getElementById('admin-content');
  if (!container || !isAdmin || !db) return;

  container.innerHTML = '<div style="text-align:center;padding:40px"><div class="loading-spinner"></div><p>加载学生数据...</p></div>';

  try {
    // 获取所有用户
    const usersSnap = await db.collection('users').get();
    const progressSnap = await db.collection('progress').get();

    const progressMap = {};
    progressSnap.forEach(doc => { progressMap[doc.id] = doc.data(); });

    let html = `
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-icon">👥</div><div class="stat-value">${usersSnap.size}</div><div class="stat-label">注册学生数</div></div>
        <div class="stat-card"><div class="stat-icon">📅</div><div class="stat-value">${daysUntilExam()}</div><div class="stat-label">距考试天数</div></div>
      </div>
      <div class="card" style="margin-top:20px">
        <div class="card-header"><div class="card-title">📋 学生学习进度总览</div></div>
        <table class="grammar-table" style="margin-top:12px">
          <thead><tr>
            <th>学生</th><th>邮箱</th><th>做题数</th><th>正确率</th><th>错题/已掌握</th><th>今日完成</th><th>最后活跃</th>
          </tr></thead><tbody>
    `;

    usersSnap.forEach(doc => {
      const user = doc.data();
      const progress = progressMap[doc.id] || {};
      const stats = progress.stats || { total: 0, correct: 0 };
      const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
      const lastSync = progress.lastSync ? progress.lastSync.toDate().toLocaleString('zh-CN') : '—';
      const todayDone = progress.todayDate === todayStr() ? progress.todayTasksDone || 0 : 0;

      html += `<tr>
        <td><strong>${user.displayName || '未命名'}</strong></td>
        <td style="font-size:12px">${user.email || '—'}</td>
        <td>${stats.total}</td>
        <td><span style="color:${accuracy >= 70 ? 'var(--accent-green)' : accuracy >= 50 ? 'var(--accent-yellow)' : 'var(--accent-red)'}">${accuracy}%</span></td>
        <td>${progress.mistakesCount || 0} / ${progress.mistakesMastered || 0}</td>
        <td>${todayDone} 项</td>
        <td style="font-size:12px">${lastSync}</td>
      </tr>`;
    });

    html += '</tbody></table></div>';

    // 添加各模块详细对比
    html += `
      <div class="card" style="margin-top:20px">
        <div class="card-header"><div class="card-title">📊 各模块掌握率对比</div></div>
        <div id="admin-detail-stats"></div>
      </div>
    `;

    container.innerHTML = html;

    // 渲染详细对比
    const detailContainer = document.getElementById('admin-detail-stats');
    if (detailContainer) {
      const categories = { declension_choice: '变格', aspect_choice: '动词体', fill_blank: '填空', translation: '翻译', motion_choice: '运动动词', general_grammar: '综合语法' };
      let detailHtml = '<table class="grammar-table"><thead><tr><th>学生</th>';
      for (const name of Object.values(categories)) detailHtml += `<th>${name}</th>`;
      detailHtml += '</tr></thead><tbody>';

      usersSnap.forEach(doc => {
        const user = doc.data();
        const progress = progressMap[doc.id] || {};
        const stats = progress.stats || {};
        detailHtml += `<tr><td>${user.displayName || user.email}</td>`;
        for (const key of Object.keys(categories)) {
          const cat = (stats.byCategory || {})[key];
          const pct = cat ? Math.round((cat.correct / cat.total) * 100) : 0;
          const count = cat ? cat.total : 0;
          detailHtml += `<td><span style="color:${pct >= 70 ? 'var(--accent-green)' : 'var(--text-muted)'}">${pct}%</span> <span style="font-size:11px">(${count})</span></td>`;
        }
        detailHtml += '</tr>';
      });
      detailHtml += '</tbody></table>';
      detailContainer.innerHTML = detailHtml;
    }

  } catch (err) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">❌</div><div class="empty-text">加载失败: ${err.message}</div></div>`;
  }
}
