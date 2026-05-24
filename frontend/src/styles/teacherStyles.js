// 侧边栏样式
export const sidebarStyles = {
  sidebar: {
    width: '260px',
    background: 'white',
    borderRight: '1px solid #e9edf2',
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto'
  },
  header: {
    padding: '24px 20px 12px',
    borderBottom: '1px solid #eff2f6'
  },
  navList: {
    flex: 1,
    padding: '8px 12px'
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    margin: '4px 0',
    borderRadius: '14px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    color: '#333'
  },
  activeNav: {
    background: '#e7f0f9',
    color: '#1f6392',
    borderLeft: '3px solid #2c7da0'
  },
  knowledgeGraphBtn: {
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
  },
  teacherCard: {
    margin: '16px 12px',
    padding: '16px',
    background: '#f8f9fc',
    borderRadius: '16px',
    border: '1px solid #e9edf2'
  },
  cardTitle: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#2c7da0',
    marginBottom: '12px',
    paddingBottom: '8px',
    borderBottom: '1px dashed #e0e4e8'
  },
  cardItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
    fontSize: '12px'
  },
  label: {
    color: '#888',
    fontWeight: '500'
  },
  value: {
    color: '#333',
    fontWeight: '500',
    textAlign: 'right',
    maxWidth: '150px',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  logoutContainer: {
    padding: '16px 12px 20px 12px',
    borderTop: '1px solid #eee',
    marginTop: 'auto'
  },
  logoutBtn: {
    width: '100%',
    padding: '10px',
    background: '#f0f2f5',
    border: '1px solid #ddd',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    color: '#666'
  }
};

// 教学指导样式
export const guideStyles = {
  container: {
    background: '#ffffff',
    borderRadius: '28px',
    padding: '24px',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)'
  },
  header: {
    fontWeight: '600',
    fontSize: '18px',
    marginBottom: '16px'
  },
  inputGroup: {
    display: 'flex',
    gap: '12px',
    marginBottom: '20px'
  },
  input: {
    flex: 1,
    padding: '12px 18px',
    border: '1px solid #dce3ec',
    borderRadius: '40px',
    fontSize: '14px',
    outline: 'none'
  },
  button: {
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '0 24px',
    borderRadius: '40px',
    cursor: 'pointer'
  },
  result: {
    background: '#f8fafd',
    borderRadius: '20px',
    padding: '20px',
    borderLeft: '4px solid #2c7da0',
    fontSize: '14px',
    lineHeight: '1.6',
    whiteSpace: 'pre-wrap'
  }
};

// 班级管理样式
export const classManageStyles = {
  container: {
    padding: '28px'
  },
  classList: {
    marginBottom: '30px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px'
  },
  createBtn: {
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '6px 16px',
    borderRadius: '20px',
    cursor: 'pointer'
  },
  classItem: {
    padding: '12px',
    margin: '8px 0',
    background: '#f7f9fc',
    borderRadius: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  deleteBtn: {
    background: '#ff6b6b',
    color: 'white',
    border: 'none',
    padding: '4px 10px',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '11px'
  },
  requests: {},
  requestItem: {
    padding: '12px',
    margin: '8px 0',
    background: '#fff7e0',
    borderRadius: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  approveBtn: {
    background: '#4caf50',
    color: 'white',
    border: 'none',
    padding: '4px 12px',
    borderRadius: '20px',
    cursor: 'pointer'
  }
};

// 知识图谱样式
export const knowledgeGraphStyles = {
  overlay: {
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
  },
  modal: {
    background: 'white',
    padding: '24px',
    borderRadius: '24px',
    width: '800px',
    maxWidth: '90vw',
    maxHeight: '85vh',
    overflowY: 'auto'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '12px',
    borderBottom: '2px solid #eef2ff'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#999'
  },
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  category: {
    background: '#f8fafd',
    borderRadius: '16px',
    padding: '16px'
  },
  categoryTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#2c7da0',
    marginBottom: '12px',
    paddingBottom: '8px',
    borderBottom: '1px solid #e0e8f0'
  },
  children: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px'
  },
  node: {
    background: 'white',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '13px',
    color: '#333',
    border: '1px solid #dce3ec',
    cursor: 'pointer'
  },
  footer: {
    marginTop: '20px',
    paddingTop: '12px',
    borderTop: '1px solid #eef2ff',
    fontSize: '12px',
    color: '#888',
    textAlign: 'center'
  },
  // 新增：图谱信息区域
  infoSection: {
    background: '#f0f7ff',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '20px',
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px'
  },
  infoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  infoLabel: {
    fontSize: '13px',
    color: '#666',
    fontWeight: '500'
  },
  infoValue: {
    fontSize: '13px',
    color: '#2c7da0',
    fontWeight: '600'
  },
  // 新增：关系边列表
  edgesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  edgeItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px 12px',
    background: 'white',
    borderRadius: '8px',
    fontSize: '13px'
  },
  edgeNode: {
    background: '#e7f0f9',
    padding: '4px 10px',
    borderRadius: '12px',
    color: '#1f6392',
    fontWeight: '500'
  },
  edgeRelationship: {
    color: '#666',
    fontSize: '12px',
    fontStyle: 'italic'
  }
};

