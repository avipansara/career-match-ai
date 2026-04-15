package models

// UploadResponse is returned after successfully uploading a resume
type UploadResponse struct {
	ResumeID string `json:"resume_id"`
}

// ParseRequest is the payload expected for parsing a resume
type ParseRequest struct {
	ResumeID string `json:"resume_id"`
}

// Resume is the structured output from parsing a resume
type Resume struct {
	Name           string   `json:"name"`
	Skills         []string `json:"skills"`
	Experience     []string `json:"experience"`
	Education      []string `json:"education"`
	Projects       []string `json:"projects"`
	Certifications []string `json:"certifications"`
}

// JobRequest expects type ('text' or 'url') and content
type JobRequest struct {
	Type    string `json:"type"`
	Content string `json:"content"`
}

// JobResponse returns the job_id
type JobResponse struct {
	JobID string `json:"job_id"`
}

// JobData is the extracted structured form of the job
type JobData struct {
	Title            string   `json:"title"`
	RequiredSkills   []string `json:"required_skills"`
	PreferredSkills  []string `json:"preferred_skills"`
	Responsibilities []string `json:"responsibilities"`
	Keywords         []string `json:"keywords"`
	Seniority        string   `json:"seniority"`
}

// MatchRequest is expected by the matchmaking engine
type MatchRequest struct {
	ResumeID string `json:"resume_id"`
	JobID    string `json:"job_id"`
}

// MatchResult contains the calculated compatibility score and gaps
type MatchResult struct {
	OverallScore    int      `json:"overall_score"`
	SkillsMatch     int      `json:"skills_match"`
	KeywordMatch    int      `json:"keyword_match"`
	ExperienceMatch int      `json:"experience_match"`
	EducationMatch  int      `json:"education_match"`
	MissingKeywords []string `json:"missing_keywords"`
	MatchedKeywords []string `json:"matched_keywords"`
}

// TailorRequest is expected to initiate the LLM rewriting
type TailorRequest struct {
	ResumeID string `json:"resume_id"`
	JobID    string `json:"job_id"`
}

// TailoredBullet represents an LLM suggestion mapping
type TailoredBullet struct {
	Original  string `json:"original"`
	Optimized string `json:"optimized"`
}

// TailorResponse returns the list of optimized sections alongside the full resume structure
type TailorResponse struct {
	Name           string           `json:"name"`
	Skills         []string         `json:"skills"`
	Experience     []TailoredBullet `json:"experience"`
	Education      []string         `json:"education"`
	Projects       []string         `json:"projects"`
	Certifications []string         `json:"certifications"`
}
