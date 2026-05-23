import { personalInfoStyles, subjectOptions } from '../../styles/teacherStyles';

function PersonalInfo({
  user,
  userInfo,
  editForm,
  editingInfo,
  onEditStart,
  onSave,
  onCancel,
  onChangePassword,
  onDeleteAccount
}) {
  const handleAddClass = () => {
    const input = document.getElementById('newClassName');
    const newClass = input.value.trim();
    if (newClass && !editForm.classes.includes(newClass)) {
      onEditStart({ ...editForm, classes: [...editForm.classes, newClass] });
      input.value = '';
    } else if (newClass && editForm.classes.includes(newClass)) {
      alert('班级已存在');
    }
  };

  const handleRemoveClass = (index) => {
    const newClasses = editForm.classes.filter((_, i) => i !== index);
    onEditStart({ ...editForm, classes: newClasses });
  };

  return (
    <div style={personalInfoStyles.container}>
      <div style={personalInfoStyles.header}>
        <h3>👩‍ 个人信息</h3>
      </div>

      {!editingInfo ? (
        <div style={personalInfoStyles.viewMode}>
          <p><strong>用户名：</strong> {user.username}</p>
          <p><strong>真实姓名：</strong> {userInfo.real_name || '未设置'}</p>
          <p><strong>学科：</strong> {userInfo.subject || '未设置'}</p>
          <p><strong>所带班级：</strong> {
            editForm.classes && editForm.classes.length > 0
              ? editForm.classes.join('、')
              : '未设置'
          }</p>

          <div style={personalInfoStyles.actionButtons}>
            <button style={personalInfoStyles.editBtn} onClick={() => onEditStart(true)}>
              编辑信息
            </button>
            <button
              style={{...personalInfoStyles.editBtn, background: '#f0ad4e'}}
              onClick={onChangePassword}
            >
              修改密码
            </button>
            <button
              style={{...personalInfoStyles.editBtn, background: '#d9534f'}}
              onClick={onDeleteAccount}
            >
              注销账号
            </button>
          </div>
        </div>
      ) : (
        <div style={personalInfoStyles.editMode}>
          <p>
            <strong>用户名：</strong> {user.username}
            <span style={personalInfoStyles.hint}>（不可修改）</span>
          </p>

          <input
            type="text"
            placeholder="真实姓名"
            value={editForm.real_name}
            onChange={(e) => onEditStart({...editForm, real_name: e.target.value})}
            style={personalInfoStyles.input}
          />

          <select
            value={editForm.subject}
            onChange={(e) => onEditStart({...editForm, subject: e.target.value})}
            style={personalInfoStyles.input}
          >
            <option value="">请选择学科</option>
            {subjectOptions.map(sub => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>

          <div style={personalInfoStyles.classesSection}>
            <label style={personalInfoStyles.label}>所带班级（可添加多个）</label>
            <div style={personalInfoStyles.tagsContainer}>
              {editForm.classes && editForm.classes.map((cls, idx) => (
                <span key={idx} style={personalInfoStyles.tag}>
                  {cls}
                  <button
                    style={personalInfoStyles.removeTagBtn}
                    onClick={() => handleRemoveClass(idx)}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div style={personalInfoStyles.addClassRow}>
              <input
                type="text"
                placeholder="输入班级名称"
                id="newClassName"
                style={personalInfoStyles.addClassInput}
              />
              <button style={personalInfoStyles.addClassBtn} onClick={handleAddClass}>
                添加
              </button>
            </div>
          </div>

          <div style={personalInfoStyles.actionButtons}>
            <button style={personalInfoStyles.saveBtn} onClick={onSave}>
              保存
            </button>
            <button
              style={{...personalInfoStyles.saveBtn, background: '#999'}}
              onClick={onCancel}
            >
              取消
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default PersonalInfo;