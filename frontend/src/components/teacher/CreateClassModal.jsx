import { modalStyles, subjectOptions } from '../../styles/teacherStyles';

function CreateClassModal({ show, onClose, onCreate, newClass, setNewClass }) {
  if (!show) return null;

  const handleSubmit = () => {
    if (!newClass.name || !newClass.subject) {
      alert('请填写班级名称和学科');
      return;
    }
    onCreate();
  };

  return (
    <div style={modalStyles.overlay}>
      <div style={modalStyles.content}>
        <h3>创建班级</h3>
        <input
          type="text"
          placeholder="班级名称"
          value={newClass.name}
          onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
          style={modalStyles.input}
        />
        <select
          value={newClass.subject}
          onChange={(e) => setNewClass({ ...newClass, subject: e.target.value })}
          style={modalStyles.input}
        >
          <option value="">请选择学科</option>
          {subjectOptions.map(sub => (
            <option key={sub} value={sub}>{sub}</option>
          ))}
        </select>
        <div style={modalStyles.buttonGroup}>
          <button style={modalStyles.submitBtn} onClick={handleSubmit}>
            确认创建
          </button>
          <button style={{...modalStyles.submitBtn, background: '#999'}} onClick={onClose}>
            取消
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreateClassModal;