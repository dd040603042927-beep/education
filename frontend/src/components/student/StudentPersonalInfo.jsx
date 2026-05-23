
function StudentPersonalInfo({
  user,
  userInfo,
  editingInfo,
  setEditingInfo,
  editForm,
  setEditForm,
  setShowJoinClassModal,
  setShowChangePasswordModal,
  handleUpdateInfo,
  handleDeleteAccount
}) {
  const handleCancelEdit = () => {
    setEditingInfo(false);
    setEditForm({
      real_name: userInfo.real_name || '',
      student_id: userInfo.student_id || '',
      class_name: userInfo.class_name || ''
    });
  };

  return (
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
              <button
                style={actionBtnStyle}
                onClick={() => setEditingInfo(true)}
              >
                编辑信息
              </button>
              <button
                style={{ ...actionBtnStyle, marginLeft: '0', background: '#2c7da0' }}
                onClick={() => setShowJoinClassModal(true)}
              >
                加入班级
              </button>
              <button
                style={{ ...actionBtnStyle, background: '#f0ad4e' }}
                onClick={() => setShowChangePasswordModal(true)}
              >
                修改密码
              </button>
              <button
                style={{ ...actionBtnStyle, background: '#d9534f' }}
                onClick={handleDeleteAccount}
              >
                注销账号
              </button>
            </div>
          </>
        ) : (
          <div>
            <p>
              <strong>用户名：</strong> {user.username}
              <span style={{ fontSize: '12px', color: '#999' }}>（不可修改）</span>
            </p>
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
              <button
                style={{ ...submitBtnStyle, background: '#999' }}
                onClick={handleCancelEdit}
              >
                取消
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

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

const submitBtnStyle = {
  marginTop: '16px',
  background: '#2c7da0',
  color: 'white',
  border: 'none',
  padding: '8px 20px',
  borderRadius: '40px',
  cursor: 'pointer'
};

export default StudentPersonalInfo;