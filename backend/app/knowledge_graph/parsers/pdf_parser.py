# parsers/pdf_parser.py
import pdfplumber

def parse_pdf(file_path: str) -> str:
    """
    解析 PDF 文件并返回纯文本
    """
    full_text = ""
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                text = page.extract_text()
                if text:
                    full_text += text + "\n"
        return full_text
    except Exception as e:
        raise Exception(f"PDF 解析失败: {str(e)}")