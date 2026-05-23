import { sidebarStyles } from '../../styles/teacherStyles';

function TeacherSidebar({ user, userInfo, editForm, activeTab, setActiveTab, setShowKnowledgeGraph, onLogout }) {
  const {
    sidebar, header, navList, navItem, activeNav, knowledgeGraphBtn,
    teacherCard, cardTitle, cardItem, label, value, logoutContainer, logoutBtn
  } = sidebarStyles;

  const menuItems = [
    { id: 'knowledgeGraph', icon: '️', label: '知识图谱', action: () => setShowKnowledgeGraph(true) },
    { id: 'import', icon: '', label: '导入书本生成图谱', tab: 'import' },
    { id: 'guide', icon: '🎓', label: '教学指导（对话）', tab: 'guide' },
    { id: 'chat', icon: '💬', label: '历史对话', tab: 'chat' },
    { id: 'model', icon: '🧠', label: '模型显示', tab: 'model' },
    { id: 'chatInfo', icon: '💭', label: '聊天信息', tab: 'chatInfo' },
    { id: 'classManage', icon: '🏫', label: '班级管理', tab: 'classManage' },
    { id: 'modify', icon: '✏️', label: '作业管理', tab: 'modify' },
    { id: 'info', icon: 'ℹ️', label: '个人信息', tab: 'info' }
  ];

  return (
    <div style={sidebar}>
      <div style={header}>
        <h3>📖 教学中枢</h3>
        <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
          {userInfo.real_name || user.username} (教师)
        </div>
      </div>

      <div style={navList}>
        {menuItems.map(item => (
          <div
            key={item.id}
            onClick={item.action || (() => setActiveTab(item.tab))}
            style={{
              ...navItem,
              ...(activeTab === item.tab && activeNav),
              ...(item.id === 'knowledgeGraph' && knowledgeGraphBtn)
            }}
          >
            <span>{item.icon}</span> {item.label}
          </div>
        ))}
      </div>

      <div style={teacherCard}>
        <div style={cardTitle}>‍🏫 我的信息</div>
        <div style={cardItem}>
          <span style={label}>姓名：</span>
          <span style={value}>{userInfo.real_name || user.username}</span>
        </div>
        <div style={cardItem}>
          <span style={label}>学科：</span>
          <span style={value}>{userInfo.subject || '未设置'}</span>
        </div>
        <div style={cardItem}>
          <span style={label}>所带班级：</span>
          <span style={value}>
            {editForm.classes?.length > 0 ? editForm.classes.join('、') : '未设置'}
          </span>
        </div>
      </div>

      <div style={logoutContainer}>
        <button onClick={onLogout} style={logoutBtn}>退出登录</button>
      </div>
    </div>
  );
}

export default TeacherSidebar;