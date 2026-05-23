import { importStudentModalStyles } from '../../styles/teacherStyles';

function ImportStudentModal({
  show,
  onClose,
  selectedClass,
  importStudentData,
  setImportStudentData,
  onImport,
  onDownloadTemplate,
  loading
}) {
  if (!show) return null;

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImportStudentData({ excelFile: e.target.files[0] });
    }
  };

  return (
    <div style={importStudentModalStyles.overlay}>
      <div style={{...importStudentModalStyles.content, width: '550px'}}>
        <div style={importStudentModalStyles.header}>
          <h3>📊 Excel批量导入学生</h3>
          <button style={importStudentModalStyles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={importStudentModalStyles.body}>
          <div style={importStudentModalStyles.classInfo}>
            <strong>📚 当前班级：</strong> {selectedClass ? selectedClass.name : '请选择班级'}
            {selectedClass && (
              <span style={importStudentModalStyles.classCode}>
                (班级码：{selectedClass.class_code})
              </span>
            )}
          </div>

          <div style={importStudentModalStyles.uploadArea}>
            <input
              type="file"
              accept=".xlsx,.xls"
              id="excelFileInput"
              style={{ display: 'none' }}
              onChange={handleFileSelect}
            />
            <button
              style={importStudentModalStyles.selectFileBtn}
              onClick={() => document.getElementById('excelFileInput').click()}
            >
              📁 选择Excel文件
            </button>
            {importStudentData.excelFile && (
              <div style={importStudentModalStyles.fileName}>
                ✅ 已选择：{importStudentData.excelFile.name}
              </div>
            )}
          </div>

          <div style={importStudentModalStyles.templateSection}>
            <button
              style={importStudentModalStyles.templateBtn}
              onClick={onDownloadTemplate}
            >
              📥 下载Excel模板
            </button>
            <div style={importStudentModalStyles.templateHint}>
              模板格式：班级号 | 班级 | 姓名 | 学号（班级号、班级可选，姓名和学号必填）
            </div>
          </div>

          <div style={importStudentModalStyles.instructions}>
            <strong>📋 导入说明：</strong>
            <ul style={importStudentModalStyles.instructionList}>
              <li>支持 .xlsx 和 .xls 格式</li>
              <li>表头格式：班级号 | 班级 | 姓名 | 学号</li>
              <li>姓名和学号为必填列，班级号和班级可选</li>
              <li>学号不能重复，否则会跳过</li>
              <li>最多支持导入1000条数据</li>
            </ul>
          </div>
        </div>

        <div style={importStudentModalStyles.buttonGroup}>
          <button
            style={importStudentModalStyles.submitBtn}
            onClick={onImport}
            disabled={loading || !importStudentData.excelFile}
          >
            {loading ? '导入中...' : '开始导入'}
          </button>
          <button
            style={{...importStudentModalStyles.submitBtn, background: '#999'}}
            onClick={onClose}
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
}

export default ImportStudentModal;