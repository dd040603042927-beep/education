import { useEffect, useState } from 'react';
import { api } from '../api/api';
import ChangePasswordModal from '../components/student/ChangePasswordModal';
import JoinClassModal from '../components/student/JoinClassModal';
import KnowledgeGraphModal from '../components/student/KnowledgeGraphModal';
import StudentChat from '../components/student/StudentChat';
import StudentChatInfo from '../components/student/StudentChatInfo';
import StudentHistory from '../components/student/StudentHistory';
import StudentHomework from '../components/student/StudentHomework';
import StudentModelDisplay from '../components/student/StudentModelDisplay';
import StudentPersonalInfo from '../components/student/StudentPersonalInfo';
import StudentSidebar from '../components/student/StudentSidebar';

function StudentDashboard({ user, onLogout, token }) {
  const [activeTab, setActiveTab] = useState('chat');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '👋 你好！我是你的AI导师。请提出你的学习问题吧！' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [historyList, setHistoryList] = useState([]);
  const [userInfo, setUserInfo] = useState(user);
  const [showJoinClassModal, setShowJoinClassModal] = useState(false);
  const [joinFormData, setJoinFormData] = useState({
    name: '',
    class_name: '',
    student_id: ''
  });
  const [joinError, setJoinError] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [editingInfo, setEditingInfo] = useState(false);
  const [editForm, setEditForm] = useState({
    real_name: userInfo.real_name || '',
    student_id: userInfo.student_id || '',
    class_name: userInfo.class_name || ''
  });
  const [showKnowledgeGraph, setShowKnowledgeGraph] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    loadHistory();
    loadUserInfo();
    checkClassStatus();
  }, []);

  useEffect(() => {
    // 滚动到底部
    const scrollToBottom = () => {
      const messagesArea = document.querySelector('.messages-area');
      if (messagesArea) {
        messagesArea.scrollTop = messagesArea.scrollHeight;
      }
    };
    scrollToBottom();
  }, [messages]);

  const loadHistory = () => {
    const saved = localStorage.getItem(`chat_history_student_${user.id}`);
    if (saved) {
      setHistoryList(JSON.parse(saved));
    }
  };

  const loadUserInfo = async () => {
    const token = localStorage.getItem('token');
    const result = await api.getMe(token);
    if (result && result.id) {
      setUserInfo(result);
      setEditForm({
        real_name: result.real_name || '',
        student_id: result.student_id || '',
        class_name: result.class_name || ''
      });
    }
  };

  const checkClassStatus = async () => {
    const token = localStorage.getItem('token');
    const result = await api.getMyClassInfo(token);
    if (result && result.in_class) {
      setUserInfo(prev => ({
        ...prev,
        class_name: result.class_name,
        student_id: result.student_number
      }));
    }
  };

  const sendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = { role: 'user', content: inputValue };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputValue('');

    const saved = localStorage.getItem(`chat_history_student_${user.id}`) || '[]';
    const history = JSON.parse(saved);
    history.push({ role: 'user', content: inputValue, time: new Date().toISOString() });
    localStorage.setItem(`chat_history_student_${user.id}`, JSON.stringify(history));
    setHistoryList(history.slice(-20));

    setTimeout(() => {
      let reply = '';
      if (inputValue.includes('牛顿') || inputValue.includes('力')) {
        reply = '牛顿第二定律：F=ma。力是改变物体运动状态的原因。可以结合小车实验来理解～';
      } else if (inputValue.includes('光')) {
        reply = '光的反射定律：入射角等于反射角，法线居中。可以想一想平面镜成像原理。';
      } else {
        reply = `关于"${inputValue}"：这是一个很好的问题！建议从基本概念入手，结合生活中的例子。`;
      }

      const assistantMessage = { role: 'assistant', content: reply };
      setMessages(prev => [...prev, assistantMessage]);

      const updatedHistory = [...history, { role: 'assistant', content: reply, time: new Date().toISOString() }];
      localStorage.setItem(`chat_history_student_${user.id}`, JSON.stringify(updatedHistory));
      setHistoryList(updatedHistory.slice(-20));
    }, 500);
  };

  const handleJoinClass = async () => {
    setJoinError('');
    setJoinLoading(true);

    if (!joinFormData.name.trim()) {
      setJoinError('请输入您的姓名');
      setJoinLoading(false);
      return;
    }
    if (!joinFormData.student_id.trim()) {
      setJoinError('请输入学号');
      setJoinLoading(false);
      return;
    }
    if (!joinFormData.class_name.trim()) {
      setJoinError('请输入班级名称');
      setJoinLoading(false);
      return;
    }

    const token = localStorage.getItem('token');

    const result = await api.verifyAndJoinClass({
      student_name: joinFormData.name.trim(),
      student_number: joinFormData.student_id.trim(),
      class_name: joinFormData.class_name.trim()
    }, token);

    if (result.success) {
      alert(result.message);
      setUserInfo({
        ...userInfo,
        class_name: joinFormData.class_name,
        student_id: joinFormData.student_id,
        real_name: joinFormData.name
      });
      setShowJoinClassModal(false);
      setJoinFormData({ name: '', class_name: '', student_id: '' });
      setJoinError('');
      loadUserInfo();
    } else {
      alert(result.message || '加入班级失败');
    }
    setJoinLoading(false);
  };

  const handleUpdateInfo = async () => {
    const token = localStorage.getItem('token');
    const response = await fetch('http://127.0.0.1:8866/api/student/info', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(editForm)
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
      const response = await fetch('http://127.0.0.1:8866/api/change-password', {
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

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      '⚠️ 警告：删除账号将永久删除您的所有数据（包括个人信息、聊天记录等），此操作不可恢复！\n\n确定要删除账号吗？'
    );
    if (!confirmed) return;

    const token = localStorage.getItem('token');
    try {
      const response = await fetch('http://127.0.0.1:8866/api/delete-account', {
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
        localStorage.removeItem(`chat_history_student_${user.id}`);
        onLogout();
      } else {
        alert(result.detail || '删除账号失败，请稍后重试');
      }
    } catch (error) {
      console.error('删除账号失败:', error);
      alert('网络错误，请稍后重试');
    }
  };

  const handleClearHistory = () => {
    localStorage.removeItem(`chat_history_student_${user.id}`);
    setHistoryList([]);
    alert('聊天记录已清空');
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <StudentSidebar
        userInfo={userInfo}
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setShowKnowledgeGraph={setShowKnowledgeGraph}
        onLogout={onLogout}
      />

      <div style={mainStyle}>
        <div style={headerBannerStyle}>
          🧠 智智智能体平台
        </div>

        <KnowledgeGraphModal
          showKnowledgeGraph={showKnowledgeGraph}
          setShowKnowledgeGraph={setShowKnowledgeGraph}
        />

        {activeTab === 'chat' && (
          <StudentChat
            messages={messages}
            inputValue={inputValue}
            setInputValue={setInputValue}
            sendMessage={sendMessage}
          />
        )}

        {activeTab === 'history' && (
          <StudentHistory historyList={historyList} />
        )}

        {activeTab === 'model' && (
          <StudentModelDisplay />
        )}

        {activeTab === 'chatInfo' && (
          <StudentChatInfo
            messages={messages}
            historyList={historyList}
            user={user}
          />
        )}

        {activeTab === 'homework' && (
          <StudentHomework />
        )}

        {activeTab === 'info' && (
          <StudentPersonalInfo
            user={user}
            userInfo={userInfo}
            editingInfo={editingInfo}
            setEditingInfo={setEditingInfo}
            editForm={editForm}
            setEditForm={setEditForm}
            setShowJoinClassModal={setShowJoinClassModal}
            setShowChangePasswordModal={setShowChangePasswordModal}
            handleUpdateInfo={handleUpdateInfo}
            handleDeleteAccount={handleDeleteAccount}
          />
        )}
      </div>

      <JoinClassModal
        showJoinClassModal={showJoinClassModal}
        setShowJoinClassModal={setShowJoinClassModal}
        joinFormData={joinFormData}
        setJoinFormData={setJoinFormData}
        joinError={joinError}
        joinLoading={joinLoading}
        handleJoinClass={handleJoinClass}
      />

      <ChangePasswordModal
        showChangePasswordModal={showChangePasswordModal}
        setShowChangePasswordModal={setShowChangePasswordModal}
        passwordForm={passwordForm}
        setPasswordForm={setPasswordForm}
        passwordError={passwordError}
        handleChangePassword={handleChangePassword}
      />
    </div>
  );
}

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

export default StudentDashboard;