// 导入书本样式
export const importBookStyles = {
  container: {
    padding: '28px',
    background: '#ffffff',
    borderRadius: '28px',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)'
  },
  header: {
    marginBottom: '20px'
  },
  uploadSection: {
    marginBottom: '20px'
  },
  fileInput: {
    margin: '16px 0'
  },
  uploadBtn: {
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '8px 20px',
    borderRadius: '40px',
    cursor: 'pointer'
  },
  supportFormats: {
    marginTop: '16px',
    color: '#2c7da0'
  },
  recentSection: {
    marginTop: '20px',
    padding: '16px',
    background: '#f7f9fc',
    borderRadius: '12px'
  },
  // 新增：图谱 Grid 布局
  graphGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px',
    marginTop: '24px',
    marginBottom: '24px'
  },
  // 新增：图谱卡片
  graphCard: {
    background: 'white',
    borderRadius: '16px',
    padding: '20px',
    border: '2px solid #e9edf2',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
    cursor: 'pointer',
    transition: 'all 0.3s',
    ':hover': {
      boxShadow: '0 4px 16px rgba(44, 125, 160, 0.15)',
      borderColor: '#2c7da0',
      transform: 'translateY(-2px)'
    }
  },
  // 新增：图谱卡片头部
  graphCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '1px dashed #e0e4e8'
  },
  // 新增：图谱图标
  graphIcon: {
    fontSize: '28px'
  },
  // 新增：图谱卡片标题
  graphCardTitle: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#333',
    margin: 0,
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  // 新增：图谱卡片统计信息
  graphCardStats: {
    display: 'flex',
    gap: '20px',
    marginBottom: '12px'
  },
  // 新增：统计项
  statItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px'
  },
  statLabel: {
    color: '#888'
  },
  statValue: {
    color: '#2c7da0',
    fontWeight: '600',
    fontSize: '15px'
  },
  // 新增：图谱卡片底部
  graphCardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '12px',
    borderTop: '1px solid #f0f2f5'
  },
  // 新增：提示文字
  hintText: {
    fontSize: '11px',
    color: '#999',
    fontStyle: 'italic'
  },
  // 新增：时间文字
  timeText: {
    fontSize: '11px',
    color: '#666'
  },
  // 修改：最近图谱列表（限制高度为4行）
  recentGraphList: {
    marginTop: '12px',
    marginLeft: '20px',
    maxHeight: '160px', // 约4行高度（每行约40px）
    overflowY: 'auto',
    paddingRight: '8px'
  },
  // 新增：最近图谱列表项
  recentGraphItem: {
    padding: '10px 12px',
    marginBottom: '8px',
    background: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontSize: '13px',
    color: '#333',
    ':hover': {
      background: '#e7f0f9',
      color: '#1f6392'
    }
  }
};

// 历史对话样式
export const historyChatStyles = {
  container: {
    background: '#ffffff',
    borderRadius: '28px',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)',
    overflow: 'hidden',
    flex: 1
  },
  header: {
    padding: '20px'
  },
  emptyText: {
    color: '#999',
    textAlign: 'center',
    padding: '40px'
  },
  list: {
    padding: '0 20px 20px'
  },
  item: {
    padding: '12px',
    margin: '8px 0',
    background: '#f7f9fc',
    borderRadius: '12px'
  }
};

