import { useEffect, useState } from 'react';
import { studentAPI } from '../api/api';

const StudentInfo = ({ user, onUpdate }) => {
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinData, setJoinData] = useState({
    student_name: user?.realName || '',
    student_number: '',
    class_name: ''
  });
  const [joinResult, setJoinResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [classStatus, setClassStatus] = useState(null);

  useEffect(() => {
    // 检查学生是否已加入班级
    checkClassStatus();
  }, []);

  const checkClassStatus = async () => {
    try {
      // 这里可以根据实际需要获取班级ID
      const response = await studentAPI.checkStudentInClass(1); // 示例班级ID
      if (response.data.in_class) {
        setClassStatus({
          joined: true,
          className: '已加入班级',
          studentName: response.data.student_name,
          studentNumber: response.data.student_number
        });
      }
    } catch (error) {
      console.error('检查班级状态失败:', error);
    }
  };

  const handleJoinClass = async () => {
    setLoading(true);
    setJoinResult(null);

    try {
      const response = await studentAPI.verifyAndJoinClass(joinData);
      const result = response.data;

      if (result.success) {
        setJoinResult({ success: true, message: result.message });
        setTimeout(() => {
          setShowJoinModal(false);
          onUpdate && onUpdate();
        }, 2000);
      } else {
        setJoinResult({ success: false, message: result.message });
      }
    } catch (error) {
      setJoinResult({
        success: false,
        message: error.response?.data?.detail || '验证失败，请稍后重试'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="student-info-container">
      <div className="info-card">
        <h3>我的信息</h3>
        <div className="info-item">
          <label>姓名：</label>
          <span>{user?.realName || '豆豆'}</span>
        </div>
        <div className="info-item">
          <label>学号：</label>
          <span>{user?.studentNumber || '未设置'}</span>
        </div>
        <div className="info-item">
          <label>班级：</label>
          <span>{classStatus?.className || '未加入班级'}</span>
        </div>

        {!classStatus?.joined && (
          <button
            className="join-class-btn"
            onClick={() => setShowJoinModal(true)}
          >
            加入班级
          </button>
        )}

        {classStatus?.joined && (
          <div className="class-info">
            <div className="info-item">
              <label>班级姓名：</label>
              <span>{classStatus.studentName}</span>
            </div>
            <div className="info-item">
              <label>学号：</label>
              <span>{classStatus.studentNumber}</span>
            </div>
          </div>
        )}
      </div>

      {/* 加入班级弹窗 */}
      {showJoinModal && (
        <div className="modal-overlay" onClick={() => setShowJoinModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>加入班级验证</h3>
            <div className="form-group">
              <label>您的姓名</label>
              <input
                type="text"
                value={joinData.student_name}
                onChange={(e) => setJoinData({...joinData, student_name: e.target.value})}
                placeholder="请输入真实姓名"
              />
            </div>
            <div className="form-group">
              <label>学号</label>
              <input
                type="text"
                value={joinData.student_number}
                onChange={(e) => setJoinData({...joinData, student_number: e.target.value})}
                placeholder="请输入学号"
              />
            </div>
            <div className="form-group">
              <label>班级名称</label>
              <input
                type="text"
                value={joinData.class_name}
                onChange={(e) => setJoinData({...joinData, class_name: e.target.value})}
                placeholder="请输入班级名称"
              />
            </div>

            {joinResult && (
              <div className={`result-message ${joinResult.success ? 'success' : 'error'}`}>
                {joinResult.message}
              </div>
            )}

            <div className="modal-buttons">
              <button onClick={() => setShowJoinModal(false)}>取消</button>
              <button onClick={handleJoinClass} disabled={loading}>
                {loading ? '验证中...' : '确认加入'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentInfo;