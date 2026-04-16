import os
from emergentintegrations.llm.chat import LlmChat, UserMessage
from typing import Literal

class GeminiService:
    def __init__(self):
        self.api_key = os.getenv('EMERGENT_LLM_KEY')
    
    async def paraphrase(self, text: str, mode: Literal["standard", "fluency", "formal", "creative"] = "standard", strength: int = 5) -> str:
        """Paraphrase text using Gemini"""
        
        mode_prompts = {
            "standard": "Rewrite the following text in a different way while keeping the same meaning. Make it natural and clear.",
            "fluency": "Rewrite the following text to improve its flow and readability. Make it sound more natural and fluent.",
            "formal": "Rewrite the following text in a formal, professional tone. Use sophisticated vocabulary and proper grammar.",
            "creative": "Rewrite the following text in a creative and engaging way. Use vivid language and varied sentence structures."
        }
        
        strength_instruction = f"Strength level: {strength}/10. "
        if strength <= 3:
            strength_instruction += "Make minimal changes, keeping most of the original wording."
        elif strength <= 7:
            strength_instruction += "Make moderate changes, rewriting about half of the text."
        else:
            strength_instruction += "Make significant changes, completely rephrasing the content."
        
        system_message = f"{mode_prompts[mode]} {strength_instruction} Return ONLY the rewritten text, nothing else."
        
        chat = LlmChat(
            api_key=self.api_key,
            session_id=f"paraphrase_{mode}",
            system_message=system_message
        ).with_model("gemini", "gemini-2.5-flash")
        
        user_message = UserMessage(text=text)
        response = await chat.send_message(user_message)
        
        return response.strip()
    
    async def humanize(self, text: str) -> str:
        """Humanize AI-generated text"""
        
        system_message = """You are an expert at rewriting AI-generated text to sound more human and natural.
        
Your task:
        1. Remove robotic patterns and overly formal language
        2. Add natural variations in sentence structure
        3. Include conversational elements where appropriate
        4. Maintain the original meaning and key information
        5. Make it sound like a real person wrote it
        
        Return ONLY the humanized text, nothing else."""
        
        chat = LlmChat(
            api_key=self.api_key,
            session_id="humanize",
            system_message=system_message
        ).with_model("gemini", "gemini-2.5-flash")
        
        user_message = UserMessage(text=text)
        response = await chat.send_message(user_message)
        
        return response.strip()
    
    async def detect_ai_via_perplexity(self, text: str) -> dict:
        """Detect AI-generated content using perplexity-based analysis"""
        
        system_message = """You are an AI detection expert. Analyze the given text and determine if it was written by AI or a human.
        
        Consider these factors:
        1. Repetitive patterns or phrases
        2. Overly formal or robotic language
        3. Perfect grammar with no natural errors
        4. Lack of personal voice or style
        5. Generic or template-like structure
        6. Uniform sentence complexity
        
        Respond in EXACTLY this format:
        VERDICT: [AI or HUMAN]
        CONFIDENCE: [number between 0 and 100]
        REASONING: [brief explanation]"""
        
        chat = LlmChat(
            api_key=self.api_key,
            session_id="ai_detect",
            system_message=system_message
        ).with_model("gemini", "gemini-2.5-flash")
        
        user_message = UserMessage(text=text)
        response = await chat.send_message(user_message)
        
        # Parse response
        lines = response.strip().split('\n')
        verdict = "HUMAN"
        confidence = 50.0
        reasoning = "Unable to determine"
        
        for line in lines:
            if "VERDICT:" in line:
                verdict = line.split(":")[1].strip()
            elif "CONFIDENCE:" in line:
                try:
                    confidence = float(line.split(":")[1].strip())
                except:
                    pass
            elif "REASONING:" in line:
                reasoning = line.split(":")[1].strip()
        
        # Calculate AI probability
        ai_probability = confidence if verdict == "AI" else (100 - confidence)
        
        return {
            "verdict": verdict,
            "ai_probability": round(ai_probability, 2),
            "confidence_score": round(confidence, 2),
            "reasoning": reasoning
        }
