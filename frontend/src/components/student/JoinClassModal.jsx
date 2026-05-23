
function JoinClassModal({
  showJoinClassModal,
  setShowJoinClassModal,
  joinFormData,
  setJoinFormData,
  joinError,
  joinLoading,
  handleJoinClass
}) {
  if (!showJoinClassModal) return null;

  return (
    <div style={modalOverlay}>
      <div style={modalContent}>
        <h3>📝 加入班级验证</h3>
        <p style={{ fontSize: '13px', color: '#666', marginBottom: '16px' }}>
          请填写以下信息进行验证
        </p>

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

        {joinError && (
          <div style={{ color: 'red', fontSize: '12px', marginBottom: '12px' }}>
            {joinError}
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button
            style={submitBtnStyle}
            onClick={handleJoinClass}
            disabled={joinLoading}
          >
            {joinLoading ? '验证中...' : '确认加入'}
          </button>
          <button
            style={{ ...submitBtnStyle, background: '#999' }}
            onClick={() => {
              setShowJoinClassModal(false);
              setJoinFormData({ name: '', class_name: '', student_id: '' });
            }}
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
}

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

const inputStyle = {
  width: '100%',
  padding: '10px',
  margin: '10px 0',
  border: '1px solid #ddd',
  borderRadius: '8px'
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

export default JoinClassModal;