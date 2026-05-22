import { useEffect, useRef, useState } from 'react';
import { api } from '../api/api';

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
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadHistory();
    scrollToBottom();
    loadUserInfo();
    checkClassStatus();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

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
        reply = `关于“${inputValue}”：这是一个很好的问题！建议从基本概念入手，结合生活中的例子。`;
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

    // 验证表单数据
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

    // 调用正确的API，传递正确的参数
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

  // 删除账号函数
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
          <h3>📚 学习索引</h3>
          <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>{userInfo.real_name || user.username} (学生)</div>
        </div>
        <div style={navListStyle}>
          <div onClick={() => {
            setShowKnowledgeGraph(true);
            setActiveTab('chat');
          }} style={knowledgeGraphBtnStyle}>
            <span>🗺️</span> 知识图谱
          </div>
          <div onClick={() => setActiveTab('chat')} style={{ ...navItemStyle, ...(activeTab === 'chat' && activeNavStyle) }}>
            <span>💬</span> 发起对话
          </div>
          <div onClick={() => setActiveTab('history')} style={{ ...navItemStyle, ...(activeTab === 'history' && activeNavStyle) }}>
            <span>📜</span> 历史对话
          </div>
          <div onClick={() => setActiveTab('model')} style={{ ...navItemStyle, ...(activeTab === 'model' && activeNavStyle) }}>
            <span>🧠</span> 模型显示
          </div>
          <div onClick={() => setActiveTab('chatInfo')} style={{ ...navItemStyle, ...(activeTab === 'chatInfo' && activeNavStyle) }}>
            <span>💭</span> 聊天信息
          </div>
          <div onClick={() => setActiveTab('homework')} style={{ ...navItemStyle, ...(activeTab === 'homework' && activeNavStyle) }}>
            <span>📥</span> 作业提交
          </div>
          <div onClick={() => setActiveTab('info')} style={{ ...navItemStyle, ...(activeTab === 'info' && activeNavStyle) }}>
            <span>ℹ️</span> 个人信息
          </div>
        </div>

        <div style={userInfoCardStyle}>
          <div style={userInfoCardTitle}>👤 我的信息</div>
          <div style={userInfoCardItem}>
            <span style={userInfoLabel}>姓名：</span>
            <span style={userInfoValue}>{userInfo.real_name || user.username}</span>
          </div>
          <div style={userInfoCardItem}>
            <span style={userInfoLabel}>学号：</span>
            <span style={userInfoValue}>{userInfo.student_id || '未设置'}</span>
          </div>
          <div style={userInfoCardItem}>
            <span style={userInfoLabel}>班级：</span>
            <span style={userInfoValue}>{userInfo.class_name || '未加入班级'}</span>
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
                <p>💡 知识图谱基于学科核心概念构建，点击节点可查看更多学习资源</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div style={chatContainerStyle}>
            <div style={messagesAreaStyle}>
              {messages.map((msg, idx) => (
                <div key={idx} style={{ ...messageStyle, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{ ...bubbleStyle, ...(msg.role === 'user' ? userBubbleStyle : assistantBubbleStyle) }}>
                    {msg.content}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div style={inputAreaStyle}>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="输入你的物理问题..."
                style={inputFieldStyle}
              />
              <button onClick={sendMessage} style={sendBtnStyle}>发送</button>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div style={chatContainerStyle}>
            <div style={{ padding: '20px' }}>
              <h3>📋 历史对话记录</h3>
              {historyList.length === 0 ? (
                <p>暂无历史对话</p>
              ) : (
                historyList.slice().reverse().map((hist, idx) => (
                  <div key={idx} style={historyItemStyle}>
                    <strong>{hist.role === 'user' ? '我' : 'AI导师'}: </strong>
                    <span>{hist.content.substring(0, 50)}...</span>
                    <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                      {hist.time ? new Date(hist.time).toLocaleString() : ''}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'model' && (
          <div style={chatContainerStyle}>
            <div style={{ padding: '32px', textAlign: 'center' }}>
              <h3>🧠 智能模型详情</h3>
              <p style={{ marginTop: '16px' }}>模型架构: 混合专家(MoE) + RAG检索增强<br />知识库: 物理/数学/计算机全学科<br />上下文长度: 128K tokens</p>
              <div style={{ background: '#eef2fa', borderRadius: '20px', padding: '20px', marginTop: '20px' }}>
                ⚡ 当前版本：EduAgent-3.0<br />🌟 特性：自适应学习路径，知识图谱推理
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chatInfo' && (
          <div style={chatContainerStyle}>
            <div style={{ padding: '28px' }}>
              <h3>💬 聊天信息统计</h3>
              <p><strong>总对话轮数:</strong> {messages.filter(m => m.role === 'user').length}</p>
              <p><strong>AI回复次数:</strong> {messages.filter(m => m.role === 'assistant').length}</p>
              <p><strong>历史记录条数:</strong> {historyList.length}</p>
              <button style={actionBtnStyle} onClick={() => {
                localStorage.removeItem(`chat_history_student_${user.id}`);
                setHistoryList([]);
                alert('聊天记录已清空');
              }}>清空聊天记录</button>
            </div>
          </div>
        )}

        {activeTab === 'homework' && (
          <div style={chatContainerStyle}>
            <div style={{ padding: '28px' }}>
              <h3>📄 作业提交</h3>
              <input type="file" style={{ margin: '16px 0', padding: '8px' }} />
              <textarea rows="4" placeholder="作业备注/答案描述..." style={textareaStyle}></textarea>
              <button style={submitBtnStyle}>提交作业</button>
            </div>
          </div>
        )}

        {activeTab === 'info' && (
          <div style={chatContainerStyle}>
            <div style={{ padding: '28px' }}>
              <h3>👤 个人信息</h3>
              {!editingInfo ? (
                <>
                  <p><strong>用户名：</strong> {user.username}</p>
                  <p><strong>真实姓名：</strong> {userInfo.real_name || '未设置'}</p>
                  <p><strong>学号：</strong> {userInfo.student_id || '未设置'}</p>
                  <p><strong>班级：</strong> {userInfo.class_name || '未加入班级'}</p>
                  <p><strong>身份：</strong> 学生</p>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '20px', flexWrap: 'wrap' }}>
                    <button style={actionBtnStyle} onClick={() => setEditingInfo(true)}>编辑信息</button>
                    <button style={{ ...actionBtnStyle, marginLeft: '0', background: '#2c7da0' }} onClick={() => setShowJoinClassModal(true)}>
                      加入班级
                    </button>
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
                  <input
                    type="text"
                    placeholder="学号"
                    value={editForm.student_id}
                    onChange={(e) => setEditForm({ ...editForm, student_id: e.target.value })}
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    placeholder="班级"
                    value={editForm.class_name}
                    onChange={(e) => setEditForm({ ...editForm, class_name: e.target.value })}
                    style={inputStyle}
                  />
                  <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                    <button style={submitBtnStyle} onClick={handleUpdateInfo}>保存</button>
                    <button style={{ ...submitBtnStyle, background: '#999' }} onClick={() => {
                      setEditingInfo(false);
                      setEditForm({
                        real_name: userInfo.real_name || '',
                        student_id: userInfo.student_id || '',
                        class_name: userInfo.class_name || ''
                      });
                    }}>取消</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 加入班级模态框 */}
      {showJoinClassModal && (
        <div style={modalOverlay}>
          <div style={modalContent}>
            <h3>📝 加入班级验证</h3>
            <p style={{ fontSize: '13px', color: '#666', marginBottom: '16px' }}>请填写以下信息进行验证</p>
            <input
              type="text"
              placeholder="您的姓名"
              value={joinFormData.name}
              onChange={(e) => setJoinFormData({ ...joinFormData, name: e.target.value })}
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="学号"
              value={joinFormData.student_id}
              onChange={(e) => setJoinFormData({ ...joinFormData, student_id: e.target.value })}
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="班级名称"
              value={joinFormData.class_name}
              onChange={(e) => setJoinFormData({ ...joinFormData, class_name: e.target.value })}
              style={inputStyle}
            />
            {joinError && <div style={{ color: 'red', fontSize: '12px', marginBottom: '12px' }}>{joinError}</div>}
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button
                style={submitBtnStyle}
                onClick={handleJoinClass}
                disabled={joinLoading}
              >
                {joinLoading ? '验证中...' : '确认加入'}
              </button>
              <button style={{ ...submitBtnStyle, background: '#999' }} onClick={() => {
                setShowJoinClassModal(false);
                setJoinFormData({ name: '', class_name: '', student_id: '' });
                setJoinError('');
              }}>取消</button>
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
  transition: 'all 0.2s'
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

const userInfoCardStyle = {
  margin: '16px 12px',
  padding: '16px',
  background: '#f8f9fc',
  borderRadius: '16px',
  border: '1px solid #e9edf2'
};

const userInfoCardTitle = {
  fontSize: '13px',
  fontWeight: '600',
  color: '#2c7da0',
  marginBottom: '12px',
  paddingBottom: '8px',
  borderBottom: '1px dashed #e0e4e8'
};

const userInfoCardItem = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '10px',
  fontSize: '12px'
};

const userInfoLabel = {
  color: '#888',
  fontWeight: '500'
};

const userInfoValue = {
  color: '#333',
  fontWeight: '500'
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

const chatContainerStyle = {
  background: '#ffffff',
  borderRadius: '28px',
  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  flex: 1,
  minHeight: 0
};

const messagesAreaStyle = {
  flex: 1,
  overflowY: 'auto',
  padding: '20px 24px',
  display: 'flex',
  flexDirection: 'column',
  gap: '16px'
};

const messageStyle = {
  display: 'flex'
};

const bubbleStyle = {
  padding: '12px 18px',
  borderRadius: '24px',
  fontSize: '14px',
  lineHeight: '1.5',
  maxWidth: '80%'
};

const userBubbleStyle = {
  background: '#d9effa',
  color: '#14471c',
  borderBottomRightRadius: '6px'
};

const assistantBubbleStyle = {
  background: '#f1f3f7',
  color: '#1e2a32',
  borderBottomLeftRadius: '6px'
};

const inputAreaStyle = {
  display: 'flex',
  padding: '16px 20px',
  borderTop: '1px solid #edf2f7',
  gap: '12px'
};

const inputFieldStyle = {
  flex: 1,
  padding: '12px 18px',
  border: '1px solid #dce3ec',
  borderRadius: '40px',
  fontSize: '14px',
  outline: 'none'
};

const sendBtnStyle = {
  background: '#2c7da0',
  border: 'none',
  color: 'white',
  padding: '0 20px',
  borderRadius: '40px',
  fontWeight: '500',
  cursor: 'pointer'
};

const historyItemStyle = {
  padding: '12px',
  margin: '8px 0',
  background: '#f7f9fc',
  borderRadius: '12px',
  cursor: 'pointer'
};

const textareaStyle = {
  width: '100%',
  borderRadius: '20px',
  border: '1px solid #ccc',
  padding: '12px'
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
  cursor: 'pointer',
  transition: 'all 0.2s'
};

const knowledgeGraphFooter = {
  marginTop: '20px',
  paddingTop: '12px',
  borderTop: '1px solid #eef2ff',
  fontSize: '12px',
  color: '#888',
  textAlign: 'center'
};

export default StudentDashboard;