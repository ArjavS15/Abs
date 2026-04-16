import aiohttp
from typing import List, Dict

class LanguageToolService:
    def __init__(self):
        self.api_url = "https://api.languagetool.org/v2/check"
    
    async def check_grammar(self, text: str, language: str = "en-US") -> dict:
        """Check grammar using LanguageTool API"""
        
        async with aiohttp.ClientSession() as session:
            data = {
                "text": text,
                "language": language
            }
            
            try:
                async with session.post(self.api_url, data=data) as response:
                    if response.status == 200:
                        result = await response.json()
                        return self._process_results(text, result)
                    else:
                        return {
                            "original_text": text,
                            "corrected_text": text,
                            "errors": [],
                            "error": "API request failed"
                        }
            except Exception as e:
                return {
                    "original_text": text,
                    "corrected_text": text,
                    "errors": [],
                    "error": str(e)
                }
    
    def _process_results(self, original_text: str, result: dict) -> dict:
        """Process LanguageTool API results"""
        
        errors = []
        corrected_text = original_text
        
        matches = result.get("matches", [])
        
        # Sort matches by offset in reverse order to apply corrections
        matches_sorted = sorted(matches, key=lambda x: x["offset"], reverse=True)
        
        for match in matches_sorted:
            error_info = {
                "offset": match["offset"],
                "length": match["length"],
                "word": original_text[match["offset"]:match["offset"] + match["length"]],
                "message": match["message"],
                "suggestions": [r["value"] for r in match.get("replacements", [])[:3]],
                "rule": match["rule"]["id"],
                "category": match["rule"]["category"]["name"]
            }
            errors.append(error_info)
            
            # Apply first suggestion for correction
            if match.get("replacements"):
                replacement = match["replacements"][0]["value"]
                start = match["offset"]
                end = match["offset"] + match["length"]
                corrected_text = corrected_text[:start] + replacement + corrected_text[end:]
        
        # Reverse errors list to show in original order
        errors.reverse()
        
        return {
            "original_text": original_text,
            "corrected_text": corrected_text,
            "errors": errors,
            "total_errors": len(errors)
        }
