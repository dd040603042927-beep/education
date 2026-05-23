
function StudentSidebar({
  userInfo,
  user,
  activeTab,
  setActiveTab,
  setShowKnowledgeGraph,
  onLogout
}) {
  return (
    <div style={sidebarStyle}>
      <div style={sidebarHeaderStyle}>
        <h3>📚 学习索引</h3>
        <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
          {userInfo.real_name || user.username} (学生)
        </div>
      </div>

      <div style={navListStyle}>
        <div
          onClick={() => {
            setShowKnowledgeGraph(true);
            setActiveTab('chat');
          }}
          style={knowledgeGraphBtnStyle}
        >
          <span>🗺️</span> 知识图谱
        </div>

        <div
          onClick={() => setActiveTab('chat')}
          style={{ ...navItemStyle, ...(activeTab === 'chat' && activeNavStyle) }}
        >
          <span>💬</span> 发起对话
        </div>

        <div
          onClick={() => setActiveTab('history')}
          style={{ ...navItemStyle, ...(activeTab === 'history' && activeNavStyle) }}
        >
          <span>📜</span> 历史对话
        </div>

        <div
          onClick={() => setActiveTab('model')}
          style={{ ...navItemStyle, ...(activeTab === 'model' && activeNavStyle) }}
        >
          <span>🧠</span> 模型显示
        </div>

        <div
          onClick={() => setActiveTab('chatInfo')}
          style={{ ...navItemStyle, ...(activeTab === 'chatInfo' && activeNavStyle) }}
        >
          <span>💭</span> 聊天信息
        </div>

        <div
          onClick={() => setActiveTab('homework')}
          style={{ ...navItemStyle, ...(activeTab === 'homework' && activeNavStyle) }}
        >
          <span>📥</span> 作业提交
        </div>

        <div
          onClick={() => setActiveTab('info')}
          style={{ ...navItemStyle, ...(activeTab === 'info' && activeNavStyle) }}
        >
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
  );
}

// 样式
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

export default StudentSidebar;