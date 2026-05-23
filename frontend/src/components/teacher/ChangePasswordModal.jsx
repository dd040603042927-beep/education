import { changePasswordModalStyles } from '../../styles/teacherStyles';

function ChangePasswordModal({
  show,
  onClose,
  passwordForm,
  setPasswordForm,
  passwordError,
  onChangePassword
}) {
  if (!show) return null;

  const handleSubmit = () => {
    if (!passwordForm.old_password) {
      setPasswordForm({...passwordForm, error: '请输入当前密码'});
      return;
    }
    if (!passwordForm.new_password) {
      setPasswordForm({...passwordForm, error: '请输入新密码'});
      return;
    }
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordForm({...passwordForm, error: '两次输入的新密码不一致'});
      return;
    }
    if (passwordForm.new_password.length < 6) {
      setPasswordForm({...passwordForm, error: '新密码长度不能少于6位'});
      return;
    }
    onChangePassword();
  };

  const handleCancel = () => {
    onClose();
    setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
  };

  return (
    <div style={changePasswordModalStyles.overlay}>
      <div style={changePasswordModalStyles.content}>
        <h3>🔐 修改密码</h3>

        <input
          type="password"
          placeholder="当前密码"
          value={passwordForm.old_password}
          onChange={(e) => setPasswordForm({ ...passwordForm, old_password: e.target.value })}
          style={changePasswordModalStyles.input}
        />
        <input
          type="password"
          placeholder="新密码（至少6位）"
          value={passwordForm.new_password}
          onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
          style={changePasswordModalStyles.input}
        />
        <input
          type="password"
          placeholder="确认新密码"
          value={passwordForm.confirm_password}
          onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
          style={changePasswordModalStyles.input}
        />

        {passwordError && (
          <div style={changePasswordModalStyles.error}>{passwordError}</div>
        )}

        <div style={changePasswordModalStyles.buttonGroup}>
          <button style={changePasswordModalStyles.submitBtn} onClick={handleSubmit}>
            确认修改
          </button>
          <button
            style={{...changePasswordModalStyles.submitBtn, background: '#999'}}
            onClick={handleCancel}
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
}

export default ChangePasswordModal;