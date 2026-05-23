import { useEffect, useState } from 'react';
import { api } from '../api/api';

// 导入拆分后的组件
import ChatInfo from '../components/teacher/ChatInfo';
import ClassManage from '../components/teacher/ClassManage';
import HistoryChat from '../components/teacher/HistoryChat';
import HomeworkManage from '../components/teacher/HomeworkManage';
import ImportBook from '../components/teacher/ImportBook';
import KnowledgeGraph from '../components/teacher/KnowledgeGraph';
import ModelDisplay from '../components/teacher/ModelDisplay';
import PersonalInfo from '../components/teacher/PersonalInfo';
import TeacherSidebar from '../components/teacher/TeacherSidebar';
import TeachingGuide from '../components/teacher/TeachingGuide';

// 导入模态框组件
import ChangePasswordModal from '../components/teacher/ChangePasswordModal';
import CreateClassModal from '../components/teacher/CreateClassModal';
import ImportStudentModal from '../components/teacher/ImportStudentModal';
import StudentManageModal from '../components/teacher/StudentManageModal';

// 导入样式
import { mainContainerStyles } from '../styles/teacherStyles';

function TeacherDashboard({ user, onLogout }) {
  // ================= 状态管理 =================
  const [activeTab, setActiveTab] = useState('guide');
  const [knowledgePoint, setKnowledgePoint] = useState('');
  const [guideResult, setGuideResult] = useState('💡 等待输入知识点，AI将为您提供如何讲解该知识点的教学建议。');

  // 用户信息状态
  const [userInfo, setUserInfo] = useState(user);
  const [editForm, setEditForm] = useState({ real_name: '', subject: '', classes: [] });
  const [editingInfo, setEditingInfo] = useState(false);

  // 模态框控制
  const [showCreateClassModal, setShowCreateClassModal] = useState(false);
  const [showKnowledgeGraph, setShowKnowledgeGraph] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [showClassStudentsModal, setShowClassStudentsModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  // 表单与数据状态
  const [passwordForm, setPasswordForm] = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const [classList, setClassList] = useState([]);
  const [studentsByClass, setStudentsByClass] = useState({});
  const [homeworkList, setHomeworkList] = useState([]);
  const [studentRequests, setStudentRequests] = useState([]);
  const [newClass, setNewClass] = useState({ name: '', subject: '' });
  const [importStudentData, setImportStudentData] = useState({ excelFile: null });

  const token = localStorage.getItem('token');

  // ================= 数据加载 =================
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    await Promise.all([
      loadUserInfo(),
      loadClassesFromAPI(),
      loadHomeworkFromStorage(),
      loadRequestsFromStorage()
    ]);
  };

  const loadUserInfo = async () => {
    const result = await api.getMe(token);
    if (result && result.id) {
      setUserInfo(result);
      setEditForm({
        real_name: result.real_name || '',
        subject: result.subject || '',
        classes: result.classes || []
      });
    }
  };

  const loadStudentsForClass = async (classId) => {
    const result = await api.getClassStudents(classId, token);
    return result.success && result.students ? result.students.map(s => ({
      id: s.id, name: s.name, student_id: s.student_id, joined_at: s.joined_at
    })) : [];
  };

  const loadClassesFromAPI = async () => {
    setLoading(true);
    try {
      const result = await api.getTeacherClasses(token);
      if (result.success && result.classes) {
        const classes = result.classes.map(cls => ({
          id: cls.id, name: cls.name, subject: cls.subject,
          class_code: cls.class_code, studentCount: cls.student_count || 0
        }));
        setClassList(classes);

        // 并行加载每个班级的学生
        const studentsMap = {};
        await Promise.all(classes.map(async cls => {
          studentsMap[cls.id] = await loadStudentsForClass(cls.id);
        }));
        setStudentsByClass(studentsMap);
      }
    } catch (error) {
      console.error('加载班级列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadHomeworkFromStorage = () => {
    const saved = localStorage.getItem('teacher_homework');
    if (saved) setHomeworkList(JSON.parse(saved));
  };

  const saveHomeworkToStorage = (homework) => {
    localStorage.setItem('teacher_homework', JSON.stringify(homework));
    setHomeworkList(homework);
  };

  const loadRequestsFromStorage = () => {
    const saved = localStorage.getItem('student_requests');
    if (saved) setStudentRequests(JSON.parse(saved));
  };

  const saveRequestsToStorage = (requests) => {
    localStorage.setItem('student_requests', JSON.stringify(requests));
    setStudentRequests(requests);
  };

  // ================= 业务逻辑处理 =================
  const handleUpdateInfo = async () => {
    const result = await api.updateTeacherInfo(editForm, token);
    if (result.success) {
      alert('信息更新成功');
      setUserInfo({ ...userInfo, ...editForm });
      setEditingInfo(false);
    } else {
      alert(result.detail || '更新失败');
    }
  };

  const handleChangePassword = async () => {
    setPasswordError('');
    if (!passwordForm.old_password) return setPasswordError('请输入当前密码');
    if (!passwordForm.new_password) return setPasswordError('请输入新密码');
    if (passwordForm.new_password !== passwordForm.confirm_password) return setPasswordError('两次输入的新密码不一致');
    if (passwordForm.new_password.length < 6) return setPasswordError('新密码长度不能少于6位');

    const result = await api.changePassword(passwordForm.old_password, passwordForm.new_password, token);
    if (result.success) {
      alert('密码修改成功，请重新登录');
      setShowChangePasswordModal(false);
      setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
      onLogout();
    } else {
      setPasswordError(result.detail || '密码修改失败');
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('⚠️ 警告：删除账号将永久删除您的所有数据，此操作不可恢复！确定要删除账号吗？')) return;

    const result = await api.deleteAccount(token);
    if (result.success) {
      alert('账号已永久删除，感谢您的使用！');
      const keysToRemove = ['token', 'user', 'teacher_classes', 'teacher_homework', 'student_requests'];
      keysToRemove.forEach(k => localStorage.removeItem(k));
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('class_students_')) localStorage.removeItem(key);
      });
      onLogout();
    } else {
      alert(result.detail || '删除账号失败');
    }
  };

  const handleCreateClass = async () => {
    if (!newClass.name || !newClass.subject) return alert('请填写班级名称和学科');

    const result = await api.createClass(newClass, token);
    if (result.success) {
      alert(`班级 "${newClass.name}" 创建成功！班级码: ${result.class_code}`);
      await loadClassesFromAPI();
      setShowCreateClassModal(false);
      setNewClass({ name: '', subject: '' });
    } else {
      alert(result.detail || '创建班级失败');
    }
  };

  const handleDeleteClass = async (classId) => {
    if (!window.confirm('确定要删除这个班级吗？相关的学生信息也会被删除。')) return;

    const result = await api.deleteClass(classId, token);
    if (result.success) {
      alert('班级已删除');
      await loadClassesFromAPI();
    } else {
      alert(result.detail || '删除失败');
    }
  };

  const handleImportStudentsFromExcel = async () => {
    if (!importStudentData.excelFile) return alert('请先选择Excel文件');
    if (!selectedClass) return alert('请先选择班级');

    setLoading(true);
    try {
      const result = await api.importStudentsFromExcel(selectedClass.id, importStudentData.excelFile, token);

      if (result.success) {
        if (result.added_count > 0) alert(`✅ 成功导入 ${result.added_count} 名学生到班级 "${result.class_name}"！`);
        if (result.errors?.length > 0) alert(`⚠️ 部分导入失败：\n${result.errors.slice(0, 5).join('\n')}`);

        const updatedStudents = await loadStudentsForClass(selectedClass.id);
        setStudentsByClass(prev => ({ ...prev, [selectedClass.id]: updatedStudents }));
        await loadClassesFromAPI();
        setShowImportModal(false);
        setImportStudentData({ excelFile: null });
      } else {
        alert(result.detail || '导入失败，请检查文件格式');
      }
    } catch (error) {
      alert('导入失败：' + (error.message || '网络错误'));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    const result = await api.downloadStudentTemplate();
    if (!result.success) alert('下载模板失败，请稍后重试');
  };

  const handleDeleteStudent = async (classId, studentId) => {
    if (!window.confirm('确定要移除这名学生吗？')) return;

    const result = await api.removeStudent(classId, studentId, token);
    if (result.success) {
      alert('学生已移除');
      const updatedStudents = await loadStudentsForClass(classId);
      setStudentsByClass(prev => ({ ...prev, [classId]: updatedStudents }));
      await loadClassesFromAPI();
    } else {
      alert(result.detail || '移除失败');
    }
  };

  const handleDoubleClickClass = async (classItem) => {
    setSelectedClass(classItem);
    setShowClassStudentsModal(true);
    const updatedStudents = await loadStudentsForClass(classItem.id);
    setStudentsByClass(prev => ({ ...prev, [classItem.id]: updatedStudents }));
  };

  const handleAddHomework = () => {
    const title = prompt('请输入作业标题：');
    if (!title) return;
    const description = prompt('请输入作业描述：');
    const newHomework = {
      id: Date.now(),
      title,
      description: description || '',
      createTime: new Date().toLocaleString(),
      submissions: []
    };
    saveHomeworkToStorage([...homeworkList, newHomework]);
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
              grade,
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
      saveRequestsToStorage(studentRequests.filter(r => r.id !== requestId));
    }
  };

  const generateGuide = () => {
    if (!knowledgePoint.trim()) {
      setGuideResult('⚠️ 请输入知识点，例如"牛顿第一定律"');
      return;
    }
    setGuideResult(`✨ 针对“${knowledgePoint}”的教学指导建议：\n\n1️⃣ 引入生活场景激发兴趣\n2️⃣ 构建概念阶梯，使用类比法\n3️⃣ 设计探究活动，小组讨论\n4️⃣ 差异化作业布置\n\n🎯 AI推荐：可使用互动白板演示，设计形成性评价。`);
  };

  // ================= 渲染 =================
  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      {/* 左侧导航栏 */}
      <TeacherSidebar
        user={user}
        userInfo={userInfo}
        editForm={editForm}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setShowKnowledgeGraph={setShowKnowledgeGraph}
        onLogout={onLogout}
      />

      {/* 右侧主内容区 */}
      <div style={mainContainerStyles.main}>
        <div style={mainContainerStyles.headerBanner}>🧠 智智智能体平台</div>

        {/* 功能页面路由渲染 */}
        {activeTab === 'guide' && <TeachingGuide knowledgePoint={knowledgePoint} setKnowledgePoint={setKnowledgePoint} guideResult={guideResult} generateGuide={generateGuide} />}
        {activeTab === 'chat' && <HistoryChat classList={classList} studentRequests={studentRequests} />}
        {activeTab === 'model' && <ModelDisplay />}
        {activeTab === 'import' && <ImportBook />}
        {activeTab === 'chatInfo' && <ChatInfo classList={classList} />}
        {activeTab === 'classManage' && (
          <ClassManage
            classList={classList}
            studentsByClass={studentsByClass}
            studentRequests={studentRequests}
            loading={loading}
            setShowCreateClassModal={setShowCreateClassModal}
            handleDeleteClass={handleDeleteClass}
            handleDoubleClickClass={handleDoubleClickClass}
            handleApproveStudent={handleApproveStudent}
          />
        )}
        {activeTab === 'modify' && (
          <HomeworkManage
            homeworkList={homeworkList}
            saveHomeworkToStorage={saveHomeworkToStorage}
            handleAddHomework={handleAddHomework}
            handleGradeHomework={handleGradeHomework}
          />
        )}
        {activeTab === 'info' && (
          <PersonalInfo
            user={user}
            userInfo={userInfo}
            editForm={editForm}
            editingInfo={editingInfo}
            setEditingInfo={setEditingInfo}
            setEditForm={setEditForm}
            handleUpdateInfo={handleUpdateInfo}
            setShowChangePasswordModal={setShowChangePasswordModal}
            handleDeleteAccount={handleDeleteAccount}
          />
        )}
      </div>

      {/* 模态框集合 */}
      <KnowledgeGraph show={showKnowledgeGraph} onClose={() => setShowKnowledgeGraph(false)} />
      <CreateClassModal show={showCreateClassModal} onClose={() => setShowCreateClassModal(false)} onCreate={handleCreateClass} newClass={newClass} setNewClass={setNewClass} />
      <StudentManageModal
        show={showClassStudentsModal}
        onClose={() => setShowClassStudentsModal(false)}
        selectedClass={selectedClass}
        studentsByClass={studentsByClass}
        onImportClick={() => setShowImportModal(true)}
        onDeleteStudent={handleDeleteStudent}
      />
      <ImportStudentModal
        show={showImportModal}
        onClose={() => { setShowImportModal(false); setImportStudentData({ excelFile: null }); setSelectedClass(null); }}
        selectedClass={selectedClass}
        importStudentData={importStudentData}
        setImportStudentData={setImportStudentData}
        onImport={handleImportStudentsFromExcel}
        onDownloadTemplate={handleDownloadTemplate}
        loading={loading}
      />
      <ChangePasswordModal
        show={showChangePasswordModal}
        onClose={() => { setShowChangePasswordModal(false); setPasswordForm({ old_password: '', new_password: '', confirm_password: '' }); setPasswordError(''); }}
        passwordForm={passwordForm}
        setPasswordForm={setPasswordForm}
        passwordError={passwordError}
        onChangePassword={handleChangePassword}
      />
    </div>
  );
}

export default TeacherDashboard;