import pdfplumber
from docx import Document as DocxDocument
from pptx import Presentation
from typing import Optional
import tempfile
import os

class FileProcessor:
    @staticmethod
    async def extract_text_from_file(file_content: bytes, file_extension: str) -> Optional[str]:
        """Extract text from various file formats"""
        
        try:
            # Create temporary file
            with tempfile.NamedTemporaryFile(delete=False, suffix=file_extension) as tmp_file:
                tmp_file.write(file_content)
                tmp_path = tmp_file.name
            
            text = None
            
            if file_extension in ['.pdf']:
                text = FileProcessor._extract_from_pdf(tmp_path)
            elif file_extension in ['.docx', '.doc']:
                text = FileProcessor._extract_from_docx(tmp_path)
            elif file_extension in ['.pptx', '.ppt']:
                text = FileProcessor._extract_from_pptx(tmp_path)
            elif file_extension in ['.txt']:
                text = FileProcessor._extract_from_txt(tmp_path)
            
            # Clean up temporary file
            os.unlink(tmp_path)
            
            return text
            
        except Exception as e:
            print(f"Error extracting text: {str(e)}")
            return None
    
    @staticmethod
    def _extract_from_pdf(file_path: str) -> str:
        """Extract text from PDF"""
        text = ""
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        return text.strip()
    
    @staticmethod
    def _extract_from_docx(file_path: str) -> str:
        """Extract text from DOCX"""
        doc = DocxDocument(file_path)
        text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
        return text.strip()
    
    @staticmethod
    def _extract_from_pptx(file_path: str) -> str:
        """Extract text from PPTX"""
        prs = Presentation(file_path)
        text = ""
        for slide in prs.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    text += shape.text + "\n"
        return text.strip()
    
    @staticmethod
    def _extract_from_txt(file_path: str) -> str:
        """Extract text from TXT"""
        with open(file_path, 'r', encoding='utf-8') as file:
            return file.read().strip()
