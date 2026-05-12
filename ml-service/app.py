import os
import io
from flask import Flask, request, jsonify
from flask_cors import CORS
import PyPDF2
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
import shap
import fairlearn.metrics as fm

app = Flask(__name__)
CORS(app)

# --- Synthetic Data & Model Training on Startup ---
print("Initializing ML Models...")
# Synthetic dataset to train candidate ranking model
data = {
    'experience_years': [1, 3, 5, 2, 8, 4, 6, 2, 7, 10],
    'education_level': [2, 3, 4, 3, 4, 2, 4, 2, 3, 5], # 2: Bachelors, 3: Masters, 4: PhD
    'skills_match': [40, 70, 90, 50, 95, 60, 85, 45, 80, 100], # percentage
    'region_code': [1, 2, 1, 2, 1, 2, 1, 2, 1, 2], # 1: Urban, 2: Rural (Potential bias variable)
    'hired': [0, 1, 1, 0, 1, 0, 1, 0, 1, 1]
}
df = pd.DataFrame(data)

# Features: experience, education, skills_match, region_code
X = df[['experience_years', 'education_level', 'skills_match', 'region_code']]
y = df['hired']

clf = RandomForestClassifier(n_estimators=50, random_state=42)
clf.fit(X, y)

# Pre-calculate SHAP explainer
explainer = shap.TreeExplainer(clf)

print("Models Initialized Successfully.")

def extract_text_from_pdf(file_bytes):
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text
    except Exception as e:
        print("PDF Extraction Error:", e)
        return ""

def mock_extract_skills(text):
    # Extremely basic heuristic skill extraction for demonstration
    keywords = ['python', 'java', 'react', 'node.js', 'machine learning', 'sql', 'docker', 'aws', 'kubernetes']
    found = []
    text_lower = text.lower()
    for kw in keywords:
        if kw in text_lower:
            found.append(kw.title())
    return found if found else ["General IT Skills"]

@app.route('/', methods=['GET'])
def health_check():
    return jsonify({"status": "ML Service is running", "version": "1.0"})

@app.route('/parse-resume', methods=['POST'])
def parse_resume():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    text = extract_text_from_pdf(file.read())
    
    # In a real system, we would use spaCy or an LLM to extract these
    skills = mock_extract_skills(text)
    
    # Simulate extraction of other fields based on length
    experience = min(10, len(text) // 500) # fake heuristic
    education = "Master's Degree" if "master" in text.lower() else "Bachelor's Degree"
    
    parsed_data = {
        "skills": skills,
        "experience_years": experience,
        "education": education,
        "predicted_role": "Software Engineer",
        "extracted_text": text[:500] + "..." # snippet
    }
    
    return jsonify({"message": "Resume parsed successfully", "data": parsed_data})

@app.route('/rank-candidate', methods=['POST'])
def rank_candidate():
    data = request.json
    
    # Extract candidate features
    exp = float(data.get('experience_years', 0))
    
    # Convert education string to numeric
    edu_str = data.get('education', '').lower()
    edu_level = 2
    if 'master' in edu_str: edu_level = 3
    if 'phd' in edu_str or 'doctor' in edu_str: edu_level = 4
    
    # Skills match against specific job requirements if provided
    skills = data.get('skills', [])
    job_required_skills = data.get('job_required_skills', [])
    
    if job_required_skills:
        matched = set([s.lower() for s in skills]).intersection(set([s.lower() for s in job_required_skills]))
        skills_match = int((len(matched) / len(job_required_skills)) * 100) if job_required_skills else 0
    else:
        # Fallback to general skill heuristic if no specific job skills are provided
        skills_match = min(100, len(skills) * 15)
    
    # Region code (simulate 1 for Urban, 2 for Rural)
    region = data.get('region', 'Urban')
    region_code = 1 if region == 'Urban' else 2
    
    # Formulate input array
    features = np.array([[exp, edu_level, skills_match, region_code]])
    
    # Predict Probability
    prob = clf.predict_proba(features)[0][1] # Probability of being hired (class 1)
    score = round(prob * 100, 1)
    
    # Calculate SHAP values for explainability
    shap_values = explainer.shap_values(features)
    
    # Handle SHAP output format (sometimes returns list, sometimes array)
    if isinstance(shap_values, list):
        shap_val_array = shap_values[1][0] # class 1
    else:
        # For tree explainer in newer versions, it might return 3D array or similar
        try:
            shap_val_array = shap_values[0, :, 1]
        except:
            try:
                shap_val_array = shap_values[0]
            except:
                shap_val_array = [0, 0, 0, 0]

    feature_names = ['Experience', 'Education Level', 'Skills Match', 'Region Code']
    
    explanation = []
    for i, name in enumerate(feature_names):
        val = shap_val_array[i] if i < len(shap_val_array) else 0
        impact = "+" if val > 0 else ""
        explanation.append({
            "feature": name,
            "impact": f"{impact}{round(float(val)*100, 1)}%"
        })
        
    # Bias Detection Simulation
    # Flag if Region Code had a negative impact > 5%
    bias_flag = False
    region_impact = shap_val_array[3] if len(shap_val_array) > 3 else 0
    if region_impact < -0.05:
        bias_flag = True

    response = {
        "candidate_id": data.get('id', 'unknown'),
        "ai_score": score,
        "bias_flag": bias_flag,
        "explanation": {
            "top_features": explanation
        }
    }
    
    return jsonify(response)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)
