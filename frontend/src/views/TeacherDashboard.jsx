import { useEffect, useState } from 'react';

function TeacherDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('guide');
  const [knowledgePoint, setKnowledgePoint] = useState('');
  const [guideResult, setGuideResult] = useState('💡 等待输入知识点，AI将为您提供如何讲解该知识点的教学建议。');
  const [userInfo, setUserInfo] = useState(user);
  const [editingInfo, setEditingInfo] = useState(false);
  const [showCreateClassModal, setShowCreateClassModal] = useState(false);
  const [showKnowledgeGraph, setShowKnowledgeGraph] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [showClassStudentsModal, setShowClassStudentsModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [classList, setClassList] = useState([]);
  const [studentsByClass, setStudentsByClass] = useState({});
  const [homeworkList, setHomeworkList] = useState([]);
  const [studentRequests, setStudentRequests] = useState([]);

  const [newClass, setNewClass] = useState({ name: '', subject: '' });
  const [editForm, setEditForm] = useState({
    real_name: userInfo.real_name || '',
    subject: userInfo.subject || '',
    classes: []
  });

  const [importStudentData, setImportStudentData] = useState({
    excelFile: null
  });
  const [showImportModal, setShowImportModal] = useState(false);

  // API 基础 URL
  const API_BASE = 'http://127.0.0.1:8866';

  useEffect(() => {
    loadUserInfo();
    loadClassesFromAPI();
    loadHomeworkFromStorage();
    loadRequestsFromStorage();
  }, []);

  const loadUserInfo = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE}/api/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result && result.id) {
        setUserInfo(result);
        setEditForm({
          real_name: result.real_name || '',
          subject: result.subject || '',
          classes: result.classes || []
        });
      }
    } catch (error) {
      console.error('加载用户信息失败:', error);
    }
  };

  // ========== 单独加载某个班级的学生（添加时间戳防止缓存）==========
  const loadStudentsForClass = async (classId) => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE}/api/teacher/class/students/${classId}?_t=${Date.now()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();

      console.log(`班级 ${classId} 学生列表 API 返回:`, result);

      const studentList = result.success && result.students ? result.students.map(s => ({
        id: s.id,
        name: s.name,
        student_id: s.student_id,
        joined_at: s.joined_at
      })) : [];

      return studentList;
    } catch (err) {
      console.error(`加载班级 ${classId} 学生失败:`, err);
      return [];
    }
  };

  // ========== 从后端 API 加载班级列表 ==========
  const loadClassesFromAPI = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE}/api/teacher/class/my-classes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      console.log('班级列表 API 返回:', result);

      if (result.success && result.classes) {
        const classes = result.classes.map(cls => ({
          id: cls.id,
          name: cls.name,
          subject: cls.subject,
          class_code: cls.class_code,
          studentCount: cls.student_count || 0,
          createdAt: cls.created_at
        }));
        setClassList(classes);

        // 加载每个班级的学生列表
        const students = {};
        for (const cls of classes) {
          students[cls.id] = await loadStudentsForClass(cls.id);
        }
        setStudentsByClass(students);
      } else {
        console.error('加载班级列表失败:', result);
      }
    } catch (error) {
      console.error('加载班级列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 刷新所有数据
  const refreshAllData = async () => {
    console.log('刷新所有数据...');
    await loadClassesFromAPI();
    setRefreshKey(prev => prev + 1);
  };

  const loadHomeworkFromStorage = () => {
    const saved = localStorage.getItem('teacher_homework');
    if (saved) {
      setHomeworkList(JSON.parse(saved));
    }
  };

  const saveHomeworkToStorage = (homework) => {
    localStorage.setItem('teacher_homework', JSON.stringify(homework));
    setHomeworkList(homework);
  };

  const loadRequestsFromStorage = () => {
    const saved = localStorage.getItem('student_requests');
    if (saved) {
      setStudentRequests(JSON.parse(saved));
    }
  };

  const saveRequestsToStorage = (requests) => {
    localStorage.setItem('student_requests', JSON.stringify(requests));
    setStudentRequests(requests);
  };

  const handleUpdateInfo = async () => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/api/teacher/info`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        real_name: editForm.real_name,
        subject: editForm.subject,
        classes: editForm.classes
      })
    });
    const result = await response.json();
    if (result.success) {
      alert('信息更新成功');
      setUserInfo({ ...userInfo, ...editForm });
      setEditingInfo(false);
    } else {
      alert('更新失败');
    }
  };

  const handleChangePassword = async () => {
    setPasswordError('');

    if (!passwordForm.old_password) {
      setPasswordError('请输入当前密码');
      return;
    }
    if (!passwordForm.new_password) {
      setPasswordError('请输入新密码');
      return;
    }
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordError('两次输入的新密码不一致');
      return;
    }
    if (passwordForm.new_password.length < 6) {
      setPasswordError('新密码长度不能少于6位');
      return;
    }

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE}/api/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          old_password: passwordForm.old_password,
          new_password: passwordForm.new_password
        })
      });
      const result = await response.json();
      if (result.success) {
        alert('密码修改成功，请重新登录');
        setShowChangePasswordModal(false);
        setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
        onLogout();
      } else {
        setPasswordError(result.detail || '密码修改失败');
      }
    } catch (error) {
      setPasswordError('网络错误，请稍后重试');
    }
  };

  // 删除账号函数
  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      '⚠️ 警告：删除账号将永久删除您的所有数据（包括个人信息、班级、学生名单、作业等），此操作不可恢复！\n\n确定要删除账号吗？'
    );

    if (!confirmed) return;

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE}/api/delete-account`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (result.success) {
        alert('账号已永久删除，感谢您的使用！');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('teacher_classes');
        localStorage.removeItem('teacher_homework');
        localStorage.removeItem('student_requests');
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
          if (key.startsWith('class_students_')) {
            localStorage.removeItem(key);
          }
        });
        onLogout();
      } else {
        alert(result.detail || '删除账号失败，请稍后重试');
      }
    } catch (error) {
      console.error('删除账号失败:', error);
      alert('网络错误，请稍后重试');
    }
  };

  // ========== 创建班级 ==========
  const handleCreateClass = async () => {
    if (!newClass.name || !newClass.subject) {
      alert('请填写班级名称和学科');
      return;
    }

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE}/api/teacher/class/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newClass.name,
          subject: newClass.subject
        })
      });

      const result = await response.json();

      if (result.success) {
        alert(`班级 "${newClass.name}" 创建成功！班级码: ${result.class_code}`);
        await refreshAllData();
        setShowCreateClassModal(false);
        setNewClass({ name: '', subject: '' });
      } else {
        alert(result.detail || '创建班级失败');
      }
    } catch (error) {
      console.error('创建班级失败:', error);
      alert('网络错误，请稍后重试');
    }
  };

  // ========== 删除班级 ==========
  const handleDeleteClass = async (classId) => {
    if (window.confirm('确定要删除这个班级吗？相关的学生信息也会被删除。')) {
      const token = localStorage.getItem('token');
      try {
        const response = await fetch(`${API_BASE}/api/teacher/class/class/${classId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await response.json();

        if (result.success) {
          alert('班级已删除');
          await refreshAllData();
        } else {
          alert(result.detail || '删除失败');
        }
      } catch (error) {
        console.error('删除班级失败:', error);
        alert('网络错误，请稍后重试');
      }
    }
  };

  // ========== Excel导入学生 ==========
  const handleImportStudentsFromExcel = async () => {
    if (!importStudentData.excelFile) {
      alert('请先选择Excel文件');
      return;
    }

    if (!selectedClass) {
      alert('请先选择班级');
      return;
    }

    setLoading(true);
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', importStudentData.excelFile);

    try {
      const response = await fetch(`${API_BASE}/api/teacher/class/import-students-excel/${selectedClass.id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      // 检查HTTP状态码
      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP错误:', response.status, errorText);
        alert(`请求失败 (${response.status}): ${response.statusText}`);
        return;
      }

      const result = await response.json();
      console.log('导入结果:', result);

      if (result.success) {
        const addedCount = result.added_count || 0;
        const errors = result.errors || [];

        if (addedCount > 0) {
          alert(`✅ 成功导入 ${addedCount} 名学生到班级 "${result.class_name}"！`);
        }

        if (errors.length > 0) {
          console.error('导入错误:', errors);
          alert(`⚠️ 部分导入失败：\n${errors.slice(0, 5).join('\n')}${errors.length > 5 ? `\n...共${errors.length}条错误` : ''}`);
        }

        // 刷新学生列表
        const updatedStudents = await loadStudentsForClass(selectedClass.id);
        setStudentsByClass(prev => ({
          ...prev,
          [selectedClass.id]: updatedStudents
        }));

        // 刷新班级列表（更新学生数量）
        await loadClassesFromAPI();

        // 关闭模态框
        setShowImportModal(false);
        setImportStudentData({ excelFile: null });
      } else {
        alert(result.detail || '导入失败，请检查文件格式');
      }
    } catch (error) {
      console.error('导入失败:', error);
      alert('导入失败：' + (error.message || '网络错误'));
    } finally {
      setLoading(false);
    }
  };

  // ========== 下载模板 ==========
  const handleDownloadTemplate = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/teacher/class/download-student-template`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'student_import_template.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('下载模板失败:', error);
      alert('下载模板失败，请稍后重试');
    }
  };

  // ========== 移除学生 ==========
  const handleDeleteStudent = async (classId, studentId) => {
    if (window.confirm('确定要移除这名学生吗？')) {
      const token = localStorage.getItem('token');
      try {
        const response = await fetch(`${API_BASE}/api/teacher/class/student/${classId}/${studentId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await response.json();

        if (result.success) {
          alert('学生已移除');

          // 重新加载该班级的学生列表
          const updatedStudents = await loadStudentsForClass(classId);
          setStudentsByClass(prev => ({
            ...prev,
            [classId]: updatedStudents
          }));

          await loadClassesFromAPI();
        } else {
          alert(result.detail || '移除失败');
        }
      } catch (error) {
        console.error('移除学生失败:', error);
        alert('网络错误，请稍后重试');
      }
    }
  };

  // 双击班级打开学生管理模态框
  const handleDoubleClickClass = async (classItem) => {
    setSelectedClass(classItem);
    setShowClassStudentsModal(true);
    // 打开时重新加载最新数据
    const updatedStudents = await loadStudentsForClass(classItem.id);
    setStudentsByClass(prev => ({
      ...prev,
      [classItem.id]: updatedStudents
    }));
  };

  const handleAddHomework = () => {
    const title = prompt('请输入作业标题：');
    if (!title) return;
    const description = prompt('请输入作业描述：');
    const newHomework = {
      id: Date.now(),
      title: title,
      description: description || '',
      createTime: new Date().toLocaleString(),
      submissions: []
    };
    const updatedHomework = [...homeworkList, newHomework];
    saveHomeworkToStorage(updatedHomework);
    alert('作业已发布');
  };

  const handleGradeHomework = (homeworkId, studentName) => {
    const grade = prompt(`给 ${studentName} 的作业评分（0-100）：`);
    if (grade && !isNaN(grade) && grade >= 0 && grade <= 100) {
      const updatedHomework = homeworkList.map(hw => {
        if (hw.id === homeworkId) {
          const existingSub = hw.submissions.find(s => s.student_name === studentName);
          if (existingSub) {
            existingSub.grade = grade;
            existingSub.graded_at = new Date().toLocaleString();
          } else {
            hw.submissions.push({
              student_name: studentName,
              grade: grade,
              submitted_at: new Date().toLocaleString(),
              graded_at: new Date().toLocaleString()
            });
          }
        }
        return hw;
      });
      saveHomeworkToStorage(updatedHomework);
      alert(`已为 ${studentName} 评分：${grade}分`);
    } else if (grade) {
      alert('请输入0-100之间的数字');
    }
  };

  const handleApproveStudent = (requestId) => {
    const request = studentRequests.find(r => r.id === requestId);
    if (request) {
      alert(`已批准 ${request.name} 加入班级`);
      const updatedRequests = studentRequests.filter(r => r.id !== requestId);
      saveRequestsToStorage(updatedRequests);
    }
  };

  const generateGuide = () => {
    if (!knowledgePoint.trim()) {
      setGuideResult('⚠️ 请输入知识点，例如"牛顿第一定律"');
      return;
    }
    setGuideResult(`✨ 针对“${knowledgePoint}”的教学指导建议：\n\n1️⃣ 引入生活场景激发兴趣\n2️⃣ 构建概念阶梯，使用类比法\n3️⃣ 设计探究活动，小组讨论\n4️⃣ 差异化作业布置\n\n🎯 AI推荐：可使用互动白板演示，设计形成性评价。`);
  };

  const subjectOptions = ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治'];

  const knowledgeData = {
    physics: {
      name: '物理知识图谱',
      nodes: [
        { name: '力学', children: ['牛顿定律', '动量守恒', '能量守恒', '万有引力'] },
        { name: '电磁学', children: ['静电场', '恒定电流', '磁场', '电磁感应'] },
        { name: '热学', children: ['分子动理论', '热力学定律', '物态变化'] },
        { name: '光学', children: ['几何光学', '波动光学', '光的干涉衍射'] },
        { name: '近代物理', children: ['相对论', '量子力学', '原子物理'] }
      ]
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      {/* 左侧边栏 */}
      <div style={sidebarStyle}>
        <div style={sidebarHeaderStyle}>
          <h3>📖 教学中枢</h3>
          <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>{userInfo.real_name || user.username} (教师)</div>
        </div>
        <div style={navListStyle}>
          <div onClick={() => setShowKnowledgeGraph(true)} style={knowledgeGraphBtnStyle}>
            <span>🗺️</span> 知识图谱
          </div>
          <div onClick={() => setActiveTab('import')} style={{ ...navItemStyle, ...(activeTab === 'import' && activeNavStyle) }}>
            <span>📚</span> 导入书本生成图谱
          </div>
          <div onClick={() => setActiveTab('guide')} style={{ ...navItemStyle, ...(activeTab === 'guide' && activeNavStyle) }}>
            <span>🎓</span> 教学指导（对话）
          </div>
          <div onClick={() => setActiveTab('chat')} style={{ ...navItemStyle, ...(activeTab === 'chat' && activeNavStyle) }}>
            <span>💬</span> 历史对话
          </div>
          <div onClick={() => setActiveTab('model')} style={{ ...navItemStyle, ...(activeTab === 'model' && activeNavStyle) }}>
            <span>🧠</span> 模型显示
          </div>
          <div onClick={() => setActiveTab('chatInfo')} style={{ ...navItemStyle, ...(activeTab === 'chatInfo' && activeNavStyle) }}>
            <span>💭</span> 聊天信息
          </div>
          <div onClick={() => setActiveTab('classManage')} style={{ ...navItemStyle, ...(activeTab === 'classManage' && activeNavStyle) }}>
            <span>🏫</span> 班级管理
          </div>
          <div onClick={() => setActiveTab('modify')} style={{ ...navItemStyle, ...(activeTab === 'modify' && activeNavStyle) }}>
            <span>✏️</span> 作业管理
          </div>
          <div onClick={() => setActiveTab('info')} style={{ ...navItemStyle, ...(activeTab === 'info' && activeNavStyle) }}>
            <span>ℹ️</span> 个人信息
          </div>
        </div>

        <div style={teacherInfoCardStyle}>
          <div style={teacherInfoCardTitle}>👩‍🏫 我的信息</div>
          <div style={teacherInfoCardItem}>
            <span style={teacherInfoLabel}>姓名：</span>
            <span style={teacherInfoValue}>{userInfo.real_name || user.username}</span>
          </div>
          <div style={teacherInfoCardItem}>
            <span style={teacherInfoLabel}>学科：</span>
            <span style={teacherInfoValue}>{userInfo.subject || '未设置'}</span>
          </div>
          <div style={teacherInfoCardItem}>
            <span style={teacherInfoLabel}>所带班级：</span>
            <span style={teacherInfoValue}>
              {editForm.classes && editForm.classes.length > 0 ? editForm.classes.join('、') : '未设置'}
            </span>
          </div>
        </div>

        <div style={logoutContainerStyle}>
          <button onClick={onLogout} style={logoutBtnStyle}>退出登录</button>
        </div>
      </div>

      {/* 右侧主内容 */}
      <div style={mainStyle}>
        <div style={headerBannerStyle}>
          🧠 智智智能体平台
        </div>

        {showKnowledgeGraph && (
          <div style={modalOverlay}>
            <div style={knowledgeGraphModalContent}>
              <div style={knowledgeGraphModalHeader}>
                <h3>🗺️ 物理学科知识图谱</h3>
                <button style={closeModalBtn} onClick={() => setShowKnowledgeGraph(false)}>✕</button>
              </div>
              <div style={knowledgeGraphContainer}>
                {knowledgeData.physics.nodes.map((category, idx) => (
                  <div key={idx} style={knowledgeCategoryStyle}>
                    <div style={knowledgeCategoryTitle}>📌 {category.name}</div>
                    <div style={knowledgeChildrenContainer}>
                      {category.children.map((child, childIdx) => (
                        <div key={childIdx} style={knowledgeNodeStyle}>
                          {child}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div style={knowledgeGraphFooter}>
                <p>💡 知识图谱基于学科核心概念构建，点击节点可查看更多教学资源</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'guide' && (
          <div style={guideContainerStyle}>
            <div style={guideHeaderStyle}>
              <span>✨ 教学指导 · 输入知识点生成讲解策略</span>
            </div>
            <div style={guideInputGroupStyle}>
              <input
                type="text"
                value={knowledgePoint}
                onChange={(e) => setKnowledgePoint(e.target.value)}
                placeholder="例如：欧姆定律 / 二次函数 / 牛顿第一定律"
                style={guideInputStyle}
              />
              <button onClick={generateGuide} style={generateBtnStyle}>生成讲解方案</button>
            </div>
            <div style={guideResultStyle}>
              {guideResult}
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div style={chatContainerStyle}>
            <div style={{ padding: '20px' }}>
              <h3>📋 历史对话记录</h3>
              {studentRequests.length === 0 && classList.length === 0 ? (
                <p style={{ color: '#999', textAlign: 'center', padding: '40px' }}>暂无历史对话记录</p>
              ) : (
                <>
                  <div style={historyItemStyle}>🎓 与李明同学讨论"浮力" (2025-04-10)</div>
                  <div style={historyItemStyle}>📖 班级集体答疑"电路分析" (2025-04-09)</div>
                  <div style={historyItemStyle}>📌 针对"牛顿定律"的指导记录 (2025-04-08)</div>
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'model' && (
          <div style={chatContainerStyle}>
            <div style={{ padding: '32px', textAlign: 'center' }}>
              <h3>🤖 教学大模型核心</h3>
              <p>RAG+知识图谱双驱动，支持课程设计建议，错题归因分析</p>
              <pre style={preStyle}>版本: 智教引擎v2.4  参数量: 70B</pre>
              <div style={{ background: '#eef2fa', borderRadius: '20px', padding: '20px', marginTop: '20px' }}>
                📊 教学分析能力：<br />
                - 个性化教案生成<br />
                - 学生学情分析<br />
                - 智能题库推荐<br />
                - 课堂互动设计
              </div>
            </div>
          </div>
        )}

        {activeTab === 'import' && (
          <div style={chatContainerStyle}>
            <div style={{ padding: '28px' }}>
              <h3>📘 导入书本生成知识图谱</h3>
              <input type="file" accept=".pdf,.txt" style={{ margin: '16px 0' }} />
              <button style={submitBtnStyle}>上传并生成图谱</button>
              <div style={{ marginTop: '16px', color: '#2c7da0' }}>支持格式: PDF, TXT, EPUB</div>
              <div style={{ marginTop: '20px', padding: '16px', background: '#f7f9fc', borderRadius: '12px' }}>
                <strong>最近生成的知识图谱：</strong>
                <ul style={{ marginTop: '8px', marginLeft: '20px' }}>
                  <li>力学知识图谱 (节点45个)</li>
                  <li>电磁学知识图谱 (节点38个)</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chatInfo' && (
          <div style={chatContainerStyle}>
            <div style={{ padding: '28px' }}>
              <h3>💬 聊天信息统计</h3>
              <p><strong>总对话数:</strong> {Math.floor(Math.random() * 100) + 20}</p>
              <p><strong>本周新增对话:</strong> {Math.floor(Math.random() * 20) + 1}</p>
              <p><strong>活跃学生:</strong> {classList.reduce((sum, cls) => sum + (cls.studentCount || 0), 0)}人</p>
              <button style={actionBtnStyle}>导出聊天记录</button>
            </div>
          </div>
        )}

        {activeTab === 'classManage' && (
          <div style={chatContainerStyle}>
            <div style={{ padding: '28px' }}>
              <h3>🏫 班级管理</h3>
              <div style={{ marginBottom: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h4>我的班级</h4>
                  <button style={createBtnStyle} onClick={() => setShowCreateClassModal(true)}>+ 创建班级</button>
                </div>
                {loading ? (
                  <p style={{ textAlign: 'center', padding: '40px' }}>加载中...</p>
                ) : classList.length === 0 ? (
                  <p style={{ color: '#999', textAlign: 'center', padding: '40px' }}>暂无班级，点击"创建班级"开始</p>
                ) : (
                  classList.map(cls => (
                    <div
                      key={cls.id}
                      style={classItemStyle}
                      onDoubleClick={() => handleDoubleClickClass(cls)}
                    >
                      <div>
                        <strong>{cls.name}</strong>
                        <span style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>{cls.subject}</span>
                        <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>班级码: {cls.class_code}</div>
                        <div style={{ fontSize: '11px', color: '#999' }}>双击查看/管理学生</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '12px', color: '#2c7da0' }}>学生人数: {studentsByClass[cls.id]?.length || 0}</span>
                        <button
                          style={deleteClassBtnStyle}
                          onClick={(e) => { e.stopPropagation(); handleDeleteClass(cls.id); }}
                        >删除</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div>
                <h4>📋 学生加入申请</h4>
                {studentRequests.length === 0 ? (
                  <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>暂无待处理的加入申请</p>
                ) : (
                  studentRequests.filter(req => req.status === 'pending').map(req => (
                    <div key={req.id} style={requestItemStyle}>
                      <div>
                        <strong>{req.name}</strong>
                        <span style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>学号: {req.student_id}</span>
                        <span style={{ marginLeft: '10px', fontSize: '12px', color: '#2c7da0' }}>申请班级: {req.class}</span>
                      </div>
                      <button style={approveBtnStyle} onClick={() => handleApproveStudent(req.id)}>批准加入</button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'modify' && (
          <div style={chatContainerStyle}>
            <div style={{ padding: '28px' }}>
              <h3>✏️ 作业管理</h3>
              <div style={{ marginBottom: '20px' }}>
                <button style={createBtnStyle} onClick={handleAddHomework}>+ 布置新作业</button>
              </div>
              {homeworkList.length === 0 ? (
                <p style={{ color: '#999', textAlign: 'center', padding: '40px' }}>暂无作业，点击"布置新作业"开始</p>
              ) : (
                homeworkList.map(hw => (
                  <div key={hw.id} style={homeworkItemStyle}>
                    <div style={{ flex: 1 }}>
                      <strong>{hw.title}</strong>
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>{hw.description}</div>
                      <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>发布时间: {hw.createTime}</div>
                      {hw.submissions.length > 0 && (
                        <div style={{ marginTop: '8px' }}>
                          <div style={{ fontSize: '12px', fontWeight: '500', color: '#2c7da0' }}>已提交作业:</div>
                          {hw.submissions.map((sub, idx) => (
                            <div key={idx} style={{ fontSize: '12px', marginLeft: '12px' }}>
                              {sub.student_name}: {sub.grade ? `${sub.grade}分` : '待批改'}
                              {!sub.grade && (
                                <button
                                  style={gradeSmallBtnStyle}
                                  onClick={() => handleGradeHomework(hw.id, sub.student_name)}
                                >批改</button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <button style={gradeBtnStyle} onClick={() => {
                      const studentName = prompt('请输入要批改的学生姓名：');
                      if (studentName) handleGradeHomework(hw.id, studentName);
                    }}>批改作业</button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'info' && (
          <div style={chatContainerStyle}>
            <div style={{ padding: '28px' }}>
              <h3>👩‍🏫 个人信息</h3>
              {!editingInfo ? (
                <>
                  <p><strong>用户名：</strong> {user.username}</p>
                  <p><strong>真实姓名：</strong> {userInfo.real_name || '未设置'}</p>
                  <p><strong>学科：</strong> {userInfo.subject || '未设置'}</p>
                  <p><strong>所带班级：</strong> {editForm.classes && editForm.classes.length > 0 ? editForm.classes.join('、') : '未设置'}</p>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '20px', flexWrap: 'wrap' }}>
                    <button style={actionBtnStyle} onClick={() => setEditingInfo(true)}>编辑信息</button>
                    <button style={{ ...actionBtnStyle, background: '#f0ad4e' }} onClick={() => setShowChangePasswordModal(true)}>
                      修改密码
                    </button>
                    <button style={{ ...actionBtnStyle, background: '#d9534f' }} onClick={handleDeleteAccount}>
                      注销账号
                    </button>
                  </div>
                </>
              ) : (
                <div>
                  <p><strong>用户名：</strong> {user.username} <span style={{ fontSize: '12px', color: '#999' }}>（不可修改）</span></p>
                  <input
                    type="text"
                    placeholder="真实姓名"
                    value={editForm.real_name}
                    onChange={(e) => setEditForm({ ...editForm, real_name: e.target.value })}
                    style={inputStyle}
                  />
                  <select
                    value={editForm.subject}
                    onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                    style={inputStyle}
                  >
                    <option value="">请选择学科</option>
                    {subjectOptions.map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                  <div style={classesInputContainer}>
                    <label style={classesLabel}>所带班级（可添加多个）</label>
                    <div style={classesTagContainer}>
                      {editForm.classes && editForm.classes.map((cls, idx) => (
                        <span key={idx} style={classTag}>
                          {cls}
                          <button
                            style={removeClassBtn}
                            onClick={() => {
                              const newClasses = editForm.classes.filter((_, i) => i !== idx);
                              setEditForm({ ...editForm, classes: newClasses });
                            }}
                          >×</button>
                        </span>
                      ))}
                    </div>
                    <div style={addClassContainer}>
                      <input
                        type="text"
                        placeholder="输入班级名称"
                        id="newClassName"
                        style={addClassInput}
                      />
                      <button
                        style={addClassBtn}
                        onClick={() => {
                          const input = document.getElementById('newClassName');
                          const newClass = input.value.trim();
                          if (newClass && !editForm.classes.includes(newClass)) {
                            setEditForm({ ...editForm, classes: [...editForm.classes, newClass] });
                            input.value = '';
                          } else if (newClass && editForm.classes.includes(newClass)) {
                            alert('班级已存在');
                          }
                        }}
                      >添加</button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                    <button style={submitBtnStyle} onClick={handleUpdateInfo}>保存</button>
                    <button style={{ ...submitBtnStyle, background: '#999' }} onClick={() => {
                      setEditingInfo(false);
                      setEditForm({
                        real_name: userInfo.real_name || '',
                        subject: userInfo.subject || '',
                        classes: userInfo.classes || []
                      });
                    }}>取消</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 学生管理模态框 */}
      {showClassStudentsModal && selectedClass && (
        <div style={modalOverlay}>
          <div style={studentModalContent}>
            <div style={knowledgeGraphModalHeader}>
              <h3>📚 {selectedClass.name} - 学生管理</h3>
              <button style={closeModalBtn} onClick={() => setShowClassStudentsModal(false)}>✕</button>
            </div>
            <div style={studentModalBody}>
              <div style={importSection}>
                <button style={createBtnStyle} onClick={() => {
                  setSelectedClass(selectedClass);
                  setShowImportModal(true);
                }}>📊 Excel导入学生</button>
              </div>
              <div style={studentListContainer}>
                <h4>学生列表 ({studentsByClass[selectedClass.id]?.length || 0}人)</h4>
                {!studentsByClass[selectedClass.id] || studentsByClass[selectedClass.id].length === 0 ? (
                  <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>暂无学生，点击"Excel导入学生"批量添加</p>
                ) : (
                  <table style={studentTable}>
                    <thead>
                      <tr>
                        <th>序号</th>
                        <th>姓名</th>
                        <th>学号</th>
                        <th>加入时间</th>
                        <th>操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentsByClass[selectedClass.id].map((student, idx) => (
                        <tr key={student.id}>
                          <td>{idx + 1}</td>
                          <td>{student.name}</td>
                          <td>{student.student_id}</td>
                          <td>{student.joined_at || '-'}</td>
                          <td>
                            <button
                              style={deleteStudentBtnStyle}
                              onClick={() => handleDeleteStudent(selectedClass.id, student.id)}
                            >移除</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 导入学生模态框 - Excel批量导入版本 */}
      {showImportModal && (
        <div style={modalOverlay}>
          <div style={{ ...modalContent, width: '550px' }}>
            <div style={knowledgeGraphModalHeader}>
              <h3>📊 Excel批量导入学生</h3>
              <button style={closeModalBtn} onClick={() => {
                setShowImportModal(false);
                setImportStudentData({ excelFile: null });
                setSelectedClass(null);
              }}>✕</button>
            </div>

            <div style={{ padding: '10px 0' }}>
              {/* 显示当前班级信息 */}
              <div style={{
                background: '#e7f0f9',
                padding: '12px',
                borderRadius: '12px',
                marginBottom: '20px'
              }}>
                <strong>📚 当前班级：</strong> {selectedClass ? selectedClass.name : '请选择班级'}
                {selectedClass && (
                  <span style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>
                    (班级码：{selectedClass.class_code})
                  </span>
                )}
              </div>

              {/* Excel导入区域 */}
              <div style={{
                border: '2px dashed #ccc',
                borderRadius: '16px',
                padding: '20px',
                textAlign: 'center',
                marginBottom: '20px'
              }}>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  id="excelFileInput"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setImportStudentData({ excelFile: e.target.files[0] });
                    }
                  }}
                />
                <button
                  style={createBtnStyle}
                  onClick={() => document.getElementById('excelFileInput').click()}
                >
                  📁 选择Excel文件
                </button>
                {importStudentData.excelFile && (
                  <div style={{ marginTop: '12px', color: '#4caf50' }}>
                    ✅ 已选择：{importStudentData.excelFile.name}
                  </div>
                )}
              </div>

              {/* 模板下载 */}
              <div style={{ marginBottom: '20px' }}>
                <button
                  style={downloadTemplateBtnStyle}
                  onClick={handleDownloadTemplate}
                >
                  📥 下载Excel模板
                </button>
                <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
                  模板格式：班级号 | 班级 | 姓名 | 学号（班级号、班级可选，姓名和学号必填）
                </div>
              </div>

              {/* 导入说明 */}
              <div style={{
                background: '#f5f5f5',
                padding: '12px',
                borderRadius: '12px',
                fontSize: '12px'
              }}>
                <strong>📋 导入说明：</strong>
                <ul style={{ margin: '8px 0 0 20px', padding: 0 }}>
                  <li>支持 .xlsx 和 .xls 格式</li>
                  <li>表头格式：班级号 | 班级 | 姓名 | 学号</li>
                  <li>姓名和学号为必填列，班级号和班级可选</li>
                  <li>学号不能重复，否则会跳过</li>
                  <li>最多支持导入1000条数据</li>
                </ul>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button
                style={submitBtnStyle}
                onClick={handleImportStudentsFromExcel}
                disabled={loading || !importStudentData.excelFile}
              >
                {loading ? '导入中...' : '开始导入'}
              </button>
              <button
                style={{ ...submitBtnStyle, background: '#999' }}
                onClick={() => {
                  setShowImportModal(false);
                  setImportStudentData({ excelFile: null });
                  setSelectedClass(null);
                }}
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 创建班级模态框 */}
      {showCreateClassModal && (
        <div style={modalOverlay}>
          <div style={modalContent}>
            <h3>创建班级</h3>
            <input
              type="text"
              placeholder="班级名称"
              value={newClass.name}
              onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
              style={inputStyle}
            />
            <select
              value={newClass.subject}
              onChange={(e) => setNewClass({ ...newClass, subject: e.target.value })}
              style={inputStyle}
            >
              <option value="">请选择学科</option>
              {subjectOptions.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button style={submitBtnStyle} onClick={handleCreateClass}>确认创建</button>
              <button style={{ ...submitBtnStyle, background: '#999' }} onClick={() => setShowCreateClassModal(false)}>取消</button>
            </div>
          </div>
        </div>
      )}

      {/* 修改密码模态框 */}
      {showChangePasswordModal && (
        <div style={modalOverlay}>
          <div style={modalContent}>
            <h3>🔐 修改密码</h3>
            <input
              type="password"
              placeholder="当前密码"
              value={passwordForm.old_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, old_password: e.target.value })}
              style={inputStyle}
            />
            <input
              type="password"
              placeholder="新密码（至少6位）"
              value={passwordForm.new_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
              style={inputStyle}
            />
            <input
              type="password"
              placeholder="确认新密码"
              value={passwordForm.confirm_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
              style={inputStyle}
            />
            {passwordError && <div style={{ color: 'red', fontSize: '12px', marginBottom: '12px' }}>{passwordError}</div>}
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button style={submitBtnStyle} onClick={handleChangePassword}>确认修改</button>
              <button style={{ ...submitBtnStyle, background: '#999' }} onClick={() => {
                setShowChangePasswordModal(false);
                setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
                setPasswordError('');
              }}>取消</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 样式定义
const sidebarStyle = {
  width: '260px',
  background: 'white',
  borderRight: '1px solid #e9edf2',
  display: 'flex',
  flexDirection: 'column',
  overflowY: 'auto'
};

const sidebarHeaderStyle = {
  padding: '24px 20px 12px',
  borderBottom: '1px solid #eff2f6'
};

const navListStyle = {
  flex: 1,
  padding: '8px 12px'
};

const navItemStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  padding: '12px 16px',
  margin: '4px 0',
  borderRadius: '14px',
  cursor: 'pointer',
  transition: 'all 0.2s',
  color: '#333'
};

const activeNavStyle = {
  background: '#e7f0f9',
  color: '#1f6392',
  borderLeft: '3px solid #2c7da0'
};

const knowledgeGraphBtnStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  padding: '12px 16px',
  margin: '4px 0 8px 0',
  borderRadius: '14px',
  cursor: 'pointer',
  transition: 'all 0.2s',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  fontWeight: '500',
  boxShadow: '0 2px 6px rgba(102, 126, 234, 0.3)'
};

const teacherInfoCardStyle = {
  margin: '16px 12px',
  padding: '16px',
  background: '#f8f9fc',
  borderRadius: '16px',
  border: '1px solid #e9edf2'
};

const teacherInfoCardTitle = {
  fontSize: '13px',
  fontWeight: '600',
  color: '#2c7da0',
  marginBottom: '12px',
  paddingBottom: '8px',
  borderBottom: '1px dashed #e0e4e8'
};

const teacherInfoCardItem = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '10px',
  fontSize: '12px'
};

const teacherInfoLabel = {
  color: '#888',
  fontWeight: '500'
};

const teacherInfoValue = {
  color: '#333',
  fontWeight: '500',
  textAlign: 'right',
  maxWidth: '150px',
  overflow: 'hidden',
  textOverflow: 'ellipsis'
};

const logoutContainerStyle = {
  padding: '16px 12px 20px 12px',
  borderTop: '1px solid #eee',
  marginTop: 'auto'
};

const mainStyle = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  overflowY: 'auto',
  padding: '24px 28px',
  background: '#fefefe'
};

const headerBannerStyle = {
  background: 'linear-gradient(135deg, #1e6ea8 0%, #2c7da0 100%)',
  padding: '14px 24px',
  borderRadius: '16px',
  fontSize: '18px',
  fontWeight: '600',
  color: 'white',
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  marginBottom: '20px',
  width: '100%',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
};

const guideContainerStyle = {
  background: '#ffffff',
  borderRadius: '28px',
  padding: '24px',
  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)'
};

const guideHeaderStyle = {
  fontWeight: '600',
  fontSize: '18px',
  marginBottom: '16px'
};

const guideInputGroupStyle = {
  display: 'flex',
  gap: '12px',
  marginBottom: '20px'
};

const guideInputStyle = {
  flex: 1,
  padding: '12px 18px',
  border: '1px solid #dce3ec',
  borderRadius: '40px',
  fontSize: '14px',
  outline: 'none'
};

const generateBtnStyle = {
  background: '#2c7da0',
  color: 'white',
  border: 'none',
  padding: '0 24px',
  borderRadius: '40px',
  cursor: 'pointer'
};

const guideResultStyle = {
  background: '#f8fafd',
  borderRadius: '20px',
  padding: '20px',
  borderLeft: '4px solid #2c7da0',
  fontSize: '14px',
  lineHeight: '1.6',
  whiteSpace: 'pre-wrap'
};

const chatContainerStyle = {
  background: '#ffffff',
  borderRadius: '28px',
  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)',
  overflow: 'hidden',
  flex: 1
};

const historyItemStyle = {
  padding: '12px',
  margin: '8px 0',
  background: '#f7f9fc',
  borderRadius: '12px'
};

const homeworkItemStyle = {
  padding: '16px',
  margin: '12px 0',
  background: '#f7f9fc',
  borderRadius: '12px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start'
};

const gradeBtnStyle = {
  background: '#667eea',
  color: 'white',
  border: 'none',
  padding: '6px 16px',
  borderRadius: '20px',
  cursor: 'pointer'
};

const submitBtnStyle = {
  marginTop: '16px',
  background: '#2c7da0',
  color: 'white',
  border: 'none',
  padding: '8px 20px',
  borderRadius: '40px',
  cursor: 'pointer'
};

const preStyle = {
  background: '#f2f2f2',
  padding: '12px',
  borderRadius: '12px',
  marginTop: '16px'
};

const logoutBtnStyle = {
  width: '100%',
  padding: '10px',
  background: '#f0f2f5',
  border: '1px solid #ddd',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: '500',
  color: '#666'
};

const actionBtnStyle = {
  marginTop: '16px',
  background: '#667eea',
  color: 'white',
  border: 'none',
  padding: '8px 20px',
  borderRadius: '40px',
  cursor: 'pointer'
};

const inputStyle = {
  width: '100%',
  padding: '10px',
  margin: '10px 0',
  border: '1px solid #ddd',
  borderRadius: '8px'
};

const modalOverlay = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(0,0,0,0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000
};

const modalContent = {
  background: 'white',
  padding: '30px',
  borderRadius: '20px',
  width: '400px',
  maxWidth: '90%'
};

const createBtnStyle = {
  background: '#2c7da0',
  color: 'white',
  border: 'none',
  padding: '6px 16px',
  borderRadius: '20px',
  cursor: 'pointer'
};

const classItemStyle = {
  padding: '12px',
  margin: '8px 0',
  background: '#f7f9fc',
  borderRadius: '12px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s'
};

const requestItemStyle = {
  padding: '12px',
  margin: '8px 0',
  background: '#fff7e0',
  borderRadius: '12px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
};

const approveBtnStyle = {
  background: '#4caf50',
  color: 'white',
  border: 'none',
  padding: '4px 12px',
  borderRadius: '20px',
  cursor: 'pointer'
};

const classesInputContainer = {
  marginTop: '10px'
};

const classesLabel = {
  fontSize: '13px',
  color: '#666',
  display: 'block',
  marginBottom: '8px'
};

const classesTagContainer = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  marginBottom: '10px'
};

const classTag = {
  background: '#e7f0f9',
  color: '#1f6392',
  padding: '4px 10px',
  borderRadius: '20px',
  fontSize: '12px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px'
};

const removeClassBtn = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  fontSize: '14px',
  color: '#999',
  padding: '0 2px'
};

const addClassContainer = {
  display: 'flex',
  gap: '8px',
  alignItems: 'center'
};

const addClassInput = {
  flex: 1,
  padding: '8px 12px',
  border: '1px solid #ddd',
  borderRadius: '20px',
  fontSize: '13px',
  outline: 'none'
};

const addClassBtn = {
  background: '#2c7da0',
  color: 'white',
  border: 'none',
  padding: '6px 16px',
  borderRadius: '20px',
  cursor: 'pointer',
  fontSize: '12px'
};

const deleteClassBtnStyle = {
  background: '#ff6b6b',
  color: 'white',
  border: 'none',
  padding: '4px 10px',
  borderRadius: '12px',
  cursor: 'pointer',
  fontSize: '11px'
};

const deleteStudentBtnStyle = {
  background: '#ff6b6b',
  color: 'white',
  border: 'none',
  padding: '4px 10px',
  borderRadius: '12px',
  cursor: 'pointer',
  fontSize: '11px'
};

const gradeSmallBtnStyle = {
  background: '#667eea',
  color: 'white',
  border: 'none',
  padding: '2px 8px',
  borderRadius: '10px',
  cursor: 'pointer',
  fontSize: '10px',
  marginLeft: '8px'
};

const studentModalContent = {
  background: 'white',
  padding: '24px',
  borderRadius: '24px',
  width: '700px',
  maxWidth: '90vw',
  maxHeight: '80vh',
  overflowY: 'auto'
};

const studentModalBody = {
  display: 'flex',
  flexDirection: 'column',
  gap: '20px'
};

const importSection = {
  display: 'flex',
  justifyContent: 'flex-end'
};

const studentListContainer = {
  marginTop: '10px'
};

const studentTable = {
  width: '100%',
  borderCollapse: 'collapse',
  marginTop: '12px'
};

const knowledgeGraphModalContent = {
  background: 'white',
  padding: '24px',
  borderRadius: '24px',
  width: '600px',
  maxWidth: '90vw',
  maxHeight: '80vh',
  overflowY: 'auto'
};

const knowledgeGraphModalHeader = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '20px',
  paddingBottom: '12px',
  borderBottom: '2px solid #eef2ff'
};

const closeModalBtn = {
  background: 'none',
  border: 'none',
  fontSize: '24px',
  cursor: 'pointer',
  color: '#999'
};

const knowledgeGraphContainer = {
  display: 'flex',
  flexDirection: 'column',
  gap: '20px'
};

const knowledgeCategoryStyle = {
  background: '#f8fafd',
  borderRadius: '16px',
  padding: '16px'
};

const knowledgeCategoryTitle = {
  fontSize: '16px',
  fontWeight: '600',
  color: '#2c7da0',
  marginBottom: '12px',
  paddingBottom: '8px',
  borderBottom: '1px solid #e0e8f0'
};

const knowledgeChildrenContainer = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '10px'
};

const knowledgeNodeStyle = {
  background: 'white',
  padding: '8px 16px',
  borderRadius: '20px',
  fontSize: '13px',
  color: '#333',
  border: '1px solid #dce3ec',
  cursor: 'pointer'
};

const knowledgeGraphFooter = {
  marginTop: '20px',
  paddingTop: '12px',
  borderTop: '1px solid #eef2ff',
  fontSize: '12px',
  color: '#888',
  textAlign: 'center'
};

const downloadTemplateBtnStyle = {
  background: '#4caf50',
  color: 'white',
  border: 'none',
  padding: '8px 20px',
  borderRadius: '20px',
  cursor: 'pointer',
  fontSize: '14px'
};

export default TeacherDashboard;