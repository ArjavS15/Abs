from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
from typing import List, Dict

class SimilarityService:
    def __init__(self):
        self.vectorizer = TfidfVectorizer()
    
    def calculate_plagiarism(self, user_text: str, documents: List[Dict[str, str]]) -> dict:
        """Calculate plagiarism using TF-IDF and cosine similarity"""
        
        if not documents:
            return {
                "plagiarism_percentage": 0.0,
                "matched_sources": [],
                "verdict": "No sources to compare"
            }
        
        # Prepare texts
        all_texts = [user_text] + [doc["content"] for doc in documents]
        
        try:
            # Calculate TF-IDF vectors
            tfidf_matrix = self.vectorizer.fit_transform(all_texts)
            
            # Calculate cosine similarity
            similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:])[0]
            
            # Find matched sources
            matched_sources = []
            for i, similarity_score in enumerate(similarities):
                if similarity_score > 0.1:  # Only include if similarity > 10%
                    matched_sources.append({
                        "document_id": documents[i].get("id", f"doc_{i}"),
                        "title": documents[i].get("title", "Untitled"),
                        "text_preview": documents[i]["content"][:200],
                        "similarity_score": round(float(similarity_score) * 100, 2)
                    })
            
            # Sort by similarity score
            matched_sources.sort(key=lambda x: x["similarity_score"], reverse=True)
            
            # Calculate overall plagiarism percentage
            max_similarity = max(similarities) if len(similarities) > 0 else 0
            plagiarism_percentage = round(float(max_similarity) * 100, 2)
            
            # Determine verdict
            if plagiarism_percentage >= 70:
                verdict = "High Plagiarism Detected"
            elif plagiarism_percentage >= 30:
                verdict = "Moderate Plagiarism Detected"
            elif plagiarism_percentage >= 10:
                verdict = "Low Plagiarism Detected"
            else:
                verdict = "Original Content"
            
            return {
                "plagiarism_percentage": plagiarism_percentage,
                "matched_sources": matched_sources[:5],  # Top 5 matches
                "verdict": verdict,
                "total_sources_checked": len(documents)
            }
            
        except Exception as e:
            return {
                "plagiarism_percentage": 0.0,
                "matched_sources": [],
                "verdict": f"Error: {str(e)}",
                "total_sources_checked": len(documents)
            }