// 模型显示样式
export const modelDisplayStyles = {
  container: {
    background: '#ffffff',
    borderRadius: '28px',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)',
    overflow: 'hidden',
    flex: 1
  },
  content: {
    padding: '32px',
    textAlign: 'center'
  },
  infoBox: {
    background: '#f2f2f2',
    padding: '12px',
    borderRadius: '12px',
    marginTop: '16px'
  },
  capabilities: {
    background: '#eef2fa',
    borderRadius: '20px',
    padding: '20px',
    marginTop: '20px',
    textAlign: 'left'
  }
};

// 聊天信息样式
export const chatInfoStyles = {
  container: {
    background: '#ffffff',
    borderRadius: '28px',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)',
    padding: '28px'
  },
  header: {
    marginBottom: '20px'
  },
  stats: {
    marginBottom: '20px'
  },
  exportBtn: {
    background: '#667eea',
    color: 'white',
    border: 'none',
    padding: '8px 20px',
    borderRadius: '40px',
    cursor: 'pointer'
  }
};

// 作业管理样式
export const homeworkManageStyles = {
  container: {
    background: '#ffffff',
    borderRadius: '28px',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)',
    padding: '28px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  createBtn: {
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '6px 16px',
    borderRadius: '20px',
    cursor: 'pointer'
  },
  emptyText: {
    color: '#999',
    textAlign: 'center',
    padding: '40px'
  },
  list: {},
  item: {
    padding: '16px',
    margin: '12px 0',
    background: '#f7f9fc',
    borderRadius: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  itemContent: {
    flex: 1
  },
  description: {
    fontSize: '12px',
    color: '#666',
    marginTop: '4px'
  },
  time: {
    fontSize: '11px',
    color: '#999',
    marginTop: '4px'
  },
  submissions: {
    marginTop: '8px'
  },
  submissionTitle: {
    fontSize: '12px',
    fontWeight: '500',
    color: '#2c7da0'
  },
  submission: {
    fontSize: '12px',
    marginLeft: '12px'
  },
  gradeBtn: {
    background: '#667eea',
    color: 'white',
    border: 'none',
    padding: '2px 8px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '10px',
    marginLeft: '8px'
  },
  gradeAllBtn: {
    background: '#667eea',
    color: 'white',
    border: 'none',
    padding: '6px 16px',
    borderRadius: '20px',
    cursor: 'pointer'
  }
};

// 个人信息样式
export const personalInfoStyles = {
  container: {
    background: '#ffffff',
    borderRadius: '28px',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)',
    padding: '28px'
  },
  header: {
    marginBottom: '20px'
  },
  viewMode: {},
  editMode: {},
  hint: {
    fontSize: '12px',
    color: '#999'
  },
  actionButtons: {
    display: 'flex',
    gap: '12px',
    marginTop: '20px',
    flexWrap: 'wrap'
  },
  editBtn: {
    marginTop: '16px',
    background: '#667eea',
    color: 'white',
    border: 'none',
    padding: '8px 20px',
    borderRadius: '40px',
    cursor: 'pointer'
  },
  input: {
    width: '100%',
    padding: '10px',
    margin: '10px 0',
    border: '1px solid #ddd',
    borderRadius: '8px'
  },
  classesSection: {
    marginTop: '10px'
  },
  label: {
    fontSize: '13px',
    color: '#666',
    display: 'block',
    marginBottom: '8px'
  },
  tagsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '10px'
  },
  tag: {
    background: '#e7f0f9',
    color: '#1f6392',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px'
  },
  removeTagBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    color: '#999',
    padding: '0 2px'
  },
  addClassRow: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center'
  },
  addClassInput: {
    flex: 1,
    padding: '8px 12px',
    border: '1px solid #ddd',
    borderRadius: '20px',
    fontSize: '13px',
    outline: 'none'
  },
  addClassBtn: {
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '6px 16px',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '12px'
  },
  saveBtn: {
    marginTop: '16px',
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '8px 20px',
    borderRadius: '40px',
    cursor: 'pointer'
  }
};

