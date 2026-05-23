
function ChangePasswordModal({
  showChangePasswordModal,
  setShowChangePasswordModal,
  passwordForm,
  setPasswordForm,
  passwordError,
  handleChangePassword
}) {
  if (!showChangePasswordModal) return null;

  return (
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

        {passwordError && (
          <div style={{ color: 'red', fontSize: '12px', marginBottom: '12px' }}>
            {passwordError}
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button style={submitBtnStyle} onClick={handleChangePassword}>
            确认修改
          </button>
          <button
            style={{ ...submitBtnStyle, background: '#999' }}
            onClick={() => {
              setShowChangePasswordModal(false);
              setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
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

export default ChangePasswordModal;