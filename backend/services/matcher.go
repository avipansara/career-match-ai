package services

import (
	"strings"

	"github.com/career-match/backend/models"
)

// CalculateMatch executes the heuristics algorithms comparing parsed resume and job
func CalculateMatch(resume *models.Resume, job *models.JobData) *models.MatchResult {
	lower := func(s string) string { return strings.ToLower(strings.TrimSpace(s)) }

	// O(1) Lookup for resume skills
	resumeSkillsMap := make(map[string]bool)
	for _, s := range resume.Skills {
		resumeSkillsMap[lower(s)] = true
	}

	var matched []string
	var missing []string

	// Check intersection with required skills
	for _, req := range job.RequiredSkills {
		if resumeSkillsMap[lower(req)] {
			matched = append(matched, req)
		} else {
			missing = append(missing, req)
		}
	}

	skillsScore := 100
	if len(job.RequiredSkills) > 0 {
		skillsScore = int((float64(len(matched)) / float64(len(job.RequiredSkills))) * 100)
	}

	// Mocking additional NLP based variables for the MVP
	keywordScore := 71
	expScore := 68
	eduScore := 90

	// Core weighting math logic per requirements
	overallScore := int((0.4 * float64(skillsScore)) +
		(0.3 * float64(keywordScore)) +
		(0.2 * float64(expScore)) +
		(0.1 * float64(eduScore)))

	return &models.MatchResult{
		OverallScore:    overallScore,
		SkillsMatch:     skillsScore,
		KeywordMatch:    keywordScore,
		ExperienceMatch: expScore,
		EducationMatch:  eduScore,
		MissingKeywords: missing,
		MatchedKeywords: matched,
	}
}