// 通用模态框样式
export const modalStyles = {
  overlay: {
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
  },
  content: {
    background: 'white',
    padding: '30px',
    borderRadius: '20px',
    width: '400px',
    maxWidth: '90%'
  },
  input: {
    width: '100%',
    padding: '10px',
    margin: '10px 0',
    border: '1px solid #ddd',
    borderRadius: '8px'
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
    marginTop: '20px'
  },
  submitBtn: {
    marginTop: '16px',
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '8px 20px',
    borderRadius: '40px',
    cursor: 'pointer'
  }
};

// 学生管理模态框样式
export const studentModalStyles = {
  overlay: {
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
  },
  content: {
    background: 'white',
    padding: '24px',
    borderRadius: '24px',
    width: '700px',
    maxWidth: '90vw',
    maxHeight: '80vh',
    overflowY: 'auto'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '12px',
    borderBottom: '2px solid #eef2ff'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#999'
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  importSection: {
    display: 'flex',
    justifyContent: 'flex-end'
  },
  importBtn: {
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '6px 16px',
    borderRadius: '20px',
    cursor: 'pointer'
  },
  studentList: {
    marginTop: '10px'
  },
  emptyText: {
    color: '#999',
    textAlign: 'center',
    padding: '20px'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '12px'
  },
  deleteBtn: {
    background: '#ff6b6b',
    color: 'white',
    border: 'none',
    padding: '4px 10px',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '11px'
  }
};

// 导入学生模态框样式
export const importStudentModalStyles = {
  overlay: {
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
  },
  content: {
    background: 'white',
    padding: '24px',
    borderRadius: '24px',
    width: '550px',
    maxWidth: '90vw',
    maxHeight: '80vh',
    overflowY: 'auto'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '12px',
    borderBottom: '2px solid #eef2ff'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#999'
  },
  body: {
    padding: '10px 0'
  },
  classInfo: {
    background: '#e7f0f9',
    padding: '12px',
    borderRadius: '12px',
    marginBottom: '20px'
  },
  classCode: {
    marginLeft: '10px',
    fontSize: '12px',
    color: '#666'
  },
  uploadArea: {
    border: '2px dashed #ccc',
    borderRadius: '16px',
    padding: '20px',
    textAlign: 'center',
    marginBottom: '20px'
  },
  selectFileBtn: {
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '6px 16px',
    borderRadius: '20px',
    cursor: 'pointer'
  },
  fileName: {
    marginTop: '12px',
    color: '#4caf50'
  },
  templateSection: {
    marginBottom: '20px'
  },
  templateBtn: {
    background: '#4caf50',
    color: 'white',
    border: 'none',
    padding: '8px 20px',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  templateHint: {
    fontSize: '12px',
    color: '#666',
    marginTop: '8px'
  },
  instructions: {
    background: '#f5f5f5',
    padding: '12px',
    borderRadius: '12px',
    fontSize: '12px'
  },
  instructionList: {
    margin: '8px 0 0 20px',
    padding: 0
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
    marginTop: '20px'
  },
  submitBtn: {
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '8px 20px',
    borderRadius: '40px',
    cursor: 'pointer'
  }
};

// 修改密码模态框样式
export const changePasswordModalStyles = {
  overlay: {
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
  },
  content: {
    background: 'white',
    padding: '30px',
    borderRadius: '20px',
    width: '400px',
    maxWidth: '90%'
  },
  input: {
    width: '100%',
    padding: '10px',
    margin: '10px 0',
    border: '1px solid #ddd',
    borderRadius: '8px'
  },
  error: {
    color: 'red',
    fontSize: '12px',
    marginBottom: '12px'
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
    marginTop: '20px'
  },
  submitBtn: {
    marginTop: '16px',
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '8px 20px',
    borderRadius: '40px',
    cursor: 'pointer'
  }
};

// 通用常量
export const subjectOptions = ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治'];

// 主容器样式
export const mainContainerStyles = {
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    padding: '24px 28px',
    background: '#fefefe'
  },
  headerBanner: {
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
  }
};