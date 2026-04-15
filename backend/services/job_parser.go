package services

import "github.com/career-match/backend/models"

// ParseJob mocks LLM extraction of unstructured job text into structured JobData
func ParseJob(jobID string) (*models.JobData, error) {
	// In the future this will load the job description from memory/DB via jobID
	return &models.JobData{
		Title:            "Frontend Engineer",
		RequiredSkills:   []string{"React", "TypeScript", "REST APIs", "Node.js", "GraphQL"},
		PreferredSkills:  []string{"Docker", "CI/CD", "AWS"},
		Responsibilities: []string{"Build UI components", "Optimize frontend performance"},
		Keywords:         []string{"Agile", "Web Performance", "State Management"},
		Seniority:        "Mid-level",
	}, nil
}
