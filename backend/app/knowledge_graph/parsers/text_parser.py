# parsers/text_parser.py
import docx

def parse_text(file_path: str, file_type: str) -> str:
    """
    解析 TXT 和 DOCX 文件并返回纯文本
    """
    try:
        if file_type == "text/plain":
            with open(file_path, "r", encoding="utf-8") as f:
                return f.read()
        elif file_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
            doc = docx.Document(file_path)
            full_text = [para.text for para in doc.paragraphs]
            return "\n".join(full_text)
        else:
            return ""
    except Exception as e:
        raise Exception(f"文本文件解析失败: {str(e)}")