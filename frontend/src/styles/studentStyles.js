// 这个文件可以保留作为备用样式，因为现在样式已经分散在各个组件中
// 如果需要统一的样式管理，可以在这里定义共用的样式

export const commonStyles = {
  // 共用容器样式
  container: {
    display: 'flex',
    height: '100vh'
  },

  // 主内容区域
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    padding: '24px 28px',
    background: '#fefefe'
  },

  // 头部横幅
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
  },

  // 聊天容器
  chatContainer: {
    background: '#ffffff',
    borderRadius: '28px',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    flex: 1,
    minHeight: 0
  },

  // 按钮样式
  primaryButton: {
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '8px 20px',
    borderRadius: '40px',
    cursor: 'pointer',
    fontWeight: '500'
  },

  secondaryButton: {
    background: '#667eea',
    color: 'white',
    border: 'none',
    padding: '8px 20px',
    borderRadius: '40px',
    cursor: 'pointer'
  },

  // 输入框样式
  input: {
    width: '100%',
    padding: '10px',
    margin: '10px 0',
    border: '1px solid #ddd',
    borderRadius: '8px'
  },

  // 模态框遮罩
  modalOverlay: {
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

  // 模态框内容
  modalContent: {
    background: 'white',
    padding: '30px',
    borderRadius: '20px',
    width: '400px',
    maxWidth: '90%'
  }
};

export default commonStyles;